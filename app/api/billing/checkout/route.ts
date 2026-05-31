import { NextRequest, NextResponse } from 'next/server';
import { getApiUser } from '@/lib/api-auth';
import { stripe, getOrCreateStripeCustomer, getPriceIdForPlan, type PlanId } from '@/lib/stripe';
import { getAppBaseUrl } from '@/lib/app-url';
import { db } from '@/lib/db';
import { buildRateLimitKey, rateLimit, rateLimitHeaders } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  try {
    const user = await getApiUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Rate limit: 5 checkout attempts per minute per user. Prevents accidental
    // double-clicks or scripted abuse from hammering Stripe even if the
    // duplicate-subscription guard would catch it.
    const limit = await rateLimit({
      key: buildRateLimitKey(['billing', 'checkout', user.id]),
      limit: 5,
      windowMs: 60_000,
    });
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Too many checkout attempts. Try again in a moment.' },
        { status: 429, headers: rateLimitHeaders(limit) }
      );
    }

    const body = await req.json();
    const plan = body.plan as PlanId;

    if (plan !== 'pro' && plan !== 'team') {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
    }

    const priceId = getPriceIdForPlan(plan);
    if (!priceId) {
      return NextResponse.json(
        { error: 'Stripe price not configured for this plan' },
        { status: 500 }
      );
    }

    const customerId = await getOrCreateStripeCustomer(
      user.id,
      user.email,
      user.name
    );

    // Guard: prevent duplicate subscriptions.
    // Query Stripe directly (not just our DB) because webhooks may have failed.
    const existingSubs = await stripe.subscriptions.list({
      customer: customerId,
      status: 'all',
      limit: 10,
    });
    const activeStatuses = new Set(['active', 'trialing', 'past_due', 'unpaid']);
    const liveSubs = existingSubs.data.filter((s) => activeStatuses.has(s.status));

    if (liveSubs.length > 0) {
      // Reconcile DB with whichever live sub we found (first one is enough)
      const sub = liveSubs[0];
      const subPriceId = sub.items.data[0]?.price?.id ?? null;

      // Same plan → already subscribed, tell the user
      if (subPriceId === priceId) {
        return NextResponse.json(
          {
            error:
              'You already have an active subscription on this plan. Manage it from the billing portal.',
            code: 'already_subscribed',
          },
          { status: 409 }
        );
      }

      // Different plan → route them to Stripe's customer portal to upgrade/downgrade
      // instead of creating a second subscription.
      try {
        const portalSession = await stripe.billingPortal.sessions.create({
          customer: customerId,
          return_url: `${getAppBaseUrl(req)}/dashboard/billing`,
        });
        return NextResponse.json({ url: portalSession.url, mode: 'portal' });
      } catch (err) {
        console.error('Failed to create portal session for plan change:', err);
        return NextResponse.json(
          {
            error:
              'You already have an active subscription. Please change plans from the billing portal.',
            code: 'already_subscribed_other_plan',
          },
          { status: 409 }
        );
      }
    }

    const host = getAppBaseUrl(req);

    const checkoutSession = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${host}/dashboard/billing?success=true`,
      cancel_url: `${host}/dashboard/billing?canceled=true`,
      metadata: {
        userId: user.id,
        plan,
      },
    });

    // Mark the DB so we know a checkout is in-flight. Not strictly necessary but
    // helps surface inconsistency if webhook delivery lags.
    await db.subscription
      .upsert({
        where: { userId: user.id },
        create: {
          userId: user.id,
          stripeCustomerId: customerId,
          plan: 'free',
          status: 'active',
        },
        update: { stripeCustomerId: customerId },
      })
      .catch(() => {
        /* ignore */
      });

    return NextResponse.json({ url: checkoutSession.url });
  } catch (error) {
    console.error('Error creating checkout session:', error);
    return NextResponse.json({ error: 'Failed to create checkout session' }, { status: 500 });
  }
}
