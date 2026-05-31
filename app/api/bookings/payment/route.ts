import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { bookingId } = body as { bookingId: string };

    if (!bookingId) {
      return NextResponse.json({ error: 'bookingId is required' }, { status: 400 });
    }

    const booking = await db.booking.findUnique({
      where: { id: bookingId },
      include: {
        meetingType: {
          select: {
            requirePayment: true,
            paymentAmount: true,
            paymentCurrency: true,
            userId: true,
          },
        },
      },
    });

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    if (!booking.meetingType.requirePayment) {
      return NextResponse.json({ error: 'This meeting type does not require payment' }, { status: 400 });
    }

    if (!booking.meetingType.paymentAmount || booking.meetingType.paymentAmount <= 0) {
      return NextResponse.json({ error: 'Invalid payment amount configured' }, { status: 400 });
    }

    // Get the host user's Connect account
    const hostUser = await db.user.findUniqueOrThrow({
      where: { id: booking.meetingType.userId },
      select: { stripeConnectAccountId: true },
    });

    if (!hostUser.stripeConnectAccountId) {
      return NextResponse.json({ error: 'Host has not set up payment collection' }, { status: 400 });
    }

    // If a payment intent already exists, return its client secret
    if (booking.stripePaymentIntentId) {
      const existingIntent = await stripe.paymentIntents.retrieve(booking.stripePaymentIntentId);
      if (existingIntent.status !== 'canceled' && existingIntent.client_secret) {
        return NextResponse.json({ clientSecret: existingIntent.client_secret });
      }
    }

    const amount = booking.meetingType.paymentAmount;
    const applicationFee = Math.round(amount * 0.1); // 10% platform fee

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: booking.meetingType.paymentCurrency,
      application_fee_amount: applicationFee,
      transfer_data: {
        destination: hostUser.stripeConnectAccountId,
      },
      metadata: {
        bookingId: booking.id,
        meetingTypeId: booking.meetingTypeId,
        hostUserId: booking.meetingType.userId,
        guestEmail: booking.guestEmail,
      },
    });

    await db.booking.update({
      where: { id: bookingId },
      data: {
        stripePaymentIntentId: paymentIntent.id,
        paymentStatus: 'pending',
      },
    });

    return NextResponse.json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    console.error('Error creating payment intent:', error);
    return NextResponse.json({ error: 'Failed to create payment' }, { status: 500 });
  }
}
