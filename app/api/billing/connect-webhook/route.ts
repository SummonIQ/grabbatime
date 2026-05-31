import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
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
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_CONNECT_WEBHOOK_SECRET!
    );
  } catch (error) {
    console.error('Connect webhook signature verification failed:', error);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  try {
    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        const bookingId = paymentIntent.metadata?.bookingId;

        if (!bookingId) {
          console.error('payment_intent.succeeded: missing bookingId in metadata');
          break;
        }

        await finalizePendingPaidBooking({
          bookingId,
          stripePaymentIntentId: paymentIntent.id,
        });
        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        const bookingId = paymentIntent.metadata?.bookingId;

        if (!bookingId) {
          console.error('payment_intent.payment_failed: missing bookingId in metadata');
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
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Connect webhook processing error:', error);
    return NextResponse.json({ received: true, error: 'Processing failed' });
  }
}
