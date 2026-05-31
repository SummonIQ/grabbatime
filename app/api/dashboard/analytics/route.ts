import { NextRequest, NextResponse } from 'next/server';
import { getApiUser } from '@/lib/api-auth';
import { db } from '@/lib/db';
import { getUserPlan } from '@/lib/stripe';
import { subDays, startOfMonth, format } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';

type PeriodBooking = {
  meetingTypeId: string;
  startTime: Date;
  endTime: Date;
  createdAt: Date;
  status: string;
  guestEmail: string;
};

type AnalyticsSection = 'all' | 'overview' | 'charts';

function pctDelta(c: number, p: number): number | null {
  if (p === 0) return c === 0 ? 0 : null;
  return Math.round(((c - p) / p) * 100);
}

function buildFunnelMetrics(events: Array<{ eventType: string }>, priorEvents: Array<{ eventType: string }>) {
  const countEvents = (list: Array<{ eventType: string }>, eventType: string) =>
    list.filter((event) => event.eventType === eventType).length;

  const pageViews = countEvents(events, 'page_view');
  const slotSelections = countEvents(events, 'slot_selected');
  const completedBookings = countEvents(events, 'booking_completed');

  const priorPageViews = countEvents(priorEvents, 'page_view');
  const priorSlotSelections = countEvents(priorEvents, 'slot_selected');
  const priorCompletedBookings = countEvents(priorEvents, 'booking_completed');

  const slotSelectionRate = pageViews > 0 ? Math.round((slotSelections / pageViews) * 100) : 0;
  const completionRate = slotSelections > 0 ? Math.round((completedBookings / slotSelections) * 100) : 0;

  const priorSlotSelectionRate =
    priorPageViews > 0 ? Math.round((priorSlotSelections / priorPageViews) * 100) : 0;
  const priorCompletionRate =
    priorSlotSelections > 0 ? Math.round((priorCompletedBookings / priorSlotSelections) * 100) : 0;

  return {
    pageViews,
    slotSelections,
    completedBookings,
    slotSelectionRate,
    completionRate,
    pageViewsDelta: pctDelta(pageViews, priorPageViews),
    slotSelectionsDelta: pctDelta(slotSelections, priorSlotSelections),
    completedBookingsDelta: pctDelta(completedBookings, priorCompletedBookings),
    slotSelectionRateDelta: pctDelta(slotSelectionRate, priorSlotSelectionRate),
    completionRateDelta: pctDelta(completionRate, priorCompletionRate),
  };
}

function buildInsights(params: {
  recentBookings: PeriodBooking[];
  meetingTypes: Array<{ id: string; name: string }>;
  timezone: string;
  funnel: ReturnType<typeof buildFunnelMetrics>;
}) {
  const { recentBookings, meetingTypes, timezone, funnel } = params;
  const timeFormatter = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    timeZone: timezone,
  });

  const hourCounts = new Map<number, number>();
  for (const booking of recentBookings) {
    if (booking.status === 'cancelled') continue;
    const hour = toZonedTime(booking.startTime, timezone).getHours();
    hourCounts.set(hour, (hourCounts.get(hour) ?? 0) + 1);
  }
  const peakHourEntry = [...hourCounts.entries()].sort((a, b) => b[1] - a[1])[0];
  const peakHour = peakHourEntry
    ? timeFormatter.format(new Date(Date.UTC(2024, 0, 1, peakHourEntry[0])))
    : 'No bookings yet';

  const meetingTypeCounts = new Map<string, number>();
  for (const booking of recentBookings) {
    meetingTypeCounts.set(booking.meetingTypeId, (meetingTypeCounts.get(booking.meetingTypeId) ?? 0) + 1);
  }
  const topMeetingTypeEntry = [...meetingTypeCounts.entries()].sort((a, b) => b[1] - a[1])[0];
  const topMeetingTypeName = topMeetingTypeEntry
    ? meetingTypes.find((meetingType) => meetingType.id === topMeetingTypeEntry[0])?.name ?? 'Unknown'
    : 'No bookings yet';

  const uniqueGuests = new Set(recentBookings.map((booking) => booking.guestEmail.toLowerCase())).size;
  const repeatClientCount = uniqueGuests > 0
    ? Object.values(
        recentBookings.reduce<Record<string, number>>((acc, booking) => {
          const email = booking.guestEmail.toLowerCase();
          acc[email] = (acc[email] ?? 0) + 1;
          return acc;
        }, {})
      ).filter((count) => count > 1).length
    : 0;

  return [
    {
      title: 'Peak booking window',
      value: peakHour,
      description: peakHourEntry
        ? `${peakHourEntry[1]} bookings landed in this hour over the last 30 days.`
        : 'No recent bookings to identify a peak window yet.',
    },
    {
      title: 'Strongest meeting type',
      value: topMeetingTypeName,
      description: topMeetingTypeEntry
        ? `${topMeetingTypeEntry[1]} bookings made it your top-performing format.`
        : 'Create or share a meeting type to start ranking demand.',
    },
    {
      title: 'Funnel health',
      value: `${funnel.completionRate}%`,
      description:
        funnel.slotSelections > 0
          ? `${funnel.completedBookings} of ${funnel.slotSelections} selected slots turned into completed bookings.`
          : repeatClientCount > 0
            ? `${repeatClientCount} repeat clients came back in the last 30 days.`
            : 'Waiting for slot selection data to establish a conversion baseline.',
    },
  ];
}

// GET /api/dashboard/analytics - Get analytics data for Pro+ users
// Optional query: meetingTypeId=... to scope all charts to a single type.
export async function GET(req: NextRequest) {
  try {
    const user = await getApiUser(req);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = user.id;

    const { limits } = await getUserPlan(userId);
    if (!limits.canViewAnalytics) {
      return NextResponse.json(
        { error: 'Analytics requires a Pro or Team plan' },
        { status: 403 }
      );
    }

    const meetingTypeIdParam = new URL(req.url).searchParams.get('meetingTypeId');
    const sectionParam = (new URL(req.url).searchParams.get('section') || 'all') as AnalyticsSection;
    const meetingTypeFilter =
      meetingTypeIdParam && meetingTypeIdParam !== 'all'
        ? { meetingTypeId: meetingTypeIdParam }
        : {};

    const now = new Date();
    const thirtyDaysAgo = subDays(now, 30);
    const sixtyDaysAgo = subDays(now, 60);
    const monthStart = startOfMonth(now);

    if (sectionParam === 'overview') {
      const [
        totalBookings,
        bookingsThisMonth,
        cancelledAllTime,
        upcomingBookings,
        allBookings,
        meetingTypes,
        recentBookings,
        priorBookings,
        availability,
        recentFunnelEvents,
        priorFunnelEvents,
      ] = await Promise.all([
        db.booking.count({ where: { userId, ...meetingTypeFilter } }),
        db.booking.count({
          where: { userId, ...meetingTypeFilter, createdAt: { gte: monthStart } },
        }),
        db.booking.count({
          where: { userId, ...meetingTypeFilter, status: 'cancelled' },
        }),
        db.booking.count({
          where: {
            userId,
            ...meetingTypeFilter,
            status: 'confirmed',
            startTime: { gte: now },
          },
        }),
        db.booking.findMany({
          where: { userId, ...meetingTypeFilter },
          select: { startTime: true, createdAt: true },
        }),
        db.meetingType.findMany({
          where: { userId, archivedAt: null },
          select: {
            id: true,
            name: true,
            color: true,
            paymentAmount: true,
            paymentCurrency: true,
          },
        }),
        db.booking.findMany({
          where: { userId, ...meetingTypeFilter, createdAt: { gte: thirtyDaysAgo } },
          select: {
            meetingTypeId: true,
            startTime: true,
            endTime: true,
            createdAt: true,
            status: true,
            guestEmail: true,
            paymentStatus: true,
          },
        }),
        db.booking.findMany({
          where: { userId, ...meetingTypeFilter, createdAt: { gte: sixtyDaysAgo, lt: thirtyDaysAgo } },
          select: {
            meetingTypeId: true,
            startTime: true,
            endTime: true,
            createdAt: true,
            status: true,
            guestEmail: true,
          },
        }),
        db.availability.findFirst({
          where: { userId },
          select: { timezone: true },
        }),
        db.bookingFunnelEvent.findMany({
          where: {
            userId,
            ...meetingTypeFilter,
            createdAt: { gte: thirtyDaysAgo },
          },
          select: { eventType: true },
        }),
        db.bookingFunnelEvent.findMany({
          where: {
            userId,
            ...meetingTypeFilter,
            createdAt: { gte: sixtyDaysAgo, lt: thirtyDaysAgo },
          },
          select: { eventType: true },
        }),
      ]);

      const cancellationRate =
        totalBookings > 0
          ? Math.round((cancelledAllTime / totalBookings) * 100 * 10) / 10
          : 0;

      let avgLeadTimeDays = 0;
      if (allBookings.length > 0) {
        const totalLeadMs = allBookings.reduce(
          (sum, b) => sum + (b.startTime.getTime() - b.createdAt.getTime()),
          0
        );
        avgLeadTimeDays =
          Math.round((totalLeadMs / allBookings.length / (1000 * 60 * 60 * 24)) * 10) / 10;
      }

      function periodStats(list: PeriodBooking[]) {
        const total = list.length;
        const cancelled = list.filter((b) => b.status === 'cancelled').length;
        const confirmed = list.filter((b) => b.status === 'confirmed').length;
        const rescheduled = list.filter((b) => b.status === 'rescheduled').length;
        const noShow = list.filter((b) => b.status === 'no_show').length;
        const cancelRate = total > 0 ? (cancelled / total) * 100 : 0;
        const totalLeadMs = list.reduce(
          (sum, b) => sum + (b.startTime.getTime() - b.createdAt.getTime()),
          0
        );
        const avgLead = total > 0 ? totalLeadMs / total / (1000 * 60 * 60 * 24) : 0;
        const totalMinutes = list.reduce((sum, b) => {
          if (b.status === 'cancelled' || b.status === 'no_show') return sum;
          return sum + Math.max(0, (b.endTime.getTime() - b.startTime.getTime()) / 60000);
        }, 0);
        const uniqueClients = new Set(list.map((b) => b.guestEmail.toLowerCase())).size;
        return {
          total,
          confirmed,
          rescheduled,
          noShow,
          cancelRate,
          avgLead,
          totalMinutes,
          uniqueClients,
        };
      }

      const cur = periodStats(recentBookings);
      const prev = periodStats(priorBookings);
      const userTimezone = availability?.timezone || 'UTC';

      const mtAmountById = new Map(
        meetingTypes.map((m) => [m.id, m.paymentAmount || 0])
      );
      const currency =
        meetingTypes.find((m) => m.paymentAmount)?.paymentCurrency || 'usd';
      const revenueCents = recentBookings
        .filter((b) => b.paymentStatus === 'paid')
        .reduce((sum, b) => sum + (mtAmountById.get(b.meetingTypeId) || 0), 0);

      const emailCounts: Record<string, number> = {};
      for (const b of recentBookings) {
        const e = b.guestEmail.toLowerCase();
        emailCounts[e] = (emailCounts[e] || 0) + 1;
      }
      const uniqueEmailCount = Object.keys(emailCounts).length;
      const repeatClients = Object.values(emailCounts).filter((c) => c > 1).length;
      const repeatClientRate =
        uniqueEmailCount > 0 ? Math.round((repeatClients / uniqueEmailCount) * 100) : 0;
      const funnel = buildFunnelMetrics(recentFunnelEvents, priorFunnelEvents);
      const insights = buildInsights({
        recentBookings,
        meetingTypes: meetingTypes.map((meetingType) => ({ id: meetingType.id, name: meetingType.name })),
        timezone: userTimezone,
        funnel,
      });

      return NextResponse.json({
        meetingTypeId: meetingTypeIdParam || 'all',
        meetingTypes: meetingTypes.map((m) => ({ id: m.id, name: m.name, color: m.color })),
        totalBookings,
        bookingsThisMonth,
        cancellationRate,
        avgLeadTimeDays,
        period: {
          bookings: cur.total,
          bookingsDelta: pctDelta(cur.total, prev.total),
          cancellationRate: Math.round(cur.cancelRate * 10) / 10,
          cancellationRateDelta: pctDelta(cur.cancelRate, prev.cancelRate),
          avgLeadTimeDays: Math.round(cur.avgLead * 10) / 10,
          avgLeadTimeDelta: pctDelta(cur.avgLead, prev.avgLead),
          uniqueClients: cur.uniqueClients,
          uniqueClientsDelta: pctDelta(cur.uniqueClients, prev.uniqueClients),
          totalMinutes: Math.round(cur.totalMinutes),
          totalMinutesDelta: pctDelta(cur.totalMinutes, prev.totalMinutes),
        },
        upcomingBookings,
        repeatClientRate,
        revenue: { amountCents: revenueCents, currency },
        funnel,
        insights,
      });
    }

    if (sectionParam === 'charts') {
      const [meetingTypes, recentBookings, availability] = await Promise.all([
        db.meetingType.findMany({
          where: { userId, archivedAt: null },
          select: {
            id: true,
            name: true,
            color: true,
          },
        }),
        db.booking.findMany({
          where: { userId, ...meetingTypeFilter, createdAt: { gte: thirtyDaysAgo } },
          select: {
            meetingTypeId: true,
            startTime: true,
            endTime: true,
            createdAt: true,
            status: true,
            guestEmail: true,
          },
        }),
        db.availability.findFirst({
          where: { userId },
          select: { timezone: true },
        }),
      ]);

      const userTimezone = availability?.timezone || 'UTC';
      const zoned = (d: Date) => toZonedTime(d, userTimezone);

      const dayMap: Record<string, number> = {};
      for (let i = 29; i >= 0; i--) {
        const date = format(subDays(now, i), 'yyyy-MM-dd');
        dayMap[date] = 0;
      }
      for (const b of recentBookings) {
        const date = format(b.createdAt, 'yyyy-MM-dd');
        if (dayMap[date] !== undefined) {
          dayMap[date]++;
        }
      }
      const bookingsByDay = Object.entries(dayMap).map(([date, count]) => ({ date, count }));

      const hourMap: Record<number, number> = {};
      for (let h = 0; h < 24; h++) hourMap[h] = 0;
      for (const b of recentBookings) {
        if (b.status === 'cancelled') continue;
        hourMap[zoned(b.startTime).getHours()]++;
      }
      const bookingsByHour = Object.entries(hourMap).map(([hour, count]) => ({
        hour: Number(hour),
        count,
      }));

      const dayOfWeekNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const dowMap: Record<number, number> = {};
      for (let d = 0; d < 7; d++) dowMap[d] = 0;
      for (const b of recentBookings) {
        if (b.status === 'cancelled') continue;
        dowMap[zoned(b.startTime).getDay()]++;
      }
      const bookingsByDayOfWeek = [1, 2, 3, 4, 5, 6, 0].map((d) => ({
        day: dayOfWeekNames[d],
        count: dowMap[d],
      }));

      const heatmapMap: Record<string, number> = {};
      for (const b of recentBookings) {
        if (b.status === 'cancelled') continue;
        const z = zoned(b.startTime);
        const key = `${z.getDay()}-${z.getHours()}`;
        heatmapMap[key] = (heatmapMap[key] || 0) + 1;
      }
      const heatmap: { day: number; dayLabel: string; hour: number; count: number }[] = [];
      for (const d of [1, 2, 3, 4, 5, 6, 0]) {
        for (let h = 0; h < 24; h++) {
          heatmap.push({
            day: d,
            dayLabel: dayOfWeekNames[d],
            hour: h,
            count: heatmapMap[`${d}-${h}`] || 0,
          });
        }
      }

      const mtMap: Record<string, number> = {};
      for (const b of recentBookings) {
        mtMap[b.meetingTypeId] = (mtMap[b.meetingTypeId] || 0) + 1;
      }
      const defaultColors = ['#06b6d4', '#8b5cf6', '#f59e0b', '#10b981', '#ef4444', '#3b82f6'];
      const bookingsByMeetingType = Object.entries(mtMap)
        .map(([mtId, count], i) => {
          const mt = meetingTypes.find((m) => m.id === mtId);
          return {
            name: mt?.name || 'Unknown',
            count,
            color: mt?.color || defaultColors[i % defaultColors.length],
          };
        })
        .sort((a, b) => b.count - a.count);

      const confirmed = recentBookings.filter((b) => b.status === 'confirmed').length;
      const rescheduled = recentBookings.filter((b) => b.status === 'rescheduled').length;
      const cancelled = recentBookings.filter((b) => b.status === 'cancelled').length;
      const noShow = recentBookings.filter((b) => b.status === 'no_show').length;
      const statusBreakdown = [
        { name: 'Confirmed', value: confirmed, color: '#10b981' },
        { name: 'Rescheduled', value: rescheduled, color: '#f59e0b' },
        { name: 'Cancelled', value: cancelled, color: '#ef4444' },
        { name: 'No-Show', value: noShow, color: '#64748b' },
      ].filter((s) => s.value > 0);

      const bucketDefs = [
        { label: 'Same day', min: 0, max: 1 },
        { label: '1 day', min: 1, max: 2 },
        { label: '2–3 days', min: 2, max: 4 },
        { label: '4–7 days', min: 4, max: 8 },
        { label: '1–2 weeks', min: 8, max: 15 },
        { label: '15+ days', min: 15, max: Infinity },
      ];
      const leadTimeBuckets = bucketDefs.map((b) => ({ label: b.label, count: 0 }));
      for (const b of recentBookings) {
        const days = (b.startTime.getTime() - b.createdAt.getTime()) / (1000 * 60 * 60 * 24);
        const idx = bucketDefs.findIndex((bk) => days >= bk.min && days < bk.max);
        if (idx >= 0) leadTimeBuckets[idx].count++;
      }

      return NextResponse.json({
        timezone: userTimezone,
        bookingsByDay,
        bookingsByHour,
        bookingsByDayOfWeek,
        bookingsByMeetingType,
        statusBreakdown,
        leadTimeBuckets,
        heatmap,
      });
    }

    const [
      totalBookings,
      bookingsThisMonth,
      cancelledAllTime,
      upcomingBookings,
      allBookings,
      meetingTypes,
      recentBookings,
      priorBookings,
      availability,
      recentFunnelEvents,
      priorFunnelEvents,
    ] = await Promise.all([
      db.booking.count({ where: { userId, ...meetingTypeFilter } }),
      db.booking.count({
        where: { userId, ...meetingTypeFilter, createdAt: { gte: monthStart } },
      }),
      db.booking.count({
        where: { userId, ...meetingTypeFilter, status: 'cancelled' },
      }),
      db.booking.count({
        where: {
          userId,
          ...meetingTypeFilter,
          status: 'confirmed',
          startTime: { gte: now },
        },
      }),
      db.booking.findMany({
        where: { userId, ...meetingTypeFilter },
        select: { startTime: true, createdAt: true },
      }),
      // Keep the full list of meeting types for the selector and color mapping,
      // regardless of the active filter.
      db.meetingType.findMany({
        where: { userId, archivedAt: null },
        select: {
          id: true,
          name: true,
          color: true,
          paymentAmount: true,
          paymentCurrency: true,
        },
      }),
      db.booking.findMany({
        where: { userId, ...meetingTypeFilter, createdAt: { gte: thirtyDaysAgo } },
        select: {
          meetingTypeId: true,
          startTime: true,
          endTime: true,
          createdAt: true,
          status: true,
          guestEmail: true,
          paymentStatus: true,
        },
      }),
      db.booking.findMany({
        where: { userId, ...meetingTypeFilter, createdAt: { gte: sixtyDaysAgo, lt: thirtyDaysAgo } },
        select: {
          meetingTypeId: true,
          startTime: true,
          endTime: true,
          createdAt: true,
          status: true,
          guestEmail: true,
        },
      }),
      db.availability.findFirst({
        where: { userId },
        select: { timezone: true },
      }),
      db.bookingFunnelEvent.findMany({
        where: {
          userId,
          ...meetingTypeFilter,
          createdAt: { gte: thirtyDaysAgo },
        },
        select: { eventType: true },
      }),
      db.bookingFunnelEvent.findMany({
        where: {
          userId,
          ...meetingTypeFilter,
          createdAt: { gte: sixtyDaysAgo, lt: thirtyDaysAgo },
        },
        select: { eventType: true },
      }),
    ]);

    const userTimezone = availability?.timezone || 'UTC';

    // All-time cancellation rate
    const cancellationRate =
      totalBookings > 0
        ? Math.round((cancelledAllTime / totalBookings) * 100 * 10) / 10
        : 0;

    // All-time avg lead time
    let avgLeadTimeDays = 0;
    if (allBookings.length > 0) {
      const totalLeadMs = allBookings.reduce(
        (sum, b) => sum + (b.startTime.getTime() - b.createdAt.getTime()),
        0
      );
      avgLeadTimeDays =
        Math.round((totalLeadMs / allBookings.length / (1000 * 60 * 60 * 24)) * 10) / 10;
    }

    function periodStats(list: PeriodBooking[]) {
      const total = list.length;
      const cancelled = list.filter((b) => b.status === 'cancelled').length;
      const confirmed = list.filter((b) => b.status === 'confirmed').length;
      const rescheduled = list.filter((b) => b.status === 'rescheduled').length;
      const noShow = list.filter((b) => b.status === 'no_show').length;
      const cancelRate = total > 0 ? (cancelled / total) * 100 : 0;
      const totalLeadMs = list.reduce(
        (sum, b) => sum + (b.startTime.getTime() - b.createdAt.getTime()),
        0
      );
      const avgLead = total > 0 ? totalLeadMs / total / (1000 * 60 * 60 * 24) : 0;
      const totalMinutes = list.reduce((sum, b) => {
        if (b.status === 'cancelled' || b.status === 'no_show') return sum;
        return sum + Math.max(0, (b.endTime.getTime() - b.startTime.getTime()) / 60000);
      }, 0);
      const uniqueClients = new Set(list.map((b) => b.guestEmail.toLowerCase())).size;
      return {
        total,
        cancelled,
        confirmed,
        rescheduled,
        noShow,
        cancelRate,
        avgLead,
        totalMinutes,
        uniqueClients,
      };
    }

    const cur = periodStats(recentBookings);
    const prev = periodStats(priorBookings);

    // Revenue (last 30 days) — from paid bookings × meetingType.paymentAmount
    const mtAmountById = new Map(
      meetingTypes.map((m) => [m.id, m.paymentAmount || 0])
    );
    const currency =
      meetingTypes.find((m) => m.paymentAmount)?.paymentCurrency || 'usd';
    const revenueCents = recentBookings
      .filter((b) => b.paymentStatus === 'paid')
      .reduce((sum, b) => sum + (mtAmountById.get(b.meetingTypeId) || 0), 0);

    // Repeat client rate (last 30 days)
    const emailCounts: Record<string, number> = {};
    for (const b of recentBookings) {
      const e = b.guestEmail.toLowerCase();
      emailCounts[e] = (emailCounts[e] || 0) + 1;
    }
    const uniqueEmailCount = Object.keys(emailCounts).length;
    const repeatClients = Object.values(emailCounts).filter((c) => c > 1).length;
    const repeatClientRate =
      uniqueEmailCount > 0 ? Math.round((repeatClients / uniqueEmailCount) * 100) : 0;

    // Bookings by day (last 30 days, created date)
    const dayMap: Record<string, number> = {};
    for (let i = 29; i >= 0; i--) {
      const date = format(subDays(now, i), 'yyyy-MM-dd');
      dayMap[date] = 0;
    }
    for (const b of recentBookings) {
      const date = format(b.createdAt, 'yyyy-MM-dd');
      if (dayMap[date] !== undefined) {
        dayMap[date]++;
      }
    }
    const bookingsByDay = Object.entries(dayMap).map(([date, count]) => ({ date, count }));

    // Convert a UTC Date into the user's local wall-clock day/hour.
    // toZonedTime returns a Date whose "local" getters (getDay, getHours) reflect
    // the wall time in the target zone.
    const zoned = (d: Date) => toZonedTime(d, userTimezone);

    // Bookings by hour of day (non-cancelled, in user's timezone)
    const hourMap: Record<number, number> = {};
    for (let h = 0; h < 24; h++) hourMap[h] = 0;
    for (const b of recentBookings) {
      if (b.status === 'cancelled') continue;
      hourMap[zoned(b.startTime).getHours()]++;
    }
    const bookingsByHour = Object.entries(hourMap).map(([hour, count]) => ({
      hour: Number(hour),
      count,
    }));

    // Bookings by day of week (non-cancelled, in user's timezone)
    const dayOfWeekNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dowMap: Record<number, number> = {};
    for (let d = 0; d < 7; d++) dowMap[d] = 0;
    for (const b of recentBookings) {
      if (b.status === 'cancelled') continue;
      dowMap[zoned(b.startTime).getDay()]++;
    }
    const bookingsByDayOfWeek = [1, 2, 3, 4, 5, 6, 0].map((d) => ({
      day: dayOfWeekNames[d],
      count: dowMap[d],
    }));

    // Heatmap: day × hour (Mon-Sun × 0-23) in user's timezone
    const heatmapMap: Record<string, number> = {};
    for (const b of recentBookings) {
      if (b.status === 'cancelled') continue;
      const z = zoned(b.startTime);
      const key = `${z.getDay()}-${z.getHours()}`;
      heatmapMap[key] = (heatmapMap[key] || 0) + 1;
    }
    const heatmap: { day: number; dayLabel: string; hour: number; count: number }[] = [];
    for (const d of [1, 2, 3, 4, 5, 6, 0]) {
      for (let h = 0; h < 24; h++) {
        heatmap.push({
          day: d,
          dayLabel: dayOfWeekNames[d],
          hour: h,
          count: heatmapMap[`${d}-${h}`] || 0,
        });
      }
    }

    // Bookings by meeting type
    const mtMap: Record<string, number> = {};
    for (const b of recentBookings) {
      mtMap[b.meetingTypeId] = (mtMap[b.meetingTypeId] || 0) + 1;
    }
    const defaultColors = ['#06b6d4', '#8b5cf6', '#f59e0b', '#10b981', '#ef4444', '#3b82f6'];
    const bookingsByMeetingType = Object.entries(mtMap)
      .map(([mtId, count], i) => {
        const mt = meetingTypes.find((m) => m.id === mtId);
        return {
          name: mt?.name || 'Unknown',
          count,
          color: mt?.color || defaultColors[i % defaultColors.length],
        };
      })
      .sort((a, b) => b.count - a.count);

    // Status breakdown (last 30 days)
    const statusBreakdown = [
      { name: 'Confirmed', value: cur.confirmed, color: '#10b981' },
      { name: 'Rescheduled', value: cur.rescheduled, color: '#f59e0b' },
      { name: 'Cancelled', value: cur.cancelled, color: '#ef4444' },
      { name: 'No-Show', value: cur.noShow, color: '#64748b' },
    ].filter((s) => s.value > 0);

    // Lead time distribution (last 30 days)
    const bucketDefs = [
      { label: 'Same day', min: 0, max: 1 },
      { label: '1 day', min: 1, max: 2 },
      { label: '2–3 days', min: 2, max: 4 },
      { label: '4–7 days', min: 4, max: 8 },
      { label: '1–2 weeks', min: 8, max: 15 },
      { label: '15+ days', min: 15, max: Infinity },
    ];
    const leadTimeBuckets = bucketDefs.map((b) => ({ label: b.label, count: 0 }));
    for (const b of recentBookings) {
      const days = (b.startTime.getTime() - b.createdAt.getTime()) / (1000 * 60 * 60 * 24);
      const idx = bucketDefs.findIndex((bk) => days >= bk.min && days < bk.max);
      if (idx >= 0) leadTimeBuckets[idx].count++;
    }

    const funnel = buildFunnelMetrics(recentFunnelEvents, priorFunnelEvents);
    const insights = buildInsights({
      recentBookings,
      meetingTypes: meetingTypes.map((meetingType) => ({ id: meetingType.id, name: meetingType.name })),
      timezone: userTimezone,
      funnel,
    });

    return NextResponse.json({
      timezone: userTimezone,
      meetingTypeId: meetingTypeIdParam || 'all',
      meetingTypes: meetingTypes.map((m) => ({ id: m.id, name: m.name, color: m.color })),
      // Headline (all-time)
      totalBookings,
      bookingsThisMonth,
      cancellationRate,
      avgLeadTimeDays,

      // 30-day window with prior-period deltas
      period: {
        bookings: cur.total,
        bookingsDelta: pctDelta(cur.total, prev.total),
        cancellationRate: Math.round(cur.cancelRate * 10) / 10,
        cancellationRateDelta: pctDelta(cur.cancelRate, prev.cancelRate),
        avgLeadTimeDays: Math.round(cur.avgLead * 10) / 10,
        avgLeadTimeDelta: pctDelta(cur.avgLead, prev.avgLead),
        uniqueClients: cur.uniqueClients,
        uniqueClientsDelta: pctDelta(cur.uniqueClients, prev.uniqueClients),
        totalMinutes: Math.round(cur.totalMinutes),
        totalMinutesDelta: pctDelta(cur.totalMinutes, prev.totalMinutes),
      },

      upcomingBookings,
      repeatClientRate,
      revenue: { amountCents: revenueCents, currency },
      funnel,
      insights,

      // Charts
      bookingsByDay,
      bookingsByHour,
      bookingsByDayOfWeek,
      bookingsByMeetingType,
      statusBreakdown,
      leadTimeBuckets,
      heatmap,
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}
