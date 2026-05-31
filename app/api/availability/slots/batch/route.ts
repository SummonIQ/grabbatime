import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { applyBuffersToSlot, doSlotsOverlap } from '@/lib/booking-utils';
import { getUtcWeekRange } from '@/lib/booking-limits';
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

// POST /api/availability/slots/batch
// Returns slot counts for multiple dates in a single request
export async function POST(req: NextRequest) {
  try {
    const batchLimit = await rateLimit({
      key: buildRateLimitKey(['api', 'availability', 'slots', 'batch', getClientIp(req)]),
      limit: 30,
      windowMs: 60_000,
    });

    if (!batchLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests' },
        { status: 429, headers: rateLimitHeaders(batchLimit) }
      );
    }

    const body = await req.json();
    const { meetingTypeId, dates, duration: durationParam, durations: durationsParam, includeSlots } = body as {
      meetingTypeId: string;
      dates: string[];
      duration?: number;
      durations?: number[];
      includeSlots?: boolean;
    };

    if (!meetingTypeId || !Array.isArray(dates) || dates.length === 0) {
      return NextResponse.json(
        { error: 'meetingTypeId and dates[] are required' },
        { status: 400 }
      );
    }

    if (dates.length > 50) {
      return NextResponse.json({ error: 'Max 50 dates per batch' }, { status: 400 });
    }

    const meetingType = await db.meetingType.findUnique({
      where: { id: meetingTypeId, isActive: true },
      include: {
        user: {
          include: {
            availability: {
              include: { rules: true },
            },
          },
        },
      },
    });

    if (!meetingType) {
      return NextResponse.json({ error: 'Meeting type not found' }, { status: 404 });
    }

    const availabilityList = meetingType.user.availability;
    const availability = availabilityList.find((a) => a.isDefault) || availabilityList[0];
    if (!availability) {
      const empty = Object.fromEntries(dates.map((d) => [d, 0]));
      return NextResponse.json({ counts: empty, timezone: 'UTC' });
    }

    const now = new Date();
    const allDurations = Array.isArray(durationsParam) && durationsParam.length > 0
      ? durationsParam.filter((d) => Number.isFinite(d) && d > 0)
      : [];
    const requestedDuration = durationParam ?? meetingType.duration;
    const duration =
      Number.isFinite(requestedDuration) && requestedDuration > 0
        ? requestedDuration
        : meetingType.duration;
    if (allDurations.length === 0) allDurations.push(duration);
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

    // Compute the full date range for bulk queries
    const parsedDates = dates.map((d) => {
      const [y, m, day] = d.split('-').map(Number);
      return new Date(y, m - 1, day);
    });

    const rangeStart = new Date(Math.min(...parsedDates.map((d) => d.getTime())));
    rangeStart.setHours(0, 0, 0, 0);
    const rangeEnd = new Date(Math.max(...parsedDates.map((d) => d.getTime())));
    rangeEnd.setHours(23, 59, 59, 999);

    // Fetch shared data for the whole range in bulk
    const [allBookings, allExceptions, appleConnection, microsoftConnections, icsConnections] =
      await Promise.all([
      db.booking.findMany({
        where: {
          meetingType: { userId: meetingType.userId },
          startTime: { gte: rangeStart, lte: rangeEnd },
          ...buildBlockingBookingStatusWhere(now),
        },
        select: {
          startTime: true,
          endTime: true,
          meetingTypeId: true,
          meetingType: {
            select: { bufferBefore: true, bufferAfter: true },
          },
        },
      }),
      db.availabilityException.findMany({
        where: {
          userId: meetingType.userId,
          OR: [
            { startTime: { gte: rangeStart, lte: rangeEnd } },
            { endTime: { gte: rangeStart, lte: rangeEnd } },
            { AND: [{ startTime: { lte: rangeStart } }, { endTime: { gte: rangeEnd } }] },
          ],
        },
        select: { startTime: true, endTime: true },
      }),
      db.calendarConnection.findFirst({
        where: { userId: meetingType.userId, provider: 'apple' },
        select: { id: true, providerAccountId: true, accessToken: true },
      }),
      db.calendarConnection.findMany({
        where: { userId: meetingType.userId, provider: 'microsoft' },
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
        where: { userId: meetingType.userId, provider: 'ics' },
        select: { accessToken: true },
      }),
    ]);

    // Fetch external calendar events for the whole range once
    let appleBusySlots: Array<{ startTime: Date; endTime: Date }> = [];
    const appleFailureUntil = appleConnection
      ? appleAvailabilityFailureCache.get(appleConnection.id) ?? 0
      : 0;

    if (appleConnection && appleFailureUntil <= Date.now()) {
      try {
        const events = await fetchAppleCalendarEvents({
          icloudEmail: appleConnection.providerAccountId,
          appPassword: appleConnection.accessToken,
          start: rangeStart,
          end: rangeEnd,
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
          console.error('Error fetching Apple Calendar events for batch slots:', error);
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
              start: rangeStart,
              end: rangeEnd,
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
        console.error('Error fetching Microsoft Calendar events for batch slots:', error);
      }
    }

    const icsBusySlots: Array<{ startTime: Date; endTime: Date }> = [];
    if (icsConnections.length > 0) {
      try {
        const results = await Promise.allSettled(
          icsConnections.map((c) =>
            fetchIcsEvents({ source: c.accessToken, start: rangeStart, end: rangeEnd })
          )
        );
        for (const r of results) {
          if (r.status !== 'fulfilled') continue;
          for (const e of r.value) {
            icsBusySlots.push({ startTime: new Date(e.startTime), endTime: new Date(e.endTime) });
          }
        }
      } catch (error) {
        console.error('Error fetching ICS events for batch slots:', error);
      }
    }

    // Count per-day and per-week booking limits once
    const dayBookingCounts = new Map<string, number>();
    const weekBookingCounts = new Map<string, number>();

    if (meetingType.maxBookingsPerDay || meetingType.maxBookingsPerWeek) {
      for (const booking of allBookings) {
        if (booking.meetingTypeId !== meetingType.id) continue;
        const bDate = new Date(booking.startTime);
        const dayKey = `${bDate.getFullYear()}-${String(bDate.getMonth() + 1).padStart(2, '0')}-${String(bDate.getDate()).padStart(2, '0')}`;
        dayBookingCounts.set(dayKey, (dayBookingCounts.get(dayKey) ?? 0) + 1);

        if (meetingType.maxBookingsPerWeek) {
          const { start: ws } = getUtcWeekRange(bDate);
          const weekKey = ws.toISOString();
          weekBookingCounts.set(weekKey, (weekBookingCounts.get(weekKey) ?? 0) + 1);
        }
      }
    }

    // Generate slot counts (and optionally slot times) per date
    const counts: Record<string, number> = {};
    // slots: { "2026-03-16": { "30": ["09:00", "09:30", ...], "60": [...] } }
    const slots: Record<string, Record<string, string[]>> = {};

    for (let i = 0; i < parsedDates.length; i++) {
      const date = parsedDates[i];
      const dateStr = dates[i];
      const dayOfWeek = date.getDay();

      const startOfDayLocal = new Date(date);
      startOfDayLocal.setHours(0, 0, 0, 0);
      const endOfDayLocal = new Date(date);
      endOfDayLocal.setHours(23, 59, 59, 999);

      // Past dates = 0
      if (date < new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
        counts[dateStr] = 0;
        continue;
      }

      // Max booking window
      if (maxWindowEnd && startOfDayLocal > maxWindowEnd) {
        counts[dateStr] = 0;
        continue;
      }

      // Day rules
      const dayRules = availability.rules.filter(
        (rule: { dayOfWeek: number }) => rule.dayOfWeek === dayOfWeek
      );
      if (dayRules.length === 0) {
        counts[dateStr] = 0;
        continue;
      }

      // Per-day limit
      if (meetingType.maxBookingsPerDay) {
        const dc = dayBookingCounts.get(dateStr) ?? 0;
        if (dc >= meetingType.maxBookingsPerDay) {
          counts[dateStr] = 0;
          continue;
        }
      }

      // Per-week limit
      if (meetingType.maxBookingsPerWeek) {
        const { start: ws } = getUtcWeekRange(date);
        const wc = weekBookingCounts.get(ws.toISOString()) ?? 0;
        if (wc >= meetingType.maxBookingsPerWeek) {
          counts[dateStr] = 0;
          continue;
        }
      }

      // Filter bookings/exceptions/busy slots for this specific day
      const dayBookings = allBookings.filter((b) => {
        const bt = new Date(b.startTime);
        return bt >= startOfDayLocal && bt <= endOfDayLocal;
      });

      const dayExceptions = allExceptions.filter((e) => {
        const es = new Date(e.startTime);
        const ee = new Date(e.endTime);
        return es < endOfDayLocal && ee > startOfDayLocal;
      });

      const dayAppleBusy = appleBusySlots.filter(
        (b) => b.startTime < endOfDayLocal && b.endTime > startOfDayLocal
      );

      const dayMicrosoftBusy = microsoftBusySlots.filter(
        (b) => b.startTime < endOfDayLocal && b.endTime > startOfDayLocal
      );

      const dayIcsBusy = icsBusySlots.filter(
        (b) => b.startTime < endOfDayLocal && b.endTime > startOfDayLocal
      );

      let primarySlotCount = 0;
      const dateSlots: Record<string, string[]> = {};

      for (const dur of allDurations) {
        const durSlots: string[] = [];

        for (const rule of dayRules) {
          const [startHour, startMin] = rule.startTime.split(':').map(Number);
          const [endHour, endMin] = rule.endTime.split(':').map(Number);

          let currentMinutes = startHour * 60 + startMin;
          const endMinutes = endHour * 60 + endMin;

          while (currentMinutes + dur <= endMinutes) {
            const slotStart = new Date(date);
            slotStart.setHours(Math.floor(currentMinutes / 60), currentMinutes % 60, 0, 0);
            const slotEnd = new Date(slotStart);
            slotEnd.setMinutes(slotEnd.getMinutes() + dur);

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

            const hasConflict =
              dayBookings.some((booking) => {
                const existingBlockedSlot = applyBuffersToSlot(
                  { startTime: booking.startTime, endTime: booking.endTime },
                  booking.meetingType.bufferBefore || 0,
                  booking.meetingType.bufferAfter || 0
                );
                return doSlotsOverlap(candidateBlockedSlot, existingBlockedSlot);
              }) ||
              dayExceptions.some((exception) => {
                return (
                  candidateBlockedSlot.startTime < new Date(exception.endTime) &&
                  candidateBlockedSlot.endTime > new Date(exception.startTime)
                );
              }) ||
              dayMicrosoftBusy.some((busy) => doSlotsOverlap(candidateBlockedSlot, busy)) ||
              dayAppleBusy.some((busy) => doSlotsOverlap(candidateBlockedSlot, busy)) ||
              dayIcsBusy.some((busy) => doSlotsOverlap(candidateBlockedSlot, busy));

            if (!hasConflict) {
              const timeStr = `${Math.floor(currentMinutes / 60).toString().padStart(2, '0')}:${(currentMinutes % 60).toString().padStart(2, '0')}`;
              durSlots.push(timeStr);
            }

            currentMinutes += 15;
          }
        }

        dateSlots[String(dur)] = durSlots;
        if (dur === duration) primarySlotCount = durSlots.length;
      }

      counts[dateStr] = primarySlotCount;
      if (includeSlots) slots[dateStr] = dateSlots;
    }

    const response: Record<string, unknown> = { counts, timezone: availability.timezone };
    if (includeSlots) response.slots = slots;
    return NextResponse.json(response);
  } catch (error) {
    console.error('Error generating batch slots:', error);
    return NextResponse.json({ error: 'Failed to generate slots' }, { status: 500 });
  }
}
