import { notFound } from 'next/navigation';
import Link from 'next/link';
import { format } from 'date-fns';
import { CheckCircle, Calendar, Clock, Mail, Download, Video } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { finalizePendingPaidBooking } from '@/lib/booking-confirmation';
import { db } from '@/lib/db';
import { getStripe } from '@/lib/stripe';

function getFirstSearchParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function BookingConfirmedPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = searchParams ? await searchParams : {};
  const bookingId = getFirstSearchParam(query.id);
  const sessionId = getFirstSearchParam(query.session_id);

  if (!bookingId) {
    notFound();
  }

  const getBooking = () =>
    db.booking.findUnique({
      where: { id: bookingId },
      select: {
        id: true,
        startTime: true,
        endTime: true,
        timezone: true,
        status: true,
        paymentStatus: true,
        conferenceJoinUrl: true,
        conferenceLocation: true,
        meetingType: {
          select: {
            name: true,
            duration: true,
            color: true,
            user: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

  let booking = await getBooking();

  if (!booking) {
    notFound();
  }

  if (booking.status === 'pending' && sessionId) {
    try {
      const stripe = getStripe();
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      if (
        session.mode === 'payment' &&
        session.payment_status === 'paid' &&
        session.metadata?.bookingId === bookingId
      ) {
        await finalizePendingPaidBooking({
          bookingId,
          stripePaymentIntentId:
            typeof session.payment_intent === 'string' ? session.payment_intent : null,
        });
        booking = await getBooking();
      }
    } catch (error) {
      console.error('Failed to verify checkout session on confirmation page:', error);
    }
  }

  if (!booking) {
    notFound();
  }

  const durationMinutes = Math.round(
    (new Date(booking.endTime).getTime() - new Date(booking.startTime).getTime()) / 60000
  );
  const isPending = booking.status === 'pending';

  return (
    <div className="bg-grain booking-aurora-bg relative min-h-screen [color-scheme:dark]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-[-6%] left-[-8%] h-[16rem] w-[16rem] rounded-full bg-cyan-400/10 blur-3xl sm:h-[28rem] sm:w-[28rem]" />
        <div className="absolute top-[12%] right-[-10%] h-[14rem] w-[14rem] rounded-full bg-amber-400/10 blur-3xl sm:h-[24rem] sm:w-[24rem]" />
        <div className="absolute bottom-[-10%] left-[18%] h-[16rem] w-[16rem] rounded-full bg-emerald-400/8 blur-3xl sm:h-[30rem] sm:w-[30rem]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_36%),linear-gradient(180deg,rgba(255,255,255,0.03),rgba(255,255,255,0))]" />
      </div>

      <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-16">
        <div className="w-full max-w-lg">
          <div className="flex justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/15 ring-1 ring-emerald-400/20">
              <CheckCircle className="h-10 w-10 text-emerald-400" />
            </div>
          </div>

          <div className="mt-6 text-center">
            <h1 className="text-3xl font-semibold tracking-tight text-white">
              {isPending ? 'Finalizing Your Booking' : 'Booking Confirmed'}
            </h1>
            <p className="mt-2 text-sm text-white/60">
              {isPending
                ? 'Your payment went through. We are wrapping up the calendar invite and confirmation email now.'
                : 'Your meeting has been scheduled. A confirmation email is on the way.'}
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-5 w-5 text-white/40" />
                <div>
                  <p className="text-sm font-medium text-white">{booking.meetingType.name}</p>
                  <p className="text-sm text-white/50">
                    {format(new Date(booking.startTime), 'EEEE, MMMM d, yyyy')}
                  </p>
                </div>
              </div>

              <div className="h-px bg-white/8" />

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 text-white/40" />
                <div>
                  <p className="text-sm font-medium text-white">
                    {`${format(new Date(booking.startTime), 'h:mm a')} - ${format(new Date(booking.endTime), 'h:mm a')}`}
                  </p>
                  <p className="text-sm text-white/50">
                    {durationMinutes} min {booking.timezone ? `· ${booking.timezone}` : ''}
                  </p>
                </div>
              </div>

              <div className="h-px bg-white/8" />

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 text-white/40" />
                <div>
                  <p className="text-sm font-medium text-white">Confirmation Sent</p>
                  <p className="text-sm text-white/50">
                    {isPending
                      ? 'Refresh in a moment if your confirmation email has not arrived yet'
                      : 'Check your email for details and a calendar invite'}
                  </p>
                </div>
              </div>

              {booking.conferenceJoinUrl ? (
                <>
                  <div className="h-px bg-white/8" />
                  <div className="flex items-start gap-3">
                    <Video className="mt-0.5 h-5 w-5 text-white/40" />
                    <div>
                      <p className="text-sm font-medium text-white">
                        {booking.conferenceLocation || 'Video meeting'}
                      </p>
                      <a
                        href={booking.conferenceJoinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm text-cyan-300 hover:text-cyan-200"
                      >
                        Open meeting link
                      </a>
                    </div>
                  </div>
                </>
              ) : null}
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            {booking.conferenceJoinUrl ? (
              <Button
                className="flex-1 rounded-xl bg-cyan-300 text-gray-950 hover:bg-cyan-200"
                asChild
              >
                <a href={booking.conferenceJoinUrl} target="_blank" rel="noreferrer">
                  <Video className="h-4 w-4" />
                  Join Meeting
                </a>
              </Button>
            ) : null}
            <Button
              className="flex-1 rounded-xl border border-white/10 bg-white/[0.06] text-white backdrop-blur-xl hover:bg-white/[0.10]"
              variant="ghost"
              asChild
            >
              <a href={`/api/bookings/${encodeURIComponent(bookingId)}/ics/public`}>
                <Download className="h-4 w-4" />
                Add to Calendar
              </a>
            </Button>
            <Button className="flex-1 rounded-xl bg-white text-gray-900 hover:bg-white/90" asChild>
              <Link href="/">Back to Home</Link>
            </Button>
          </div>

          <p className="mt-6 text-center text-xs text-white/35">
            Need to reschedule or cancel? Use the link in your confirmation email.
          </p>
        </div>

        <div className="mt-12 text-center">
          <span className="text-xs text-white/40">
            Powered by{' '}
            <Link href="/" className="underline transition-colors hover:text-white/60">
              GrabbaTime
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
}
