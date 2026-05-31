import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import {
  addMinutesToDate,
  applyBuffersToSlot,
  doSlotsOverlap,
  parseTimeToMinutes,
} from '@/lib/booking-utils';
import { getUtcDayRange, getUtcWeekRange } from '@/lib/booking-limits';
import { buildBlockingBookingStatusWhere } from '@/lib/booking-holds';
import { cancelBookingReminders, scheduleBookingReminders } from '@/lib/reminders';
import { fetchAppleCalendarEvents } from '@/lib/apple-caldav';
import { fetchIcsEvents } from '@/lib/ics-import';
import { fetchMicrosoftCalendarEvents } from '@/lib/microsoft-calendar';
import {
  guestCancelledEmail,
  guestRescheduledEmail,
  hostCancelledEmail,
  hostRescheduledEmail,
  sendEmail,
} from '@/lib/email';
import { buildIcsInvite, toBase64 } from '@/lib/ics';
import { createCancellationNotification, upsertUserNotification } from '@/lib/notifications';
import { sendWebhookEvent, serializeBookingForWebhook } from '@/lib/webhooks';
import { cancelGoogleCalendarEvent, upsertGoogleMeetEvent } from '@/lib/google-calendar';
import { evaluateWorkflows } from '@/lib/workflows';
import {
  generateRawToken,
  getBaseUrl as getTokenBaseUrl,
  hashBookingActionToken,
} from '@/lib/booking-action-tokens';

const OUTSIDE_AVAILABILITY_ERROR = 'Requested time is outside availability';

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

// GET /api/bookings/[id] - Get a specific booking
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const booking = await db.booking.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
      include: {
        meetingType: true,
      },
    });

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    return NextResponse.json(booking);
  } catch (error) {
    console.error('Error fetching booking:', error);
    return NextResponse.json({ error: 'Failed to fetch booking' }, { status: 500 });
  }
}

// PATCH /api/bookings/[id] - Update a booking (e.g., reschedule)
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { startTime, endTime, status } = body;

    // Check if booking exists and belongs to user
    const existing = await db.booking.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
      include: {
        meetingType: {
          select: {
            id: true,
            name: true,
            minNoticeMinutes: true,
            maxBookingWindowDays: true,
            maxBookingsPerDay: true,
            maxBookingsPerWeek: true,
            bufferBefore: true,
            bufferAfter: true,
            conferenceProvider: true,
          },
        },
      },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    const oldStartTime = existing.startTime;
    const oldEndTime = existing.endTime;
    const oldStatus = existing.status;

    // If rescheduling, check for conflicts
    if (startTime && endTime) {
      const startDate = new Date(startTime);
      const endDate = new Date(endTime);

      const now = new Date();

      const minNoticeMinutes = existing.meetingType?.minNoticeMinutes ?? 0;
      if (minNoticeMinutes > 0) {
        const cutoff = new Date(now.getTime() + minNoticeMinutes * 60 * 1000);
        if (startDate < cutoff) {
          return NextResponse.json(
            { error: 'The new time slot is no longer available' },
            { status: 409 }
          );
        }
      }

      const maxWindowDays = existing.meetingType?.maxBookingWindowDays;
      if (maxWindowDays !== null && maxWindowDays !== undefined) {
        const maxWindowEnd = new Date(now.getTime() + maxWindowDays * 24 * 60 * 60 * 1000);
        if (startDate > maxWindowEnd) {
          return NextResponse.json(
            { error: 'The new time slot is no longer available' },
            { status: 409 }
          );
        }
      }

      const maxBookingsPerDay = existing.meetingType?.maxBookingsPerDay;
      const maxBookingsPerWeek = existing.meetingType?.maxBookingsPerWeek;
      if (existing.meetingType?.id && (maxBookingsPerDay || maxBookingsPerWeek)) {
        const [{ start: dayStart, end: dayEnd }, { start: weekStart, end: weekEnd }] = [
          getUtcDayRange(startDate),
          getUtcWeekRange(startDate),
        ];

        const [dayCount, weekCount] = await Promise.all([
          maxBookingsPerDay
          ? db.booking.count({
              where: {
                meetingTypeId: existing.meetingType.id,
                ...buildBlockingBookingStatusWhere(now),
                id: { not: params.id },
                startTime: { gte: dayStart, lte: dayEnd },
              },
            })
            : Promise.resolve(0),
          maxBookingsPerWeek
          ? db.booking.count({
              where: {
                meetingTypeId: existing.meetingType.id,
                ...buildBlockingBookingStatusWhere(now),
                id: { not: params.id },
                startTime: { gte: weekStart, lte: weekEnd },
              },
            })
            : Promise.resolve(0),
        ]);

        if (maxBookingsPerDay && dayCount >= maxBookingsPerDay) {
          return NextResponse.json(
            { error: 'The new time slot is no longer available' },
            { status: 409 }
          );
        }

        if (maxBookingsPerWeek && weekCount >= maxBookingsPerWeek) {
          return NextResponse.json(
            { error: 'The new time slot is no longer available' },
            { status: 409 }
          );
        }
      }

      const newBlockedSlot = applyBuffersToSlot(
        { startTime: startDate, endTime: endDate },
        existing.meetingType?.bufferBefore ?? 0,
        existing.meetingType?.bufferAfter ?? 0
      );

      // Validate against availability rules + exceptions
      const [defaultAvailability, fallbackAvailability] = await Promise.all([
        db.availability.findFirst({
          where: { userId: session.user.id, isDefault: true },
          include: { rules: true },
        }),
        db.availability.findFirst({
          where: { userId: session.user.id },
          include: { rules: true },
        }),
      ]);

      const availability = defaultAvailability || fallbackAvailability;
      if (!availability) {
        return NextResponse.json({ error: OUTSIDE_AVAILABILITY_ERROR }, { status: 400 });
      }

      const startOfDay = new Date(startDate);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(startDate);
      endOfDay.setHours(23, 59, 59, 999);

      if (newBlockedSlot.startTime < startOfDay || newBlockedSlot.endTime > endOfDay) {
        return NextResponse.json({ error: OUTSIDE_AVAILABILITY_ERROR }, { status: 400 });
      }

      const dayOfWeek = startDate.getDay();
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
          userId: session.user.id,
          OR: [
            { startTime: { gte: startOfDay, lte: endOfDay } },
            { endTime: { gte: startOfDay, lte: endOfDay } },
            { AND: [{ startTime: { lte: startOfDay } }, { endTime: { gte: endOfDay } }] },
          ],
        },
        select: {
          startTime: true,
          endTime: true,
        },
      });

      const hasExceptionConflict = exceptions.some((exception) => {
        return doSlotsOverlap(newBlockedSlot, {
          startTime: exception.startTime,
          endTime: exception.endTime,
        });
      });

      if (hasExceptionConflict) {
        return NextResponse.json(
          { error: 'The new time slot is no longer available' },
          { status: 409 }
        );
      }

      const { _max: maxBuffers } = await db.meetingType.aggregate({
        where: { userId: session.user.id },
        _max: { bufferBefore: true, bufferAfter: true },
      });

      const maxBufferBefore = maxBuffers.bufferBefore ?? 0;
      const maxBufferAfter = maxBuffers.bufferAfter ?? 0;

      const candidates = await db.booking.findMany({
        where: {
          userId: session.user.id,
          ...buildBlockingBookingStatusWhere(now),
          id: { not: params.id },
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

      const hasConflict = candidates.some((booking) => {
        const existingBlockedSlot = applyBuffersToSlot(
          { startTime: booking.startTime, endTime: booking.endTime },
          booking.meetingType.bufferBefore ?? 0,
          booking.meetingType.bufferAfter ?? 0
        );
        return doSlotsOverlap(newBlockedSlot, existingBlockedSlot);
      });

      if (hasConflict) {
        return NextResponse.json(
          { error: 'The new time slot conflicts with another booking' },
          { status: 409 }
        );
      }

      const appleConnection = await db.calendarConnection.findFirst({
        where: {
          userId: session.user.id,
          provider: 'apple',
        },
        select: {
          providerAccountId: true,
          accessToken: true,
        },
      });

      if (appleConnection) {
        try {
          const events = await fetchAppleCalendarEvents({
            icloudEmail: appleConnection.providerAccountId,
            appPassword: appleConnection.accessToken,
            start: startOfDay,
            end: endOfDay,
          });

          const hasAppleConflict = events.some((e) =>
            doSlotsOverlap(newBlockedSlot, {
              startTime: new Date(e.startTime),
              endTime: new Date(e.endTime),
            })
          );

          if (hasAppleConflict) {
            return NextResponse.json(
              { error: 'The new time slot is no longer available' },
              { status: 409 }
            );
          }
        } catch (error) {
          console.error(
            'Error fetching Apple Calendar events for reschedule conflict check:',
            error
          );
          return NextResponse.json(
            { error: 'Unable to validate calendar conflicts. Please try again.' },
            { status: 503 }
          );
        }
      }

      const microsoftConnections = await db.calendarConnection.findMany({
        where: {
          userId: session.user.id,
          provider: 'microsoft',
        },
        select: {
          id: true,
          userId: true,
          calendarId: true,
          calendarName: true,
          accessToken: true,
          refreshToken: true,
          expiresAt: true,
        },
      });

      if (microsoftConnections.length > 0) {
        try {
          const results = await Promise.allSettled(
            microsoftConnections.map((connection) =>
              fetchMicrosoftCalendarEvents({
                connection,
                start: startOfDay,
                end: endOfDay,
              })
            )
          );

          const hasMicrosoftConflict = results.some((result) => {
            if (result.status !== 'fulfilled') return false;
            return result.value.some((event) =>
              doSlotsOverlap(newBlockedSlot, {
                startTime: new Date(event.startTime),
                endTime: new Date(event.endTime),
              })
            );
          });

          if (hasMicrosoftConflict) {
            return NextResponse.json(
              { error: 'The new time slot is no longer available' },
              { status: 409 }
            );
          }
        } catch (error) {
          console.error(
            'Error fetching Microsoft Calendar events for reschedule conflict check:',
            error
          );
          return NextResponse.json(
            { error: 'Unable to validate calendar conflicts. Please try again.' },
            { status: 503 }
          );
        }
      }

      const icsConnections = await db.calendarConnection.findMany({
        where: {
          userId: session.user.id,
          provider: 'ics',
        },
        select: {
          accessToken: true,
        },
      });

      if (icsConnections.length > 0) {
        try {
          const results = await Promise.allSettled(
            icsConnections.map((c) =>
              fetchIcsEvents({
                source: c.accessToken,
                start: startOfDay,
                end: endOfDay,
              })
            )
          );

          const hasIcsConflict = results.some((r) => {
            if (r.status !== 'fulfilled') return false;
            return r.value.some((e) =>
              doSlotsOverlap(newBlockedSlot, {
                startTime: new Date(e.startTime),
                endTime: new Date(e.endTime),
              })
            );
          });

          if (hasIcsConflict) {
            return NextResponse.json(
              { error: 'The new time slot is no longer available' },
              { status: 409 }
            );
          }
        } catch (error) {
          console.error('Error fetching ICS events for reschedule conflict check:', error);
          return NextResponse.json(
            { error: 'Unable to validate calendar conflicts. Please try again.' },
            { status: 503 }
          );
        }
      }
    }

    const booking = await db.booking.update({
      where: {
        id: params.id,
      },
      data: {
        ...(startTime && { startTime: new Date(startTime) }),
        ...(endTime && { endTime: new Date(endTime) }),
        ...(status && { status }),
      },
      include: {
        meetingType: true,
      },
    });

    // Issue a fresh manage token so the guest can still cancel/reschedule
    // from the email after a host-side update. Only needed when the booking
    // is still active (confirmed or rescheduled) — cancelled bookings don't
    // need a manage link.
    let manageUrl: string | undefined = undefined;
    if (booking.status === 'confirmed' || booking.status === 'rescheduled') {
      try {
        const rawManageToken = generateRawToken();
        const manageTokenHash = hashBookingActionToken(rawManageToken);
        await (db as unknown as {
          bookingActionToken: {
            create: (args: {
              data: {
                bookingId: string;
                type: 'manage';
                tokenHash: string;
                expiresAt: Date;
              };
            }) => Promise<unknown>;
          };
        }).bookingActionToken.create({
          data: {
            bookingId: booking.id,
            type: 'manage',
            tokenHash: manageTokenHash,
            expiresAt: booking.startTime,
          },
        });
        manageUrl = `${getTokenBaseUrl()}/booking-manage?token=${encodeURIComponent(rawManageToken)}`;
      } catch (err) {
        console.error('Failed to mint manage token after host update:', err);
      }
    }

    if (booking.status === 'cancelled') {
      await cancelBookingReminders(booking.id);
      createCancellationNotification(booking.userId, {
        guestName: booking.guestName,
        meetingTypeName: booking.meetingType.name,
        startTime: booking.startTime,
      }).catch(() => {});

      if (booking.conferenceProvider === 'google_meet' && booking.conferenceEventId) {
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
            await cancelGoogleCalendarEvent({
              connection: googleConnection,
              eventId: booking.conferenceEventId,
            });
          } catch (error) {
            console.error('Failed to cancel Google Meet event for host-side cancellation:', error);
            upsertUserNotification({
              userId: booking.userId,
              type: 'integration',
              severity: 'warning',
              title: 'Google Meet event not cancelled',
              message:
                'A booking was cancelled, but GrabbaTime could not remove its Google Meet event. Reconnect Google Calendar and try again.',
              actionUrl: '/dashboard/integrations/google',
              fingerprint: `google-meet-booking-${booking.userId}`,
            }).catch(() => {});
          }
        }
      }
    } else if (startTime && endTime) {
      await scheduleBookingReminders({ bookingId: booking.id, startTime: booking.startTime });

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
              existingEventId: booking.conferenceEventId,
              meetingName: booking.meetingType.name,
              guestName: booking.guestName,
              guestEmail: booking.guestEmail,
              guestNotes: booking.guestNotes,
              startTime: booking.startTime,
              endTime: booking.endTime,
              timezone: booking.timezone,
              manageUrl,
            });

            Object.assign(
              booking,
              await db.booking.update({
                where: { id: booking.id },
                data: {
                  conferenceProvider: 'google_meet',
                  conferenceJoinUrl: conference.conferenceJoinUrl,
                  conferenceLocation: conference.conferenceLocation,
                  conferenceEventId: conference.eventId,
                },
                include: {
                  meetingType: true,
                },
              })
            );
          } catch (error) {
            console.error('Failed to update Google Meet event for host-side reschedule:', error);
            upsertUserNotification({
              userId: booking.userId,
              type: 'integration',
              severity: 'warning',
              title: 'Google Meet link not updated',
              message:
                'A booking was rescheduled, but GrabbaTime could not update its Google Meet link. Reconnect Google Calendar and try again.',
              actionUrl: '/dashboard/integrations/google',
              fingerprint: `google-meet-booking-${booking.userId}`,
            }).catch(() => {});
          }
        }
      }
    }

    if (oldStatus !== 'cancelled' && booking.status === 'cancelled') {
      const guestEmailPayload = guestCancelledEmail({
        meetingName: booking.meetingType.name,
        guestName: booking.guestName,
        startTime: booking.startTime,
        endTime: booking.endTime,
        timeZone: booking.timezone,
        conferenceLocation: booking.conferenceLocation,
        conferenceJoinUrl: booking.conferenceJoinUrl,
      });

      await sendEmail({
        to: booking.guestEmail,
        subject: guestEmailPayload.subject,
        html: guestEmailPayload.html,
      });

      const host = await db.user.findUnique({
        where: { id: booking.userId },
        select: { email: true, notifyCancellations: true },
      });

      if (host?.email && host.notifyCancellations) {
        const hostEmailPayload = hostCancelledEmail({
          meetingName: booking.meetingType.name,
          guestName: booking.guestName,
          guestEmail: booking.guestEmail,
          startTime: booking.startTime,
          endTime: booking.endTime,
          timeZone: booking.timezone,
          conferenceLocation: booking.conferenceLocation,
          conferenceJoinUrl: booking.conferenceJoinUrl,
        });

        await sendEmail({
          to: host.email,
          subject: hostEmailPayload.subject,
          html: hostEmailPayload.html,
        });
      }

      sendWebhookEvent(booking.userId, {
        event: 'booking.cancelled',
        timestamp: new Date().toISOString(),
        data: {
          booking: serializeBookingForWebhook(booking),
          source: 'host',
        },
      }).catch((error) => console.error('Failed to dispatch booking.cancelled webhook:', error));

      evaluateWorkflows('booking.cancelled', {
        id: booking.id,
        userId: booking.userId,
        guestName: booking.guestName,
        guestEmail: booking.guestEmail,
        guestPhone: booking.guestPhone,
        guestNotes: booking.guestNotes,
        createdAt: booking.createdAt,
        startTime: booking.startTime,
        endTime: booking.endTime,
        timezone: booking.timezone,
        meetingType: {
          id: booking.meetingType.id,
          name: booking.meetingType.name,
          duration: booking.meetingType.duration,
        },
      }).catch((error) => console.error('Failed to evaluate booking.cancelled workflows:', error));
    }

    if (
      startTime &&
      endTime &&
      (booking.startTime.getTime() !== oldStartTime.getTime() ||
        booking.endTime.getTime() !== oldEndTime.getTime())
    ) {
      const host = await db.user.findUnique({
        where: { id: booking.userId },
        select: { email: true, notifyBookings: true },
      });

      const guestEmailPayload = guestRescheduledEmail({
        meetingName: booking.meetingType.name,
        guestName: booking.guestName,
        oldStartTime,
        oldEndTime,
        newStartTime: booking.startTime,
        newEndTime: booking.endTime,
        timeZone: booking.timezone,
        conferenceLocation: booking.conferenceLocation,
        conferenceJoinUrl: booking.conferenceJoinUrl,
      });

      const ics = buildIcsInvite({
        uid: `${booking.id}@grabbatime.com`,
        title: booking.meetingType.name,
        description:
          buildBookingDescription({
            manageUrl,
            conferenceJoinUrl: booking.conferenceJoinUrl,
          }) || undefined,
        startTime: booking.startTime,
        endTime: booking.endTime,
        attendeeName: booking.guestName,
        attendeeEmail: booking.guestEmail,
        location: booking.conferenceLocation || undefined,
        url: booking.conferenceJoinUrl || manageUrl,
      });

      await sendEmail({
        to: booking.guestEmail,
        subject: guestEmailPayload.subject,
        html: guestEmailPayload.html,
        attachments: [
          {
            filename: 'booking.ics',
            content: toBase64(ics),
          },
        ],
      });

      if (host?.email && host.notifyBookings) {
        const hostEmailPayload = hostRescheduledEmail({
          meetingName: booking.meetingType.name,
          guestName: booking.guestName,
          guestEmail: booking.guestEmail,
          oldStartTime,
          oldEndTime,
          newStartTime: booking.startTime,
          newEndTime: booking.endTime,
          timeZone: booking.timezone,
          conferenceLocation: booking.conferenceLocation,
          conferenceJoinUrl: booking.conferenceJoinUrl,
        });

        await sendEmail({
          to: host.email,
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

      sendWebhookEvent(booking.userId, {
        event: 'booking.rescheduled',
        timestamp: new Date().toISOString(),
        data: {
          booking: serializeBookingForWebhook(booking),
          previousBooking: {
            startTime: oldStartTime.toISOString(),
            endTime: oldEndTime.toISOString(),
          },
          source: 'host',
        },
      }).catch((error) => console.error('Failed to dispatch booking.rescheduled webhook:', error));

      evaluateWorkflows('booking.rescheduled', {
        id: booking.id,
        userId: booking.userId,
        guestName: booking.guestName,
        guestEmail: booking.guestEmail,
        guestPhone: booking.guestPhone,
        guestNotes: booking.guestNotes,
        createdAt: booking.createdAt,
        startTime: booking.startTime,
        endTime: booking.endTime,
        timezone: booking.timezone,
        meetingType: {
          id: booking.meetingType.id,
          name: booking.meetingType.name,
          duration: booking.meetingType.duration,
        },
      }).catch((error) => console.error('Failed to evaluate booking.rescheduled workflows:', error));
    }

    return NextResponse.json(booking);
  } catch (error) {
    console.error('Error updating booking:', error);
    return NextResponse.json({ error: 'Failed to update booking' }, { status: 500 });
  }
}

// DELETE /api/bookings/[id] - Cancel a booking
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if booking exists and belongs to user
    const existing = await db.booking.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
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

    if (!existing) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    // Update status to cancelled instead of deleting
    await db.booking.update({
      where: {
        id: params.id,
      },
      data: {
        status: 'cancelled',
      },
    });

    await cancelBookingReminders(params.id);

    if (existing.conferenceProvider === 'google_meet' && existing.conferenceEventId) {
      const googleConnection = await db.calendarConnection.findFirst({
        where: {
          userId: existing.userId,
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
            eventId: existing.conferenceEventId,
          });
        } catch (error) {
          console.error('Failed to cancel Google Meet event for host cancellation:', error);
          upsertUserNotification({
            userId: existing.userId,
            type: 'integration',
            severity: 'warning',
            title: 'Google Meet event not cancelled',
            message:
              'A booking was cancelled, but GrabbaTime could not remove its Google Meet event. Reconnect Google Calendar and try again.',
            actionUrl: '/dashboard/integrations/google',
            fingerprint: `google-meet-booking-${existing.userId}`,
          }).catch(() => {});
        }
      }
    }

    createCancellationNotification(existing.userId, {
      guestName: existing.guestName,
      meetingTypeName: existing.meetingType.name,
      startTime: existing.startTime,
    }).catch(() => {});

    const guestEmailPayload = guestCancelledEmail({
      meetingName: existing.meetingType.name,
      guestName: existing.guestName,
      startTime: existing.startTime,
      endTime: existing.endTime,
      timeZone: existing.timezone,
      conferenceLocation: existing.conferenceLocation,
      conferenceJoinUrl: existing.conferenceJoinUrl,
    });

    await sendEmail({
      to: existing.guestEmail,
      subject: guestEmailPayload.subject,
      html: guestEmailPayload.html,
    });

    if (existing.user?.email && existing.user.notifyCancellations) {
      const hostEmailPayload = hostCancelledEmail({
        meetingName: existing.meetingType.name,
        guestName: existing.guestName,
        guestEmail: existing.guestEmail,
        startTime: existing.startTime,
        endTime: existing.endTime,
        timeZone: existing.timezone,
        conferenceLocation: existing.conferenceLocation,
        conferenceJoinUrl: existing.conferenceJoinUrl,
      });

      await sendEmail({
        to: existing.user.email,
        subject: hostEmailPayload.subject,
        html: hostEmailPayload.html,
      });
    }

    sendWebhookEvent(existing.userId, {
      event: 'booking.cancelled',
      timestamp: new Date().toISOString(),
      data: {
        booking: serializeBookingForWebhook({
          ...existing,
          status: 'cancelled',
        }),
        source: 'host',
      },
    }).catch((error) => console.error('Failed to dispatch booking.cancelled webhook:', error));

    evaluateWorkflows('booking.cancelled', {
      id: existing.id,
      userId: existing.userId,
      guestName: existing.guestName,
      guestEmail: existing.guestEmail,
      guestPhone: existing.guestPhone,
      guestNotes: existing.guestNotes,
      createdAt: existing.createdAt,
      startTime: existing.startTime,
      endTime: existing.endTime,
      timezone: existing.timezone,
      meetingType: {
        id: existing.meetingType.id,
        name: existing.meetingType.name,
        duration: existing.meetingType.duration,
      },
    }).catch((error) => console.error('Failed to evaluate booking.cancelled workflows:', error));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error cancelling booking:', error);
    return NextResponse.json({ error: 'Failed to cancel booking' }, { status: 500 });
  }
}
