import { NextRequest, NextResponse } from 'next/server';
import { getApiUser } from '@/lib/api-auth';
import { db } from '@/lib/db';
import { stripe } from '@/lib/stripe';
import { getAppBaseUrl } from '@/lib/app-url';
import { buildRateLimitKey, rateLimit, rateLimitHeaders } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  try {
    const user = await getApiUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Creating a Stripe billing portal session has a small cost and
    // shouldn't be hammered. 10/min is plenty for legitimate use.
    const limit = await rateLimit({
      key: buildRateLimitKey(['billing-portal', user.id]),
      limit: 10,
      windowMs: 60_000,
    });
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Too many billing portal requests.' },
        { status: 429, headers: rateLimitHeaders(limit) }
      );
    }

    const subscription = await db.subscription.findUnique({
      where: { userId: user.id },
      select: { stripeCustomerId: true },
    });

    if (!subscription?.stripeCustomerId) {
      return NextResponse.json({ error: 'No billing account found' }, { status: 404 });
    }

    const host = getAppBaseUrl(req);

    const portalSession = await stripe.billingPortal.sessions.create({
      customer: subscription.stripeCustomerId,
      return_url: `${host}/dashboard/billing`,
    });

    return NextResponse.json({ url: portalSession.url });
  } catch (error) {
    console.error('Error creating portal session:', error);
    return NextResponse.json({ error: 'Failed to create portal session' }, { status: 500 });
  }
}
