import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import {
  addMinutesToDate,
  applyBuffersToSlot,
  doSlotsOverlap,
  parseTimeToMinutes,
} from '@/lib/booking-utils';
import { getUtcDayRange, getUtcWeekRange } from '@/lib/booking-limits';
import { generateRawToken, getBaseUrl, hashBookingActionToken } from '@/lib/booking-action-tokens';
import { buildBlockingBookingStatusWhere } from '@/lib/booking-holds';
import { guestRescheduledEmail, hostRescheduledEmail, sendEmail } from '@/lib/email';
import { buildRateLimitKey, getClientIp, rateLimit, rateLimitHeaders } from '@/lib/rate-limit';
import { buildIcsInvite, toBase64 } from '@/lib/ics';
import { scheduleBookingReminders } from '@/lib/reminders';
import { sendWebhookEvent, serializeBookingForWebhook } from '@/lib/webhooks';
import { evaluateWorkflows } from '@/lib/workflows';
import { upsertGoogleMeetEvent } from '@/lib/google-calendar';
import { upsertUserNotification } from '@/lib/notifications';

const OUTSIDE_AVAILABILITY_ERROR = 'Requested time is outside availability';

type BookingActionTokenDelegate = {
  findFirst: (args: unknown) => Promise<unknown>;
  update: (args: unknown) => Promise<unknown>;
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

export async function POST(req: NextRequest) {
  try {
    const rescheduleLimit = await rateLimit({
      key: buildRateLimitKey(['api', 'public', 'bookings', 'reschedule', getClientIp(req)]),
      limit: 20,
      windowMs: 60_000,
    });

    if (!rescheduleLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests' },
        { status: 429, headers: rateLimitHeaders(rescheduleLimit) }
      );
    }

    const body = await req.json().catch(() => null);
    const token = body?.token as string | undefined;
    const startTime = body?.startTime as string | undefined;
    const endTime = body?.endTime as string | undefined;

    if (!token || !startTime || !endTime) {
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
                notifyBookings: true,
              },
            },
          },
        },
      },
    })) as unknown as {
      id: string;
      expiresAt: Date;
      booking: {
        id: string;
        userId: string;
        startTime: Date;
        endTime: Date;
        timezone: string;
        status: string;
        guestName: string;
        guestEmail: string;
        meetingType: {
          id: string;
          name: string;
          bufferBefore: number | null;
          bufferAfter: number | null;
          minNoticeMinutes?: number | null;
          maxBookingWindowDays?: number | null;
          maxBookingsPerDay?: number | null;
          maxBookingsPerWeek?: number | null;
        };
        user: {
          email: string | null;
          notifyBookings: boolean;
        } | null;
      };
    } | null;

    if (!record) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const now = new Date();
    if (record.expiresAt && new Date(record.expiresAt) <= now) {
      return NextResponse.json({ error: 'Not found' }, { status: 410 });
    }

    const booking = record.booking;

    if (booking.status !== 'confirmed') {
      return NextResponse.json(
        { error: 'This booking can no longer be rescheduled' },
        { status: 409 }
      );
    }

    if (new Date(booking.startTime) <= now) {
      return NextResponse.json(
        { error: 'This booking can no longer be rescheduled' },
        { status: 409 }
      );
    }

    const newStart = new Date(startTime);
    const newEnd = new Date(endTime);

    if (Number.isNaN(newStart.getTime()) || Number.isNaN(newEnd.getTime())) {
      return NextResponse.json({ error: 'Invalid time range' }, { status: 400 });
    }

    if (newStart >= newEnd) {
      return NextResponse.json({ error: 'Invalid time range' }, { status: 400 });
    }

    if (newStart <= now) {
      return NextResponse.json({ error: 'This time slot is no longer available' }, { status: 409 });
    }

    const minNoticeMinutes = booking.meetingType.minNoticeMinutes ?? 0;
    if (minNoticeMinutes > 0) {
      const cutoff = new Date(now.getTime() + minNoticeMinutes * 60 * 1000);
      if (newStart < cutoff) {
        return NextResponse.json(
          { error: 'This time slot is no longer available' },
          { status: 409 }
        );
      }
    }

    const maxWindowDays = booking.meetingType.maxBookingWindowDays;
    if (maxWindowDays !== null && maxWindowDays !== undefined) {
      const maxWindowEnd = new Date(now.getTime() + maxWindowDays * 24 * 60 * 60 * 1000);
      if (newStart > maxWindowEnd) {
        return NextResponse.json(
          { error: 'This time slot is no longer available' },
          { status: 409 }
        );
      }
    }

    const maxBookingsPerDay = booking.meetingType.maxBookingsPerDay;
    const maxBookingsPerWeek = booking.meetingType.maxBookingsPerWeek;
    if (booking.meetingType.id && (maxBookingsPerDay || maxBookingsPerWeek)) {
      const [{ start: dayStart, end: dayEnd }, { start: weekStart, end: weekEnd }] = [
        getUtcDayRange(newStart),
        getUtcWeekRange(newStart),
      ];

      const [dayCount, weekCount] = await Promise.all([
        maxBookingsPerDay
          ? db.booking.count({
              where: {
                meetingTypeId: booking.meetingType.id,
                ...buildBlockingBookingStatusWhere(now),
                id: { not: booking.id },
                startTime: { gte: dayStart, lte: dayEnd },
              },
            })
          : Promise.resolve(0),
        maxBookingsPerWeek
          ? db.booking.count({
              where: {
                meetingTypeId: booking.meetingType.id,
                ...buildBlockingBookingStatusWhere(now),
                id: { not: booking.id },
                startTime: { gte: weekStart, lte: weekEnd },
              },
            })
          : Promise.resolve(0),
      ]);

      if (maxBookingsPerDay && dayCount >= maxBookingsPerDay) {
        return NextResponse.json(
          { error: 'This time slot is no longer available' },
          { status: 409 }
        );
      }

      if (maxBookingsPerWeek && weekCount >= maxBookingsPerWeek) {
        return NextResponse.json(
          { error: 'This time slot is no longer available' },
          { status: 409 }
        );
      }
    }

    const oldStartTime = booking.startTime;
    const oldEndTime = booking.endTime;

    const newBlockedSlot = applyBuffersToSlot(
      { startTime: newStart, endTime: newEnd },
      booking.meetingType.bufferBefore ?? 0,
      booking.meetingType.bufferAfter ?? 0
    );

    const [defaultAvailability, fallbackAvailability] = await Promise.all([
      db.availability.findFirst({
        where: { userId: booking.userId, isDefault: true },
        include: { rules: true },
      }),
      db.availability.findFirst({
        where: { userId: booking.userId },
        include: { rules: true },
      }),
    ]);

    const availability = defaultAvailability || fallbackAvailability;
    if (!availability) {
      return NextResponse.json({ error: OUTSIDE_AVAILABILITY_ERROR }, { status: 400 });
    }

    const startOfDay = new Date(newStart);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(newStart);
    endOfDay.setHours(23, 59, 59, 999);

    if (newBlockedSlot.startTime < startOfDay || newBlockedSlot.endTime > endOfDay) {
      return NextResponse.json({ error: OUTSIDE_AVAILABILITY_ERROR }, { status: 400 });
    }

    const dayOfWeek = newStart.getDay();
    const dayRules = availability.rules.filter((rule) => rule.dayOfWeek === dayOfWeek);
    if (dayRules.length === 0) {
      return NextResponse.json({ error: OUTSIDE_AVAILABILITY_ERROR }, { status: 400 });
    }

    const blockedStartMinutes =
      newBlockedSlot.startTime.getHours() * 60 + newBlockedSlot.startTime.getMinutes();
    const blockedEndMinutes =
      newBlockedSlot.endTime.getHours() * 60 + newBlockedSlot.endTime.getMinutes();

    const fitsAvailability = dayRules.some((rule) => {
      const ruleStart = parseTimeToMinutes(rule.startTime);
      const ruleEnd = parseTimeToMinutes(rule.endTime);
      return blockedStartMinutes >= ruleStart && blockedEndMinutes <= ruleEnd;
    });

    if (!fitsAvailability) {
      return NextResponse.json({ error: OUTSIDE_AVAILABILITY_ERROR }, { status: 400 });
    }

    const exceptions = await db.availabilityException.findMany({
      where: {
        userId: booking.userId,
        OR: [
          { startTime: { gte: startOfDay, lte: endOfDay } },
          { endTime: { gte: startOfDay, lte: endOfDay } },
          { AND: [{ startTime: { lte: startOfDay } }, { endTime: { gte: endOfDay } }] },
        ],
      },
      select: { startTime: true, endTime: true },
    });

    const hasExceptionConflict = exceptions.some((exception) =>
      doSlotsOverlap(newBlockedSlot, {
        startTime: exception.startTime,
        endTime: exception.endTime,
      })
    );

    if (hasExceptionConflict) {
      return NextResponse.json({ error: 'This time slot is no longer available' }, { status: 409 });
    }

    const { _max: maxBuffers } = await db.meetingType.aggregate({
      where: { userId: booking.userId },
      _max: { bufferBefore: true, bufferAfter: true },
    });

    const maxBufferBefore = maxBuffers.bufferBefore ?? 0;
    const maxBufferAfter = maxBuffers.bufferAfter ?? 0;

    const candidates = await db.booking.findMany({
      where: {
        userId: booking.userId,
        ...buildBlockingBookingStatusWhere(now),
        id: { not: booking.id },
        startTime: { lt: addMinutesToDate(newBlockedSlot.endTime, maxBufferBefore) },
        endTime: { gt: addMinutesToDate(newBlockedSlot.startTime, -maxBufferAfter) },
      },
      select: {
        startTime: true,
        endTime: true,
        meetingType: {
          select: {
            bufferBefore: true,
            bufferAfter: true,
          },
        },
      },
    });

    const hasConflict = candidates.some((b) => {
      const existingBlockedSlot = applyBuffersToSlot(
        { startTime: b.startTime, endTime: b.endTime },
        b.meetingType.bufferBefore ?? 0,
        b.meetingType.bufferAfter ?? 0
      );
      return doSlotsOverlap(newBlockedSlot, existingBlockedSlot);
    });

    if (hasConflict) {
      return NextResponse.json(
        { error: 'This time slot conflicts with another booking' },
        { status: 409 }
      );
    }

    const updated = await db.booking.update({
      where: { id: booking.id },
      data: {
        startTime: newStart,
        endTime: newEnd,
        status: 'confirmed',
        ...(body?.timezone && { timezone: body.timezone as string }),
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

    await scheduleBookingReminders({ bookingId: updated.id, startTime: updated.startTime });

    await bookingActionToken.update({
      where: { id: record.id },
      data: { usedAt: now },
    });

    const rawManageToken = generateRawToken();
    const manageTokenHash = hashBookingActionToken(rawManageToken);
    const manageUrl = `${getBaseUrl()}/booking-manage?token=${encodeURIComponent(rawManageToken)}`;

    await bookingActionToken.create({
      data: {
        bookingId: updated.id,
        type: 'manage',
        tokenHash: manageTokenHash,
        expiresAt: updated.startTime,
      },
    });

    let updatedBooking = updated;

    if (updated.meetingType.conferenceProvider === 'google_meet') {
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
          const conference = await upsertGoogleMeetEvent({
            connection: googleConnection,
            existingEventId: updated.conferenceEventId,
            meetingName: updated.meetingType.name,
            guestName: updated.guestName,
            guestEmail: updated.guestEmail,
            guestNotes: updated.guestNotes,
            startTime: updated.startTime,
            endTime: updated.endTime,
            timezone: updated.timezone,
            manageUrl,
          });

          updatedBooking = await db.booking.update({
            where: { id: updated.id },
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
          console.error('Failed to update Google Meet link on reschedule:', error);
          upsertUserNotification({
            userId: updated.userId,
            type: 'integration',
            severity: 'warning',
            title: 'Google Meet link not updated',
            message:
              'A booking was rescheduled, but GrabbaTime could not update its Google Meet link. Reconnect Google Calendar and try again.',
            actionUrl: '/dashboard/integrations/google',
            fingerprint: `google-meet-booking-${updated.userId}`,
          }).catch(() => {});
        }
      }
    }

    const guestEmailPayload = guestRescheduledEmail({
      meetingName: updatedBooking.meetingType.name,
      guestName: updatedBooking.guestName,
      oldStartTime,
      oldEndTime,
      newStartTime: updatedBooking.startTime,
      newEndTime: updatedBooking.endTime,
      timeZone: updatedBooking.timezone,
      manageUrl,
      conferenceLocation: updatedBooking.conferenceLocation,
      conferenceJoinUrl: updatedBooking.conferenceJoinUrl,
    });

    const ics = buildIcsInvite({
      uid: `${updatedBooking.id}@grabbatime.com`,
      title: updatedBooking.meetingType.name,
      description:
        buildBookingDescription({
          manageUrl,
          conferenceJoinUrl: updatedBooking.conferenceJoinUrl,
        }) || undefined,
      startTime: updatedBooking.startTime,
      endTime: updatedBooking.endTime,
      attendeeName: updatedBooking.guestName,
      attendeeEmail: updatedBooking.guestEmail,
      location: updatedBooking.conferenceLocation || undefined,
      url: updatedBooking.conferenceJoinUrl || manageUrl,
    });

    await sendEmail({
      to: updatedBooking.guestEmail,
      subject: guestEmailPayload.subject,
      html: guestEmailPayload.html,
      attachments: [
        {
          filename: 'booking.ics',
          content: toBase64(ics),
        },
      ],
    });

    if (updatedBooking.user?.email && updatedBooking.user.notifyBookings) {
      const hostEmailPayload = hostRescheduledEmail({
        meetingName: updatedBooking.meetingType.name,
        guestName: updatedBooking.guestName,
        guestEmail: updatedBooking.guestEmail,
        oldStartTime,
        oldEndTime,
        newStartTime: updatedBooking.startTime,
        newEndTime: updatedBooking.endTime,
        timeZone: updatedBooking.timezone,
        conferenceLocation: updatedBooking.conferenceLocation,
        conferenceJoinUrl: updatedBooking.conferenceJoinUrl,
      });

      await sendEmail({
        to: updatedBooking.user.email,
        subject: hostEmailPayload.subject,
        html: hostEmailPayload.html,
        attachments: [
          {
            filename: 'booking.ics',
            content: toBase64(ics),
          },
        ],
      });
    }

    sendWebhookEvent(updatedBooking.userId, {
      event: 'booking.rescheduled',
      timestamp: new Date().toISOString(),
      data: {
        booking: serializeBookingForWebhook(updatedBooking),
        previousBooking: {
          startTime: oldStartTime.toISOString(),
          endTime: oldEndTime.toISOString(),
        },
        source: 'guest',
      },
    }).catch((error) => console.error('Failed to dispatch booking.rescheduled webhook:', error));

    evaluateWorkflows('booking.rescheduled', {
      id: updatedBooking.id,
      userId: updatedBooking.userId,
      guestName: updatedBooking.guestName,
      guestEmail: updatedBooking.guestEmail,
      guestPhone: updatedBooking.guestPhone,
      guestNotes: updatedBooking.guestNotes,
      createdAt: updatedBooking.createdAt,
      startTime: updatedBooking.startTime,
      endTime: updatedBooking.endTime,
      timezone: updatedBooking.timezone,
      meetingType: {
        id: updatedBooking.meetingType.id,
        name: updatedBooking.meetingType.name,
        duration: updatedBooking.meetingType.duration,
      },
    }).catch((error) => console.error('Failed to evaluate booking.rescheduled workflows:', error));

    return NextResponse.json({
      success: true,
      bookingId: updated.id,
      token: rawManageToken,
    });
  } catch (error) {
    console.error('Error rescheduling booking via token:', error);
    return NextResponse.json({ error: 'Failed to reschedule booking' }, { status: 500 });
  }
}
