import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { hashBookingActionToken } from '@/lib/booking-action-tokens';
import { guestCancelledEmail, hostCancelledEmail, sendEmail } from '@/lib/email';
import { buildRateLimitKey, getClientIp, rateLimit, rateLimitHeaders } from '@/lib/rate-limit';
import { cancelBookingReminders } from '@/lib/reminders';
import { sendWebhookEvent, serializeBookingForWebhook } from '@/lib/webhooks';
import { cancelGoogleCalendarEvent } from '@/lib/google-calendar';
import { upsertUserNotification } from '@/lib/notifications';

type BookingActionTokenRecord = {
  id: string;
  expiresAt: Date | string;
  booking: {
    id: string;
    startTime: Date;
    endTime: Date;
    timezone: string;
    status: string;
    guestName: string;
    guestEmail: string;
  };
};

type BookingActionTokenDelegate = {
  findFirst: (args: unknown) => Promise<unknown>;
  update: (args: unknown) => Promise<unknown>;
};

const bookingActionToken = (db as unknown as { bookingActionToken: BookingActionTokenDelegate })
  .bookingActionToken;

export async function POST(req: NextRequest) {
  try {
    const cancelLimit = await rateLimit({
      key: buildRateLimitKey(['api', 'public', 'bookings', 'cancel', getClientIp(req)]),
      limit: 30,
      windowMs: 60_000,
    });

    if (!cancelLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests' },
        { status: 429, headers: rateLimitHeaders(cancelLimit) }
      );
    }

    const body = await req.json().catch(() => null);
    const token = body?.token as string | undefined;

    if (!token) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const tokenHash = hashBookingActionToken(token);

    const record = (await bookingActionToken.findFirst({
      where: {
        tokenHash,
        type: 'manage',
        usedAt: null,
      },
      include: {
        booking: {
          include: {
            meetingType: true,
            user: {
              select: {
                email: true,
                notifyCancellations: true,
              },
            },
          },
        },
      },
    })) as unknown as BookingActionTokenRecord | null;

    if (!record) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const now = new Date();
    if (record.expiresAt && new Date(record.expiresAt) <= now) {
      return NextResponse.json({ error: 'Not found' }, { status: 410 });
    }

    const booking = record.booking;

    if (new Date(booking.startTime) <= now) {
      return NextResponse.json(
        { error: 'This booking can no longer be cancelled' },
        { status: 409 }
      );
    }

    const updated = await db.booking.update({
      where: { id: booking.id },
      data: {
        status: booking.status === 'cancelled' ? booking.status : 'cancelled',
      },
      include: {
        meetingType: true,
        user: {
          select: {
            email: true,
            notifyCancellations: true,
          },
        },
      },
    });

    await cancelBookingReminders(updated.id);

    if (updated.conferenceProvider === 'google_meet' && updated.conferenceEventId) {
      const googleConnection = await db.calendarConnection.findFirst({
        where: {
          userId: updated.userId,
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
          await cancelGoogleCalendarEvent({
            connection: googleConnection,
            eventId: updated.conferenceEventId,
          });
        } catch (error) {
          console.error('Failed to cancel Google Meet event for booking:', error);
          upsertUserNotification({
            userId: updated.userId,
            type: 'integration',
            severity: 'warning',
            title: 'Google Meet event not cancelled',
            message:
              'A booking was cancelled, but GrabbaTime could not remove its Google Meet event. Reconnect Google Calendar and try again.',
            actionUrl: '/dashboard/integrations/google',
            fingerprint: `google-meet-booking-${updated.userId}`,
          }).catch(() => {});
        }
      }
    }

    await bookingActionToken.update({
      where: { id: record.id },
      data: { usedAt: now },
    });

    const guestEmailPayload = guestCancelledEmail({
      meetingName: updated.meetingType.name,
      guestName: updated.guestName,
      startTime: updated.startTime,
      endTime: updated.endTime,
      timeZone: updated.timezone,
      conferenceLocation: updated.conferenceLocation,
      conferenceJoinUrl: updated.conferenceJoinUrl,
    });

    await sendEmail({
      to: updated.guestEmail,
      subject: guestEmailPayload.subject,
      html: guestEmailPayload.html,
    });

    if (updated.user?.email && updated.user.notifyCancellations) {
      const hostEmailPayload = hostCancelledEmail({
        meetingName: updated.meetingType.name,
        guestName: updated.guestName,
        guestEmail: updated.guestEmail,
        startTime: updated.startTime,
        endTime: updated.endTime,
        timeZone: updated.timezone,
        conferenceLocation: updated.conferenceLocation,
        conferenceJoinUrl: updated.conferenceJoinUrl,
      });

      await sendEmail({
        to: updated.user.email,
        subject: hostEmailPayload.subject,
        html: hostEmailPayload.html,
      });
    }

    sendWebhookEvent(updated.userId, {
      event: 'booking.cancelled',
      timestamp: new Date().toISOString(),
      data: {
        booking: serializeBookingForWebhook(updated),
        source: 'guest',
      },
    }).catch((error) => console.error('Failed to dispatch booking.cancelled webhook:', error));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error cancelling booking via token:', error);
    return NextResponse.json({ error: 'Failed to cancel booking' }, { status: 500 });
  }
}
