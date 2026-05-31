import { NextRequest, NextResponse } from 'next/server';
import { stripe, getPlanForPriceId } from '@/lib/stripe';
import { db } from '@/lib/db';
import { finalizePendingPaidBooking } from '@/lib/booking-confirmation';
import type Stripe from 'stripe';

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (error) {
    console.error('Webhook signature verification failed:', error);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  // Idempotency: bail out if we've already processed this event.id.
  // Stripe may retry delivery even after a 200; replaying a stale
  // `customer.subscription.deleted` or an old `checkout.session.completed`
  // would otherwise corrupt current DB state.
  try {
    await db.stripeWebhookEvent.create({
      data: { eventId: event.id, type: event.type },
    });
  } catch (err) {
    // Unique constraint violation → already processed, safe to ack.
    if (
      err &&
      typeof err === 'object' &&
      'code' in err &&
      (err as { code?: string }).code === 'P2002'
    ) {
      return NextResponse.json({ received: true, duplicate: true });
    }
    console.error('Failed to record stripe webhook event:', err);
    // Continue processing rather than failing the whole webhook on a record-keeping error
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.mode === 'payment') {
          const bookingId = session.metadata?.bookingId;
          if (!bookingId) {
            console.error('checkout.session.completed: missing bookingId in metadata');
            break;
          }

          await finalizePendingPaidBooking({
            bookingId,
            stripePaymentIntentId:
              typeof session.payment_intent === 'string' ? session.payment_intent : null,
          });
          break;
        }

        if (session.mode !== 'subscription' || !session.subscription || !session.customer) break;

        const userId = session.metadata?.userId;
        if (!userId) {
          console.error('checkout.session.completed: missing userId in metadata');
          break;
        }

        const sub = await stripe.subscriptions.retrieve(session.subscription as string, {
          expand: ['latest_invoice'],
        });
        const priceId = sub.items.data[0]?.price?.id;
        const plan = priceId ? getPlanForPriceId(priceId) : 'pro';
        const invoice = sub.latest_invoice as Stripe.Invoice | null;
        const periodEnd = invoice?.period_end
          ? new Date(invoice.period_end * 1000)
          : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

        await db.subscription.upsert({
          where: { userId },
          create: {
            userId,
            stripeCustomerId: session.customer as string,
            stripeSubscriptionId: sub.id,
            stripePriceId: priceId || null,
            plan,
            status: sub.status === 'active' ? 'active' : sub.status,
            currentPeriodEnd: periodEnd,
            cancelAtPeriodEnd: sub.cancel_at_period_end,
          },
          update: {
            stripeSubscriptionId: sub.id,
            stripePriceId: priceId || null,
            plan,
            status: sub.status === 'active' ? 'active' : sub.status,
            currentPeriodEnd: periodEnd,
            cancelAtPeriodEnd: sub.cancel_at_period_end,
          },
        });
        break;
      }

      case 'checkout.session.expired': {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.mode !== 'payment') break;

        const bookingId = session.metadata?.bookingId;
        if (!bookingId) {
          console.error('checkout.session.expired: missing bookingId in metadata');
          break;
        }

        await db.booking.updateMany({
          where: {
            id: bookingId,
            status: 'pending',
            paymentStatus: 'pending',
          },
          data: {
            status: 'cancelled',
            paymentStatus: 'failed',
          },
        });
        break;
      }

      case 'customer.subscription.updated': {
        const sub = event.data.object as Stripe.Subscription;
        const priceId = sub.items.data[0]?.price?.id;
        const plan = priceId ? getPlanForPriceId(priceId) : 'free';

        const updateData: Record<string, unknown> = {
          stripePriceId: priceId || null,
          plan,
          status: sub.status === 'active' ? 'active' : sub.status,
          cancelAtPeriodEnd: sub.cancel_at_period_end,
        };

        // Get period end from latest invoice if available
        if (sub.latest_invoice && typeof sub.latest_invoice === 'string') {
          const inv = await stripe.invoices.retrieve(sub.latest_invoice);
          if (inv.period_end) {
            updateData.currentPeriodEnd = new Date(inv.period_end * 1000);
          }
        }

        await db.subscription.updateMany({
          where: { stripeSubscriptionId: sub.id },
          data: updateData,
        });
        break;
      }

      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription;

        await db.subscription.updateMany({
          where: { stripeSubscriptionId: sub.id },
          data: {
            plan: 'free',
            status: 'canceled',
            stripeSubscriptionId: null,
            stripePriceId: null,
            cancelAtPeriodEnd: false,
          },
        });
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        const subId = typeof invoice.parent?.subscription_details?.subscription === 'string'
          ? invoice.parent.subscription_details.subscription
          : null;
        if (!subId) break;

        await db.subscription.updateMany({
          where: { stripeSubscriptionId: subId },
          data: { status: 'past_due' },
        });
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    // Log but return 200 to prevent Stripe from retrying the same event
    console.error('Webhook processing error:', error);
    return NextResponse.json({ received: true, error: 'Processing failed' });
  }
}
