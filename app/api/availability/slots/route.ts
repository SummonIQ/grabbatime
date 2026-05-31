import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { applyBuffersToSlot, doSlotsOverlap } from '@/lib/booking-utils';
import { getUtcDayRange, getUtcWeekRange } from '@/lib/booking-limits';
import { buildRateLimitKey, getClientIp, rateLimit, rateLimitHeaders } from '@/lib/rate-limit';
import { fetchAppleCalendarEvents } from '@/lib/apple-caldav';
import { fetchIcsEvents } from '@/lib/ics-import';
import { fetchMicrosoftCalendarEvents } from '@/lib/microsoft-calendar';
import { buildBlockingBookingStatusWhere } from '@/lib/booking-holds';

const APPLE_RETRY_COOLDOWN_MS = 5 * 60 * 1000;

const globalForAppleAvailability = globalThis as typeof globalThis & {
  appleAvailabilityFailureCache?: Map<string, number>;
};

const appleAvailabilityFailureCache =
  globalForAppleAvailability.appleAvailabilityFailureCache ?? new Map<string, number>();

if (process.env.NODE_ENV !== 'production') {
  globalForAppleAvailability.appleAvailabilityFailureCache = appleAvailabilityFailureCache;
}

function shouldCooldownAppleAvailabilityError(error: unknown) {
  if (!(error instanceof Error)) return false;

  return [
    'Unable to discover iCloud principal URL',
    'Unable to discover iCloud calendar home',
    'Unable to locate an iCloud calendar',
  ].includes(error.message);
}

// GET /api/availability/slots?meetingTypeId=X&date=YYYY-MM-DD
// Public endpoint to get available time slots for a meeting type on a specific date
export async function GET(req: NextRequest) {
  try {
    const slotsLimit = await rateLimit({
      key: buildRateLimitKey(['api', 'availability', 'slots', getClientIp(req)]),
      limit: 120,
      windowMs: 60_000,
    });

    if (!slotsLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests' },
        { status: 429, headers: rateLimitHeaders(slotsLimit) }
      );
    }

    const { searchParams } = new URL(req.url);
    const meetingTypeId = searchParams.get('meetingTypeId');
    const dateStr = searchParams.get('date');

    if (!meetingTypeId || !dateStr) {
      return NextResponse.json({ error: 'meetingTypeId and date are required' }, { status: 400 });
    }

    // Get meeting type with user's availability
    const meetingType = await db.meetingType.findUnique({
      where: { id: meetingTypeId, isActive: true },
      include: {
        user: {
          include: {
            availability: {
              include: {
                rules: true,
              },
            },
          },
        },
      },
    });

    if (!meetingType) {
      return NextResponse.json({ error: 'Meeting type not found' }, { status: 404 });
    }

    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    const now = new Date();
    const dayOfWeek = date.getDay();

    // Get availability rules for this day (use default availability)
    const availabilityList = meetingType.user.availability;
    const availability = availabilityList.find((a) => a.isDefault) || availabilityList[0];
    if (!availability) {
      return NextResponse.json({ slots: [] });
    }

    const dayRules = availability.rules.filter(
      (rule: { dayOfWeek: number }) => rule.dayOfWeek === dayOfWeek
    );

    if (dayRules.length === 0) {
      return NextResponse.json({ slots: [] });
    }

    // Get existing bookings for this date
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    if (
      meetingType.maxBookingWindowDays !== null &&
      meetingType.maxBookingWindowDays !== undefined
    ) {
      const maxWindowEnd = new Date(
        now.getTime() + meetingType.maxBookingWindowDays * 24 * 60 * 60 * 1000
      );
      if (startOfDay > maxWindowEnd) {
        return NextResponse.json({ slots: [], timezone: availability.timezone });
      }
    }

    const { start: weekStart, end: weekEnd } = getUtcWeekRange(date);
    const { start: dayStartUtc, end: dayEndUtc } = getUtcDayRange(date);

    const [
      existingBookings,
      exceptions,
      dayCount,
      weekCount,
      appleConnection,
      microsoftConnections,
      icsConnections,
    ] =
      await Promise.all([
        db.booking.findMany({
          where: {
            meetingType: { userId: meetingType.userId },
            startTime: { gte: startOfDay, lte: endOfDay },
            ...buildBlockingBookingStatusWhere(now),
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
        }),
        db.availabilityException.findMany({
          where: {
            userId: meetingType.userId,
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
        }),
        meetingType.maxBookingsPerDay
          ? db.booking.count({
              where: {
                meetingTypeId: meetingType.id,
                ...buildBlockingBookingStatusWhere(now),
                startTime: { gte: dayStartUtc, lte: dayEndUtc },
              },
            })
          : Promise.resolve(0),
        meetingType.maxBookingsPerWeek
          ? db.booking.count({
              where: {
                meetingTypeId: meetingType.id,
                ...buildBlockingBookingStatusWhere(now),
                startTime: { gte: weekStart, lte: weekEnd },
              },
            })
          : Promise.resolve(0),
        db.calendarConnection.findFirst({
          where: {
            userId: meetingType.userId,
            provider: 'apple',
          },
          select: {
            id: true,
            providerAccountId: true,
            accessToken: true,
          },
        }),
        db.calendarConnection.findMany({
          where: {
            userId: meetingType.userId,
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
        }),
        db.calendarConnection.findMany({
          where: {
            userId: meetingType.userId,
            provider: 'ics',
          },
          select: {
            accessToken: true,
          },
        }),
      ]);

    let appleBusySlots: Array<{ startTime: Date; endTime: Date }> = [];
    const appleFailureUntil = appleConnection
      ? appleAvailabilityFailureCache.get(appleConnection.id) ?? 0
      : 0;

    if (appleConnection && appleFailureUntil <= Date.now()) {
      try {
        const events = await fetchAppleCalendarEvents({
          icloudEmail: appleConnection.providerAccountId,
          appPassword: appleConnection.accessToken,
          start: startOfDay,
          end: endOfDay,
        });
        appleAvailabilityFailureCache.delete(appleConnection.id);
        appleBusySlots = events.map((e) => ({
          startTime: new Date(e.startTime),
          endTime: new Date(e.endTime),
        }));
      } catch (error) {
        if (shouldCooldownAppleAvailabilityError(error)) {
          appleAvailabilityFailureCache.set(
            appleConnection.id,
            Date.now() + APPLE_RETRY_COOLDOWN_MS
          );
        } else {
          console.error('Error fetching Apple Calendar events for slot generation:', error);
        }
      }
    }

    const microsoftBusySlots: Array<{ startTime: Date; endTime: Date }> = [];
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

        for (const result of results) {
          if (result.status !== 'fulfilled') continue;
          for (const event of result.value) {
            microsoftBusySlots.push({
              startTime: new Date(event.startTime),
              endTime: new Date(event.endTime),
            });
          }
        }
      } catch (error) {
        console.error('Error fetching Microsoft Calendar events for slot generation:', error);
      }
    }

    let icsBusySlots: Array<{ startTime: Date; endTime: Date }> = [];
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

        const all: Array<{ startTime: Date; endTime: Date }> = [];
        for (const r of results) {
          if (r.status !== 'fulfilled') continue;
          for (const e of r.value) {
            all.push({ startTime: new Date(e.startTime), endTime: new Date(e.endTime) });
          }
        }
        icsBusySlots = all;
      } catch (error) {
        console.error('Error fetching ICS events for slot generation:', error);
      }
    }

    if (meetingType.maxBookingsPerDay && dayCount >= meetingType.maxBookingsPerDay) {
      return NextResponse.json({ slots: [], timezone: availability.timezone });
    }

    if (meetingType.maxBookingsPerWeek && weekCount >= meetingType.maxBookingsPerWeek) {
      return NextResponse.json({ slots: [], timezone: availability.timezone });
    }

    // Generate available slots
    const slots: string[] = [];
    const durationParam = searchParams.get('duration');
    const requestedDuration = durationParam ? Number(durationParam) : null;
    const duration =
      requestedDuration && Number.isFinite(requestedDuration) && requestedDuration > 0
        ? requestedDuration
        : meetingType.duration;
    const bufferBefore = meetingType.bufferBefore || 0;
    const bufferAfter = meetingType.bufferAfter || 0;
    const minNoticeMinutes = meetingType.minNoticeMinutes ?? 0;
    const minNoticeCutoff = new Date(
      now.getTime() + Math.max(minNoticeMinutes, 0) * 60 * 1000
    );

    const maxWindowEnd =
      meetingType.maxBookingWindowDays !== null && meetingType.maxBookingWindowDays !== undefined
        ? new Date(now.getTime() + meetingType.maxBookingWindowDays * 24 * 60 * 60 * 1000)
        : null;

    for (const rule of dayRules) {
      const [startHour, startMin] = rule.startTime.split(':').map(Number);
      const [endHour, endMin] = rule.endTime.split(':').map(Number);

      let currentMinutes = startHour * 60 + startMin;
      const endMinutes = endHour * 60 + endMin;

      while (currentMinutes + duration <= endMinutes) {
        const slotStart = new Date(date);
        slotStart.setHours(Math.floor(currentMinutes / 60), currentMinutes % 60, 0, 0);

        const slotEnd = new Date(slotStart);
        slotEnd.setMinutes(slotEnd.getMinutes() + duration);

        if (slotStart < minNoticeCutoff) {
          currentMinutes += 15;
          continue;
        }

        if (maxWindowEnd && slotStart > maxWindowEnd) {
          currentMinutes += 15;
          continue;
        }

        const candidateBlockedSlot = applyBuffersToSlot(
          { startTime: slotStart, endTime: slotEnd },
          bufferBefore,
          bufferAfter
        );

        // Check for conflicts with existing bookings
        const hasBookingConflict = existingBookings.some(
          (booking: {
            startTime: Date;
            endTime: Date;
            meetingType: { bufferBefore: number; bufferAfter: number };
          }) => {
            const existingBlockedSlot = applyBuffersToSlot(
              { startTime: booking.startTime, endTime: booking.endTime },
              booking.meetingType.bufferBefore || 0,
              booking.meetingType.bufferAfter || 0
            );

            return doSlotsOverlap(candidateBlockedSlot, existingBlockedSlot);
          }
        );

        // Check for conflicts with exceptions (blackout dates)
        const hasExceptionConflict = exceptions.some(
          (exception: { startTime: Date; endTime: Date }) => {
            const exceptionStart = new Date(exception.startTime);
            const exceptionEnd = new Date(exception.endTime);
            return (
              candidateBlockedSlot.startTime < exceptionEnd &&
              candidateBlockedSlot.endTime > exceptionStart
            );
          }
        );

        const hasAppleConflict = appleBusySlots.some((busy) =>
          doSlotsOverlap(candidateBlockedSlot, busy)
        );

        const hasMicrosoftConflict = microsoftBusySlots.some((busy) =>
          doSlotsOverlap(candidateBlockedSlot, busy)
        );

        const hasIcsConflict = icsBusySlots.some((busy) =>
          doSlotsOverlap(candidateBlockedSlot, busy)
        );

        if (
          !hasBookingConflict &&
          !hasExceptionConflict &&
          !hasAppleConflict &&
          !hasMicrosoftConflict &&
          !hasIcsConflict
        ) {
          const timeStr = `${Math.floor(currentMinutes / 60)
            .toString()
            .padStart(2, '0')}:${(currentMinutes % 60).toString().padStart(2, '0')}`;
          slots.push(timeStr);
        }

        currentMinutes += 15; // 15-minute increments
      }
    }

    return NextResponse.json({ slots, timezone: availability.timezone });
  } catch (error) {
    console.error('Error generating slots:', error);
    return NextResponse.json({ error: 'Failed to generate slots' }, { status: 500 });
  }
}
