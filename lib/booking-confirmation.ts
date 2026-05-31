import { db } from '@/lib/db';
import { generateRawToken, getBaseUrl, hashBookingActionToken } from '@/lib/booking-action-tokens';
import { guestBookingConfirmationEmail, hostNewBookingEmail, sendEmail } from '@/lib/email';
import { buildIcsInvite, toBase64 } from '@/lib/ics';
import { scheduleBookingReminders } from '@/lib/reminders';
import { createBookingNotification, upsertUserNotification } from '@/lib/notifications';
import { upsertGoogleMeetEvent } from '@/lib/google-calendar';
import { recordBookingFunnelEvent } from '@/lib/booking-funnel';
import { sendWebhookEvent, serializeBookingForWebhook } from '@/lib/webhooks';
import { evaluateWorkflows } from '@/lib/workflows';

type BookingActionTokenDelegate = {
  create: (args: unknown) => Promise<unknown>;
};

const bookingActionToken = (db as unknown as { bookingActionToken: BookingActionTokenDelegate })
  .bookingActionToken;

function buildBookingDescription(params: {
  manageUrl?: string;
  conferenceJoinUrl?: string | null;
}) {
  return [
    params.manageUrl ? `Manage your booking: ${params.manageUrl}` : null,
    params.conferenceJoinUrl ? `Join meeting: ${params.conferenceJoinUrl}` : null,
  ]
    .filter(Boolean)
    .join('\n');
}

async function getBookingForConfirmation(bookingId: string) {
  return db.booking.findUnique({
    where: { id: bookingId },
    include: {
      meetingType: true,
      user: {
        select: {
          email: true,
          notifyBookings: true,
        },
      },
    },
  });
}

export async function runBookingConfirmationWorkflow(bookingId: string) {
  const booking = await getBookingForConfirmation(bookingId);

  if (!booking) {
    throw new Error(`Booking ${bookingId} not found`);
  }

  recordBookingFunnelEvent({
    userId: booking.userId,
    meetingTypeId: booking.meetingTypeId,
    bookingId: booking.id,
    eventType: 'booking_completed',
    metadata: {
      paymentStatus: booking.paymentStatus ?? 'not_applicable',
    },
  }).catch(() => {});

  await scheduleBookingReminders({
    bookingId: booking.id,
    startTime: booking.startTime,
    smsRemindersEnabled: booking.meetingType.smsRemindersEnabled,
    guestPhone: booking.guestPhone,
  });

  createBookingNotification(booking.userId, {
    guestName: booking.guestName,
    meetingTypeName: booking.meetingType.name,
    startTime: booking.startTime,
  }).catch(() => {});

  const rawManageToken = generateRawToken();
  const manageTokenHash = hashBookingActionToken(rawManageToken);
  const manageUrl = `${getBaseUrl()}/booking-manage?token=${encodeURIComponent(rawManageToken)}`;

  await bookingActionToken.create({
    data: {
      bookingId: booking.id,
      type: 'manage',
      tokenHash: manageTokenHash,
      expiresAt: booking.startTime,
    },
  });

  let bookingWithConference = booking;

  if (booking.meetingType.conferenceProvider === 'google_meet') {
    const googleConnection = await db.calendarConnection.findFirst({
      where: {
        userId: booking.userId,
        provider: 'google',
      },
      select: {
        id: true,
        accessToken: true,
        refreshToken: true,
        expiresAt: true,
        calendarId: true,
        isPrimary: true,
      },
    });

    if (googleConnection) {
      try {
        const conference = await upsertGoogleMeetEvent({
          connection: googleConnection,
          meetingName: booking.meetingType.name,
          guestName: booking.guestName,
          guestEmail: booking.guestEmail,
          guestNotes: booking.guestNotes,
          startTime: booking.startTime,
          endTime: booking.endTime,
          timezone: booking.timezone,
          manageUrl,
        });

        bookingWithConference = await db.booking.update({
          where: { id: booking.id },
          data: {
            conferenceProvider: 'google_meet',
            conferenceJoinUrl: conference.conferenceJoinUrl,
            conferenceLocation: conference.conferenceLocation,
            conferenceEventId: conference.eventId,
          },
          include: {
            meetingType: true,
            user: {
              select: {
                email: true,
                notifyBookings: true,
              },
            },
          },
        });
      } catch (error) {
        console.error('Failed to create Google Meet link for booking:', error);
        upsertUserNotification({
          userId: booking.userId,
          type: 'integration',
          severity: 'warning',
          title: 'Google Meet link not created',
          message:
            'A booking was created, but GrabbaTime could not generate its Google Meet link. Reconnect Google Calendar and try again.',
          actionUrl: '/dashboard/integrations/google',
          fingerprint: `google-meet-booking-${booking.userId}`,
        }).catch(() => {});
      }
    }
  }

  const guestEmailPayload = guestBookingConfirmationEmail({
    meetingName: bookingWithConference.meetingType.name,
    guestName: bookingWithConference.guestName,
    startTime: bookingWithConference.startTime,
    endTime: bookingWithConference.endTime,
    timeZone: bookingWithConference.timezone,
    manageUrl,
    bookingId: bookingWithConference.id,
    conferenceLocation: bookingWithConference.conferenceLocation,
    conferenceJoinUrl: bookingWithConference.conferenceJoinUrl,
  });

  const ics = buildIcsInvite({
    uid: `${bookingWithConference.id}@grabbatime.com`,
    title: bookingWithConference.meetingType.name,
    description:
      buildBookingDescription({
        manageUrl,
        conferenceJoinUrl: bookingWithConference.conferenceJoinUrl,
      }) || undefined,
    startTime: bookingWithConference.startTime,
    endTime: bookingWithConference.endTime,
    attendeeName: bookingWithConference.guestName,
    attendeeEmail: bookingWithConference.guestEmail,
    location: bookingWithConference.conferenceLocation || undefined,
    url: bookingWithConference.conferenceJoinUrl || manageUrl,
  });

  sendEmail({
    to: bookingWithConference.guestEmail,
    subject: guestEmailPayload.subject,
    html: guestEmailPayload.html,
    attachments: [
      {
        filename: 'booking.ics',
        content: toBase64(ics),
      },
    ],
  }).catch((err) => console.error('Failed to send guest confirmation email:', err));

  if (bookingWithConference.user?.email && bookingWithConference.user.notifyBookings) {
    const hostEmailPayload = hostNewBookingEmail({
      meetingName: bookingWithConference.meetingType.name,
      guestName: bookingWithConference.guestName,
      guestEmail: bookingWithConference.guestEmail,
      startTime: bookingWithConference.startTime,
      endTime: bookingWithConference.endTime,
      timeZone: bookingWithConference.timezone,
      conferenceLocation: bookingWithConference.conferenceLocation,
      conferenceJoinUrl: bookingWithConference.conferenceJoinUrl,
    });

    sendEmail({
      to: bookingWithConference.user.email,
      subject: hostEmailPayload.subject,
      html: hostEmailPayload.html,
      attachments: [
        {
          filename: 'booking.ics',
          content: toBase64(ics),
        },
      ],
    }).catch((err) => console.error('Failed to send host notification email:', err));
  }

  sendWebhookEvent(bookingWithConference.userId, {
    event: 'booking.created',
    timestamp: new Date().toISOString(),
    data: {
      booking: serializeBookingForWebhook(bookingWithConference),
      source: 'guest',
    },
  }).catch((error) => console.error('Failed to dispatch booking.created webhook:', error));

  evaluateWorkflows('booking.created', {
    id: bookingWithConference.id,
    userId: bookingWithConference.userId,
    guestName: bookingWithConference.guestName,
    guestEmail: bookingWithConference.guestEmail,
    guestPhone: bookingWithConference.guestPhone,
    guestNotes: bookingWithConference.guestNotes,
    createdAt: bookingWithConference.createdAt,
    startTime: bookingWithConference.startTime,
    endTime: bookingWithConference.endTime,
    timezone: bookingWithConference.timezone,
    meetingType: {
      id: bookingWithConference.meetingType.id,
      name: bookingWithConference.meetingType.name,
      duration: bookingWithConference.meetingType.duration,
    },
  }).catch((error) => console.error('Failed to evaluate booking.created workflows:', error));

  return bookingWithConference;
}

export async function finalizePendingPaidBooking(params: {
  bookingId: string;
  stripePaymentIntentId?: string | null;
}) {
  const currentBooking = await getBookingForConfirmation(params.bookingId);

  if (!currentBooking) {
    return null;
  }

  if (currentBooking.status === 'confirmed') {
    if (
      params.stripePaymentIntentId &&
      currentBooking.stripePaymentIntentId !== params.stripePaymentIntentId
    ) {
      await db.booking.update({
        where: { id: currentBooking.id },
        data: {
          stripePaymentIntentId: params.stripePaymentIntentId,
          paymentStatus: 'paid',
        },
      });
    } else if (currentBooking.paymentStatus !== 'paid') {
      await db.booking.update({
        where: { id: currentBooking.id },
        data: { paymentStatus: 'paid' },
      });
    }

    return getBookingForConfirmation(currentBooking.id);
  }

  const finalizeResult = await db.booking.updateMany({
    where: {
      id: params.bookingId,
      status: 'pending',
      paymentStatus: 'pending',
    },
    data: {
      status: 'confirmed',
      paymentStatus: 'paid',
      ...(params.stripePaymentIntentId ? { stripePaymentIntentId: params.stripePaymentIntentId } : {}),
    },
  });

  if (finalizeResult.count === 0) {
    return getBookingForConfirmation(params.bookingId);
  }

  return runBookingConfirmationWorkflow(params.bookingId);
}
