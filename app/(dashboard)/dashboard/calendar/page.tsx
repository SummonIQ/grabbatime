'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  addDays,
  addMonths,
  differenceInMinutes,
  endOfDay,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
} from 'date-fns';
import { CalendarDays, CalendarRange, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';


import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

type Booking = {
  id: string;
  startTime: string;
  endTime: string;
  status: string;
  guestName: string;
  guestEmail: string;
  meetingType: {
    name: string;
    color: string | null;
  };
};

type AppleEvent = {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  isAllDay: boolean;
  description?: string;
  location?: string;
  attendees?: string[];
  calendarId?: string;
  calendarName?: string;
};

type GoogleEvent = {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  isAllDay: boolean;
  calendarId: string;
  calendarName: string;
  description?: string;
  location?: string;
  attendees?: string[];
  organizer?: string;
  htmlLink?: string;
};

type MicrosoftEvent = {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  isAllDay: boolean;
  calendarId: string;
  calendarName: string;
  description?: string;
  location?: string;
  attendees?: string[];
  organizer?: string;
  webLink?: string;
};

type IcsEvent = {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  isAllDay: boolean;
  calendarId: string;
  calendarName: string;
  description?: string;
  location?: string;
  attendees?: string[];
};

type CalendarItem = {
  id: string;
  source: 'booking' | 'google' | 'apple' | 'microsoft' | 'ics';
  title: string;
  startTime: string;
  endTime: string;
  isAllDay: boolean;
  color: string;
  subtitle?: string;
  description?: string;
  location?: string;
  attendees?: string[];
  organizer?: string;
  externalUrl?: string;
};

type AvailabilityRule = {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
};

function getDayKey(d: Date) {
  return format(d, 'yyyy-MM-dd');
}

function normalizeEventTitle(value: string | null | undefined, fallback: string) {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

function formatEventDateRange(startTime: string, endTime: string, isAllDay: boolean) {
  const start = new Date(startTime);
  const end = new Date(endTime);

  if (isAllDay) {
    return format(start, 'EEEE, MMM d');
  }

  if (isSameDay(start, end)) {
    return `${format(start, 'EEEE, MMM d')} • ${format(start, 'p')} – ${format(end, 'p')}`;
  }

  return `${format(start, 'EEE, MMM d p')} – ${format(end, 'EEE, MMM d p')}`;
}

type LaidOutItem = CalendarItem & {
  layoutTop: number;
  layoutHeight: number;
  layoutCol: number;
  layoutCols: number;
};

export default function DashboardCalendarPage() {
  const [viewDate, setViewDate] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [navDirection, setNavDirection] = useState<'left' | 'right'>('left');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [googleEvents, setGoogleEvents] = useState<GoogleEvent[]>([]);
  const [appleEvents, setAppleEvents] = useState<AppleEvent[]>([]);
  const [microsoftEvents, setMicrosoftEvents] = useState<MicrosoftEvent[]>([]);
  const [icsEvents, setIcsEvents] = useState<IcsEvent[]>([]);
  const [appleEventsStatus, setAppleEventsStatus] = useState<
    'idle' | 'ok' | 'unauthorized' | 'error'
  >('idle');
  const [appleEventsMessage, setAppleEventsMessage] = useState<string>('');
  const [appleNotificationId, setAppleNotificationId] = useState<string | null>(null);
  const [dismissingApple, setDismissingApple] = useState(false);
  const [microsoftEventsStatus, setMicrosoftEventsStatus] = useState<
    'idle' | 'ok' | 'unauthorized' | 'error'
  >('idle');
  const [icsEventsStatus, setIcsEventsStatus] = useState<'idle' | 'ok' | 'unauthorized' | 'error'>(
    'idle'
  );
  const [loading, setLoading] = useState(true);
  const [unavailableDays, setUnavailableDays] = useState<Set<number>>(new Set());
  const [availabilityRules, setAvailabilityRules] = useState<AvailabilityRule[]>([]);
  const [now, setNow] = useState(() => new Date());
  const [selectedEvent, setSelectedEvent] = useState<CalendarItem | null>(null);
  const [selectedEventLayoutId, setSelectedEventLayoutId] = useState<string | null>(null);
  const dayScheduleRef = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();

  const openEvent = (item: CalendarItem, layoutId: string) => {
    setSelectedEvent(item);
    setSelectedEventLayoutId(layoutId);
  };

  const closeEvent = () => {
    setSelectedEvent(null);
    setSelectedEventLayoutId(null);
  };

  useEffect(() => {
    fetch('/api/availability', { cache: 'no-store' })
      .then((res) => res.ok ? res.json() : null)
      .then((data) => {
        if (!data?.rules) return;
        setAvailabilityRules(
          Array.isArray(data.rules)
            ? data.rules.map((rule: { dayOfWeek: number; startTime: string; endTime: string }) => ({
                dayOfWeek: rule.dayOfWeek,
                startTime: rule.startTime,
                endTime: rule.endTime,
              }))
            : []
        );
        const availableDays = new Set<number>(data.rules.map((r: { dayOfWeek: number }) => r.dayOfWeek));
        const unavailable = new Set<number>();
        for (let d = 0; d < 7; d++) {
          if (!availableDays.has(d)) unavailable.add(d);
        }
        setUnavailableDays(unavailable);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      setLoading(true);
      try {
        const monthStart = startOfWeek(startOfMonth(viewDate), { weekStartsOn: 0 });
        const monthEnd = endOfWeek(endOfMonth(viewDate), { weekStartsOn: 0 });

        const [bookingsRes, googleRes, appleRes, microsoftRes, icsRes] = await Promise.all([
          fetch('/api/bookings', { cache: 'no-store' }),
          fetch(
            `/api/integrations/google/events?start=${encodeURIComponent(
              monthStart.toISOString()
            )}&end=${encodeURIComponent(monthEnd.toISOString())}`,
            { cache: 'no-store' }
          ),
          fetch(
            `/api/integrations/apple/events?start=${encodeURIComponent(
              monthStart.toISOString()
            )}&end=${encodeURIComponent(monthEnd.toISOString())}`,
            { cache: 'no-store' }
          ),
          fetch(
            `/api/integrations/microsoft/events?start=${encodeURIComponent(
              monthStart.toISOString()
            )}&end=${encodeURIComponent(monthEnd.toISOString())}`,
            { cache: 'no-store' }
          ),
          fetch(
            `/api/integrations/ics/events?start=${encodeURIComponent(
              monthStart.toISOString()
            )}&end=${encodeURIComponent(monthEnd.toISOString())}`,
            { cache: 'no-store' }
          ),
        ]);

        const bookingsJson = (await bookingsRes.json().catch(() => [])) as unknown;
        const googleJson = (await googleRes.json().catch(() => ({ events: [] }))) as unknown;
        const appleJson = (await appleRes.json().catch(() => ({ events: [] }))) as unknown;
        const microsoftJson = (await microsoftRes.json().catch(() => ({ events: [] }))) as unknown;
        const icsJson = (await icsRes.json().catch(() => ({ events: [] }))) as unknown;

        const bookingsData =
          bookingsRes.ok && bookingsJson && typeof bookingsJson === 'object'
            ? (bookingsJson as { bookings?: unknown }).bookings
            : bookingsJson;
        const nextBookings = Array.isArray(bookingsData) ? (bookingsData as Booking[]) : [];

        const googleObj =
          googleRes.ok && googleJson && typeof googleJson === 'object'
            ? (googleJson as { events?: unknown }).events
            : [];
        const nextGoogleEvents = Array.isArray(googleObj) ? (googleObj as GoogleEvent[]) : [];

        const appleObj =
          appleRes.ok && appleJson && typeof appleJson === 'object'
            ? (appleJson as { events?: unknown }).events
            : [];
        const nextAppleEvents = Array.isArray(appleObj) ? (appleObj as AppleEvent[]) : [];

        const microsoftObj =
          microsoftRes.ok && microsoftJson && typeof microsoftJson === 'object'
            ? (microsoftJson as { events?: unknown }).events
            : [];
        const nextMicrosoftEvents = Array.isArray(microsoftObj)
          ? (microsoftObj as MicrosoftEvent[])
          : [];

        const icsObj =
          icsRes.ok && icsJson && typeof icsJson === 'object'
            ? (icsJson as { events?: unknown }).events
            : [];
        const nextIcsEvents = Array.isArray(icsObj) ? (icsObj as IcsEvent[]) : [];

        if (!cancelled) {
          setBookings(nextBookings);
          setGoogleEvents(nextGoogleEvents);
          setAppleEvents(nextAppleEvents);
          setMicrosoftEvents(nextMicrosoftEvents);
          setIcsEvents(nextIcsEvents);
          if (!appleRes.ok) {
            setAppleEventsStatus(appleRes.status === 401 ? 'unauthorized' : 'error');
            const appleHint =
              appleJson &&
              typeof appleJson === 'object' &&
              typeof (appleJson as { hint?: unknown }).hint === 'string'
                ? ((appleJson as { hint: string }).hint as string)
                : '';
            setAppleEventsMessage(appleHint);
            const notifId =
              appleJson &&
              typeof appleJson === 'object' &&
              typeof (appleJson as { notificationId?: unknown }).notificationId === 'string'
                ? ((appleJson as { notificationId: string }).notificationId as string)
                : null;
            setAppleNotificationId(notifId);
          } else {
            setAppleEventsStatus('ok');
            setAppleEventsMessage('');
            setAppleNotificationId(null);
          }

          if (!microsoftRes.ok) {
            setMicrosoftEventsStatus(microsoftRes.status === 401 ? 'unauthorized' : 'error');
          } else {
            setMicrosoftEventsStatus('ok');
          }

          if (!icsRes.ok) {
            setIcsEventsStatus(icsRes.status === 401 ? 'unauthorized' : 'error');
          } else {
            setIcsEventsStatus('ok');
          }
        }
      } catch {
        if (!cancelled) {
          setBookings([]);
          setGoogleEvents([]);
          setAppleEvents([]);
          setMicrosoftEvents([]);
          setIcsEvents([]);
          setAppleEventsStatus('error');
          setAppleEventsMessage('');
          setAppleNotificationId(null);
          setMicrosoftEventsStatus('error');
          setIcsEventsStatus('error');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [viewDate]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 60_000);

    return () => window.clearInterval(interval);
  }, []);

  const monthStart = useMemo(
    () => startOfWeek(startOfMonth(viewDate), { weekStartsOn: 0 }),
    [viewDate]
  );
  const monthEnd = useMemo(() => endOfWeek(endOfMonth(viewDate), { weekStartsOn: 0 }), [viewDate]);

  const gridDays = useMemo(() => {
    const days: Date[] = [];
    const cursor = new Date(monthStart);
    while (cursor <= monthEnd) {
      days.push(new Date(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    return days;
  }, [monthStart, monthEnd]);

  const allItems = useMemo<CalendarItem[]>(() => {
    const bookingItems: CalendarItem[] = bookings
      .filter((b) => b.status === 'confirmed')
      .map((b) => ({
        id: b.id,
        source: 'booking',
        title: normalizeEventTitle(b.meetingType?.name, 'Meeting'),
        startTime: b.startTime,
        endTime: b.endTime,
        isAllDay: false,
        color: b.meetingType?.color || '#8b5cf6',
        subtitle: b.guestName ? `With ${b.guestName}` : undefined,
        attendees: [b.guestName, b.guestEmail].filter((value): value is string => !!value),
      }));

    const googleItems: CalendarItem[] = googleEvents.map((e) => ({
      id: `${e.calendarId}:${e.id}`,
      source: 'google',
      title: normalizeEventTitle(e.title, '(No title)'),
      startTime: e.startTime,
      endTime: e.endTime,
      isAllDay: !!e.isAllDay,
      color: '#4285f4',
      subtitle: e.calendarName || undefined,
      description: e.description,
      location: e.location,
      attendees: e.attendees,
      organizer: e.organizer,
      externalUrl: e.htmlLink,
    }));

    const appleItems: CalendarItem[] = appleEvents.map((e) => ({
      id: e.id,
      source: 'apple',
      title: normalizeEventTitle(e.title, '(No title)'),
      startTime: e.startTime,
      endTime: e.endTime,
      isAllDay: !!e.isAllDay,
      color: '#10b981',
      subtitle: e.calendarName || undefined,
      description: e.description,
      location: e.location,
      attendees: e.attendees,
    }));

    const microsoftItems: CalendarItem[] = microsoftEvents.map((e) => ({
      id: `${e.calendarId}:${e.id}`,
      source: 'microsoft',
      title: normalizeEventTitle(e.title, '(No title)'),
      startTime: e.startTime,
      endTime: e.endTime,
      isAllDay: !!e.isAllDay,
      color: '#60a5fa',
      subtitle: e.calendarName || undefined,
      description: e.description,
      location: e.location,
      attendees: e.attendees,
      organizer: e.organizer,
      externalUrl: e.webLink,
    }));

    const icsItems: CalendarItem[] = icsEvents.map((e) => ({
      id: `${e.calendarId}:${e.id}`,
      source: 'ics',
      title: normalizeEventTitle(e.title, '(No title)'),
      startTime: e.startTime,
      endTime: e.endTime,
      isAllDay: !!e.isAllDay,
      color: '#60a5fa',
      subtitle: e.calendarName || undefined,
      description: e.description,
      location: e.location,
      attendees: e.attendees,
    }));

    const all = [...bookingItems, ...googleItems, ...appleItems, ...microsoftItems, ...icsItems];
    all.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
    return all;
  }, [appleEvents, bookings, googleEvents, icsEvents, microsoftEvents]);

  const itemsByDay = useMemo(() => {
    const map = new Map<string, CalendarItem[]>();
    for (const item of allItems) {
      const key = getDayKey(new Date(item.startTime));
      const list = map.get(key) || [];
      list.push(item);
      map.set(key, list);
    }
    for (const [key, list] of map.entries()) {
      list.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
      map.set(key, list);
    }
    return map;
  }, [allItems]);

  const selectedLabel = format(selectedDate, 'EEEE, MMM d');
  const selectedItems = useMemo(() => {
    return itemsByDay.get(getDayKey(selectedDate)) || [];
  }, [itemsByDay, selectedDate]);

  const dailySchedule = useMemo(() => {
    const dayStart = startOfDay(selectedDate);
    const dayEnd = endOfDay(selectedDate);

    const allDayItems = selectedItems.filter((i) => i.isAllDay);
    const timed = selectedItems
      .filter((i) => !i.isAllDay)
      .map((i) => {
        const start = new Date(i.startTime);
        const end = new Date(i.endTime);
        const clampedStart = start < dayStart ? dayStart : start;
        const clampedEnd = end > dayEnd ? dayEnd : end;
        const startMin = Math.max(
          0,
          Math.min(24 * 60, differenceInMinutes(clampedStart, dayStart))
        );
        const endMin = Math.max(0, Math.min(24 * 60, differenceInMinutes(clampedEnd, dayStart)));
        return {
          item: i,
          startMin,
          endMin: Math.max(endMin, startMin + 10),
        };
      })
      .filter((t) => t.endMin > t.startMin)
      .sort((a, b) => a.startMin - b.startMin);

    // Group by overlapping ranges (including chained overlaps)
    const groups: Array<typeof timed> = [];
    let current: typeof timed = [];
    let currentEnd = -1;
    for (const t of timed) {
      if (current.length === 0) {
        current = [t];
        currentEnd = t.endMin;
        continue;
      }
      if (t.startMin >= currentEnd) {
        groups.push(current);
        current = [t];
        currentEnd = t.endMin;
      } else {
        current.push(t);
        currentEnd = Math.max(currentEnd, t.endMin);
      }
    }
    if (current.length > 0) groups.push(current);

    const laidOut: LaidOutItem[] = [];
    for (const g of groups) {
      const active: Array<{ endMin: number; col: number }> = [];
      const usedCols = new Set<number>();
      let maxCols = 1;

      const assignments: Array<{ t: (typeof g)[number]; col: number }> = [];

      for (const t of g) {
        // clear ended
        for (let idx = active.length - 1; idx >= 0; idx -= 1) {
          if (active[idx].endMin <= t.startMin) {
            usedCols.delete(active[idx].col);
            active.splice(idx, 1);
          }
        }

        let col = 0;
        while (usedCols.has(col)) col += 1;
        usedCols.add(col);
        active.push({ endMin: t.endMin, col });
        assignments.push({ t, col });
        maxCols = Math.max(maxCols, usedCols.size);
      }

      for (const { t, col } of assignments) {
        laidOut.push({
          ...t.item,
          layoutTop: t.startMin,
          layoutHeight: Math.max(12, t.endMin - t.startMin),
          layoutCol: col,
          layoutCols: maxCols,
        });
      }
    }

    return {
      dayStart,
      allDayItems,
      timedItems: laidOut,
    };
  }, [selectedDate, selectedItems]);

  const scheduleWindow = useMemo(
    () => ({
      startHour: 0,
      endHour: 24,
    }),
    []
  );

  const scheduleMetrics = useMemo(() => {
    const hourHeight = 88;
    const minutePx = hourHeight / 60;
    const visibleHours = Math.max(1, scheduleWindow.endHour - scheduleWindow.startHour);
    const padMinutes = 0;
    const padPx = padMinutes * minutePx;
    const totalHeight = visibleHours * hourHeight + padPx * 2;
    const startMinutes = scheduleWindow.startHour * 60 - padMinutes;

    return {
      minutePx,
      padMinutes,
      padPx,
      totalHeight,
      startMinutes,
    };
  }, [scheduleWindow]);

  const selectedDayUnavailableRanges = useMemo(() => {
    const dayRules = availabilityRules
      .filter((rule) => rule.dayOfWeek === selectedDate.getDay())
      .map((rule) => {
        const [startHour, startMinute] = rule.startTime.split(':').map(Number);
        const [endHour, endMinute] = rule.endTime.split(':').map(Number);

        return {
          start: startHour * 60 + startMinute,
          end: endHour * 60 + endMinute,
        };
      })
      .sort((a, b) => a.start - b.start);

    if (dayRules.length === 0) {
      return [{ start: 0, end: 24 * 60 }];
    }

    const merged: { start: number; end: number }[] = [];
    for (const rule of dayRules) {
      const last = merged[merged.length - 1];
      if (!last || rule.start > last.end) {
        merged.push({ ...rule });
      } else {
        last.end = Math.max(last.end, rule.end);
      }
    }

    const unavailable: { start: number; end: number }[] = [];
    let cursor = 0;
    for (const rule of merged) {
      if (rule.start > cursor) {
        unavailable.push({ start: cursor, end: rule.start });
      }
      cursor = Math.max(cursor, rule.end);
    }
    if (cursor < 24 * 60) {
      unavailable.push({ start: cursor, end: 24 * 60 });
    }

    return unavailable;
  }, [availabilityRules, selectedDate]);

  useEffect(() => {
    if (!isSameDay(selectedDate, now)) return;
    const container = dayScheduleRef.current;
    if (!container) return;

    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const currentOffset = (currentMinutes - scheduleMetrics.startMinutes) * scheduleMetrics.minutePx;
    const desiredTop = Math.max(0, currentOffset - container.clientHeight * 0.28);

    container.scrollTo({
      top: desiredTop,
      behavior: 'smooth',
    });
  }, [now, scheduleMetrics, selectedDate]);

  return (
    <div className="relative flex h-full flex-col gap-3 overflow-hidden px-7 pt-5 pb-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-base font-medium text-gray-900 dark:text-white">Calendar</h1>
          <p className="text-sm text-gray-500 dark:text-white/58">
            Your bookings and connected calendar events
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            const now = new Date();
            setViewDate(now);
            setSelectedDate(now);
          }}
        >
          <CalendarRange className="h-4 w-4" />
          Today
        </Button>
      </div>

      <div className="space-y-2">
        {appleEventsStatus !== 'idle' && appleEventsStatus !== 'ok' ? (
          <Card className="border-destructive/40 bg-destructive/5">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Apple Calendar needs attention</CardTitle>
              <div className="text-muted-foreground text-sm">
                {appleEventsStatus === 'unauthorized'
                  ? 'You are not signed in.'
                  : appleEventsMessage || 'Unable to fetch events from Apple.'}
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 sm:flex-row">
              <Button asChild variant="outline">
                <a href="/dashboard/integrations/apple">Fix</a>
              </Button>
              <Button
                variant="ghost"
                disabled={!appleNotificationId || dismissingApple}
                onClick={async () => {
                  if (!appleNotificationId) return;
                  setDismissingApple(true);
                  try {
                    await fetch(`/api/notifications/${encodeURIComponent(appleNotificationId)}`, {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ read: true }),
                    });
                  } finally {
                    setDismissingApple(false);
                  }
                }}
              >
                {dismissingApple ? 'Dismissing…' : 'Dismiss'}
              </Button>
            </CardContent>
          </Card>
        ) : null}

        {icsEventsStatus !== 'idle' && icsEventsStatus !== 'ok' ? (
          <div className="text-muted-foreground text-sm">
            {icsEventsStatus === 'unauthorized'
              ? 'ICS events not loaded: you are not signed in.'
              : 'ICS events not loaded: failed to fetch.'}
          </div>
        ) : null}

        {microsoftEventsStatus !== 'idle' && microsoftEventsStatus !== 'ok' ? (
          <div className="text-muted-foreground text-sm">
            {microsoftEventsStatus === 'unauthorized'
              ? 'Outlook events not loaded: you are not signed in.'
              : 'Outlook events not loaded: failed to fetch.'}
          </div>
        ) : null}
      </div>

      <div className="grid min-h-0 flex-1 gap-4 overflow-hidden lg:grid-cols-[1fr_380px]">
        <Card className="flex flex-col overflow-hidden border-x-gray-200 bg-gray-50 text-gray-900 shadow-sm [&>div.relative]:flex [&>div.relative]:flex-1 [&>div.relative]:flex-col dark:border-x-0 dark:border-white/8 dark:bg-[linear-gradient(135deg,#070f28,#020610)] dark:text-white dark:shadow-[0_30px_90px_-35px_rgba(0,0,0,0.8)] dark:backdrop-blur-xl">
          <CardHeader className="flex flex-row items-center justify-between border-b border-gray-200 bg-gray-100/50 dark:border-white/6 dark:bg-white/[0.02]">
            <CardTitle
              key={format(viewDate, 'yyyy-MM')}
              className={cn(
                'text-base font-medium text-gray-900 dark:text-white',
                navDirection === 'left' ? 'animate-cal-slide-left' : 'animate-cal-slide-right'
              )}
            >
              {format(viewDate, 'MMMM yyyy')}
            </CardTitle>
            <div className="flex items-center gap-1.5">
              {loading ? (
                <div className="mr-2 flex items-center gap-2 text-xs text-gray-400 dark:text-white/55">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Syncing
                </div>
              ) : null}
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => { setNavDirection('right'); setViewDate((d) => subMonths(d, 1)); }}
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => { setNavDirection('left'); setViewDate((d) => addMonths(d, 1)); }}
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex min-h-0 flex-1 flex-col overflow-hidden p-0">
            <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-100/50 dark:border-white/6 dark:bg-white/[0.02]">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="px-3 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-gray-400 dark:text-white/42">
                  {d}
                </div>
              ))}
            </div>
            <div
              key={format(viewDate, 'yyyy-MM')}
              className={cn('grid flex-1 grid-cols-7 auto-rows-fr', navDirection === 'left' ? 'animate-cal-slide-left' : 'animate-cal-slide-right')}
            >
              {gridDays.map((day) => {
                const inMonth = isSameMonth(day, viewDate);
                const isSelected = isSameDay(day, selectedDate);
                const key = getDayKey(day);
                const events = itemsByDay.get(key) || [];
                const visible = events.slice(0, 3);
                const extra = events.length - visible.length;
                const isToday = isSameDay(day, new Date());
                const isUnavailable = unavailableDays.has(day.getDay());
                const isPast = !isToday && day < startOfDay(new Date());

                return (
                  <div
                    role="button"
                    tabIndex={0}
                    key={key}
                    onClick={() => setSelectedDate(day)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedDate(day);
                      }
                    }}
                    className={cn(
                      'min-h-32 w-full cursor-pointer border-r border-b border-gray-50 px-3 py-3 text-left transition-colors dark:border-white/6',
                      'focus-visible:ring-2 focus-visible:ring-violet-300/50 focus-visible:outline-none',
                      !inMonth && 'bg-gray-50/60 dark:bg-white/3',
                      inMonth && isUnavailable && !isSelected && 'bg-gray-50/30 dark:bg-white/2.5',
                      isSelected
                        ? 'bg-violet-50 shadow-[inset_0_0_0_1px_rgba(139,92,246,0.3)] dark:bg-violet-400/[0.08] dark:shadow-[inset_0_0_0_1px_rgba(167,139,250,0.22)]'
                        : 'hover:bg-gray-100 dark:hover:bg-white/[0.04]'
                    )}
                  >
                    <div className="relative min-h-28 pt-6">
                      <div
                        className={cn(
                          'absolute left-0 top-0 text-sm font-semibold',
                          isSelected
                            ? 'text-violet-700 dark:text-violet-200'
                            : isToday
                              ? 'text-violet-600 dark:text-violet-300'
                              : !inMonth
                                ? 'text-gray-300 dark:text-white/30'
                                : isPast
                                  ? 'text-gray-400 dark:text-white/42'
                                  : isUnavailable
                                    ? 'text-gray-500 dark:text-white/55'
                                    : 'text-gray-800 dark:text-white/88'
                        )}
                      >
                        {format(day, 'd')}
                      </div>

                      <div className="space-y-1">
                        {visible.map((e) => {
                          const start = new Date(e.startTime);
                          const label = e.isAllDay ? e.title : `${format(start, 'p')} ${e.title}`;
                          const layoutId = `calendar-event-month-${key}-${e.source}-${e.id}`;
                          return (
                            <motion.button
                              layoutId={layoutId}
                              transition={
                                reduceMotion
                                  ? { duration: 0 }
                                  : { type: 'spring', stiffness: 420, damping: 34 }
                              }
                              key={e.source + ':' + e.id}
                              className="flex w-full items-center gap-1.5 rounded-md text-[11px] leading-tight text-gray-500 transition-colors hover:bg-gray-100/80 dark:text-white/68 dark:hover:bg-white/[0.05]"
                              onClick={(event) => {
                                event.stopPropagation();
                                openEvent(e, layoutId);
                              }}
                            >
                              <span
                                className="h-1.5 w-1.5 shrink-0 rounded-full"
                                style={{ backgroundColor: e.color }}
                              />
                              <span className="truncate">{label}</span>
                            </motion.button>
                          );
                        })}
                        {extra > 0 ? (
                          <div className="text-[11px] text-gray-400 dark:text-white/38">+{extra} more</div>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col overflow-hidden border border-gray-200 bg-transparent text-gray-900 shadow-none [&>div.relative]:flex [&>div.relative]:flex-1 [&>div.relative]:flex-col [&>div.relative]:min-h-0 dark:border-border/60 dark:bg-transparent dark:text-white dark:shadow-none">
          <CardHeader className="px-3.5 pt-3.5 pb-3">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-5 w-5 text-violet-500 dark:text-violet-400" />
                  <CardTitle className="text-base font-medium text-gray-900 dark:text-white">{selectedLabel}</CardTitle>
                </div>
                <div className="mt-px pl-7 text-sm text-gray-500 dark:text-white/54">
                  Day detail and hourly schedule
                </div>
              </div>
              <div className="flex items-center gap-0.5">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => setSelectedDate((d) => subDays(d, 1))}
                  aria-label="Previous day"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => setSelectedDate((d) => addDays(d, 1))}
                  aria-label="Next day"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex min-h-0 flex-1 flex-col px-3 pb-3">
            {loading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="h-5 w-5 animate-spin text-gray-400 dark:text-white/58" />
              </div>
            ) : (
              <div className="flex min-h-0 flex-1 flex-col gap-2">
                {dailySchedule.allDayItems.length > 0 ? (
                  <div className="space-y-2">
                    <div className="text-xs font-medium uppercase tracking-[0.18em] text-gray-400 dark:text-white/42">
                      All day
                    </div>
                    <div className="space-y-2">
                      {dailySchedule.allDayItems.map((e) => (
                        <motion.button
                          layoutId={`calendar-event-allday-${getDayKey(selectedDate)}-${e.source}-${e.id}`}
                          key={e.source + ':' + e.id}
                          className="w-full rounded-xl border border-gray-200 bg-gray-100/50 p-3 text-left transition-colors hover:bg-gray-100 dark:border-white/8 dark:bg-white/[0.03] dark:hover:bg-white/[0.05]"
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 420, damping: 34 }
                          }
                          onClick={() =>
                            openEvent(
                              e,
                              `calendar-event-allday-${getDayKey(selectedDate)}-${e.source}-${e.id}`
                            )
                          }
                        >
                          <div className="flex items-start gap-2">
                            <div
                              className="mt-1 h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: e.color }}
                            />
                            <div className="min-w-0">
                              <div className="truncate text-sm font-medium text-gray-900 dark:text-white">{e.title}</div>
                              {e.subtitle ? (
                                <div className="mt-1 truncate text-xs text-gray-500 dark:text-white/48">
                                  {e.subtitle}
                                </div>
                              ) : null}
                            </div>
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div className="flex min-h-0 flex-1 flex-col">
                  <div
                    ref={dayScheduleRef}
                    className="min-h-0 flex-1 overflow-y-auto rounded-lg border border-gray-200 bg-gray-50 dark:border-white/10 dark:bg-[#0b1328]"
                  >
                    {(() => {
                      const ticks: { min: number; type: 'hour' | 'half' | 'quarter' }[] = [];
                      for (
                        let m = scheduleMetrics.startMinutes;
                        m <= scheduleWindow.endHour * 60 + scheduleMetrics.padMinutes;
                        m += 15
                      ) {
                        if (m % 60 === 0) ticks.push({ min: m, type: 'hour' });
                        else if (m % 30 === 0) ticks.push({ min: m, type: 'half' });
                        else ticks.push({ min: m, type: 'quarter' });
                      }

                      const showCurrentTime = isSameDay(selectedDate, now);
                      const nowMinutes = now.getHours() * 60 + now.getMinutes();
                      const nowTop = (nowMinutes - scheduleMetrics.startMinutes) * scheduleMetrics.minutePx;
                      const isUnavailableMinute = (minute: number) =>
                        selectedDayUnavailableRanges.some(
                          (range) => minute >= range.start && minute < range.end
                        );

                      return (
                        <div className="relative" style={{ height: scheduleMetrics.totalHeight }}>
                          {selectedDayUnavailableRanges.map((range, index) => {
                            const top =
                              (range.start - scheduleMetrics.startMinutes) * scheduleMetrics.minutePx;
                            const height = Math.max(
                              0,
                              (range.end - range.start) * scheduleMetrics.minutePx
                            );

                            if (height <= 0) return null;

                            return (
                              <div
                                key={`unavailable-${index}-${range.start}-${range.end}`}
                                className="absolute inset-x-0 z-[1] bg-[#edf1f7] dark:bg-[#040816]"
                                style={{ top, height }}
                              />
                            );
                          })}
                          {/* Hour labels — absolute positioned */}
                          {ticks.filter(t => t.type === 'hour').map((t) => {
                            const labelDate = new Date(dailySchedule.dayStart);
                            labelDate.setHours(0, 0, 0, 0);
                            labelDate.setMinutes(t.min);
                            const top = (t.min - scheduleMetrics.startMinutes) * scheduleMetrics.minutePx;
                            const inPad =
                              t.min <= scheduleMetrics.startMinutes ||
                              t.min >= scheduleWindow.endHour * 60 + scheduleMetrics.padMinutes;
                            const inUnavailable = isUnavailableMinute(t.min);
                            return (
                              <div
                                key={`label-${t.min}`}
                                className={cn(
                                  'absolute left-0 z-10 -translate-y-1.5 text-[10px] font-medium tracking-wider',
                                  inPad
                                    ? 'text-gray-200 dark:text-white/8'
                                    : inUnavailable
                                      ? 'text-gray-400 dark:text-white/18'
                                      : 'text-gray-500 dark:text-white/42'
                                )}
                                style={{ top, textShadow: '0 0 4px rgba(0,0,0,0.5)' }}
                              >
                                <span className="pl-2">{format(labelDate, 'ha')}</span>
                              </div>
                            );
                          })}

                          {/* Tick lines */}
                          {ticks.map((t) => {
                            const top = (t.min - scheduleMetrics.startMinutes) * scheduleMetrics.minutePx;
                            const inUnavailable = isUnavailableMinute(t.min);
                            return (
                              <div
                                key={`tick-${t.min}`}
                                className={cn(
                                  'absolute right-0 border-t',
                                  inUnavailable ? 'z-[1]' : 'z-[2]',
                                  t.type === 'hour' &&
                                    (inUnavailable
                                      ? 'left-10 border-gray-200 dark:border-white/7'
                                      : 'left-10 border-gray-300 dark:border-white/22'),
                                  t.type === 'half' &&
                                    (inUnavailable
                                      ? 'left-0 border-gray-100 dark:border-white/3'
                                      : 'left-0 border-gray-200 dark:border-white/9'),
                                  t.type === 'quarter' &&
                                    (inUnavailable
                                      ? 'left-0 border-gray-50 dark:border-white/[0.015]'
                                      : 'left-0 border-gray-100 dark:border-white/6')
                                )}
                                style={{ top }}
                              />
                            );
                          })}

                          <div
                            className="absolute top-0 right-0 left-10 z-[3]"
                            style={{ height: scheduleMetrics.totalHeight }}
                          >
                            {showCurrentTime ? (
                              <div
                                className="pointer-events-none absolute inset-x-0 z-20"
                                style={{ top: nowTop }}
                              >
                                <div className="absolute -left-3.5 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-[#080e1f] bg-rose-400 shadow-[0_0_0_4px_rgba(251,113,133,0.18)]" />
                                <div className="border-t border-rose-400/90" />
                              </div>
                            ) : null}
                            {dailySchedule.timedItems.length === 0 ? (
                              <div className="absolute inset-0 flex items-center justify-center">
                                <div className="rounded-full border border-gray-200 bg-gray-100 px-4 py-2 text-sm text-gray-300 dark:border-white/8 dark:bg-white/[0.03] dark:text-white/20">
                                  No timed events
                                </div>
                              </div>
                            ) : null}
                            {dailySchedule.timedItems.map((e) => {
                              const start = new Date(e.startTime);
                              const end = new Date(e.endTime);
                              const top =
                                (e.layoutTop - scheduleWindow.startHour * 60) * scheduleMetrics.minutePx;
                              const height = Math.max(14, e.layoutHeight * scheduleMetrics.minutePx);
                              const leftPct = (e.layoutCol / e.layoutCols) * 100;
                              const widthPct = 100 / e.layoutCols;
                              const isCompact = height <= 34;
                              const isTight = height <= 56;

                              return (
                                <motion.button
                                  layoutId={`calendar-event-schedule-${getDayKey(selectedDate)}-${e.source}-${e.id}`}
                                  type="button"
                                  key={e.source + ':' + e.id}
                                  className={cn(
                                    'absolute z-[4] overflow-hidden rounded-md border border-gray-200 bg-white text-left text-xs text-gray-900 shadow-sm transition-colors dark:border-white/10 dark:bg-[linear-gradient(180deg,rgba(16,27,56,0.98),rgba(11,21,48,0.96))] dark:text-white dark:shadow-[0_18px_40px_-28px_rgba(0,0,0,0.95)]',
                                    'focus-visible:ring-2 focus-visible:ring-violet-300/60 focus-visible:outline-none',
                                    isCompact ? 'px-2 py-1' : 'px-2.5 py-2'
                                  )}
                                  style={{
                                    top,
                                    height,
                                    left: `calc(${leftPct}% + 2px)`,
                                    width: `calc(${widthPct}% - 8px)`,
                                  }}
                                  transition={
                                    reduceMotion
                                      ? { duration: 0 }
                                      : { type: 'spring', stiffness: 420, damping: 34 }
                                  }
                                  onClick={() =>
                                    openEvent(
                                      e,
                                      `calendar-event-schedule-${getDayKey(selectedDate)}-${e.source}-${e.id}`
                                    )
                                  }
                                >
                                  <div className="relative h-full">
                                    <div
                                      aria-hidden="true"
                                      className="pointer-events-none absolute -left-5 -top-5 h-20 w-20 rounded-full blur-md"
                                      style={{
                                        background: `radial-gradient(circle at 30% 30%, ${e.color} 0%, ${e.color}cc 22%, ${e.color}55 48%, rgba(0,0,0,0) 72%)`,
                                      }}
                                    />
                                    <div
                                      className={cn(
                                        'relative h-full min-w-0',
                                        isCompact ? 'flex items-center' : 'block'
                                      )}
                                    >
                                      {isCompact ? (
                                        <div className="truncate text-[11px] leading-none text-gray-100">
                                          <span className="font-medium text-white">{e.title}</span>
                                          <span className="mx-1.5 text-white/45">•</span>
                                          <span className="text-white/72">
                                            {format(start, 'p')} – {format(end, 'p')}
                                          </span>
                                        </div>
                                      ) : (
                                        <>
                                          <div className="truncate font-medium text-gray-900 dark:text-white">
                                            {e.title}
                                          </div>
                                          <div
                                            className={cn(
                                              'truncate text-gray-500 dark:text-white/56',
                                              isTight ? 'mt-0.5 text-[11px]' : 'mt-0.5'
                                            )}
                                          >
                                            {format(start, 'p')} – {format(end, 'p')}
                                          </div>
                                        </>
                                      )}
                                      {!isCompact && e.subtitle ? (
                                        <div
                                          className={cn(
                                            'truncate text-gray-400 dark:text-white/42',
                                            isTight ? 'mt-0.5 text-[11px]' : 'mt-0.5'
                                          )}
                                        >
                                          {e.subtitle}
                                        </div>
                                      ) : null}
                                    </div>
                                  </div>
                                </motion.button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <AnimatePresence>
        {selectedEvent ? (
          <motion.div
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/55 px-6 backdrop-blur-sm"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={reduceMotion ? {} : { opacity: 1 }}
            exit={reduceMotion ? {} : { opacity: 0 }}
            onClick={closeEvent}
          >
            <motion.div
              layoutId={selectedEventLayoutId ?? undefined}
              className="w-full max-w-xl rounded-2xl border border-white/10 bg-[#0b1224] p-5 text-white shadow-[0_30px_120px_-40px_rgba(0,0,0,0.95)]"
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 420, damping: 34 }
              }
              initial={reduceMotion ? false : { opacity: 0.96, scale: 0.98 }}
              animate={reduceMotion ? {} : { opacity: 1, scale: 1 }}
              exit={reduceMotion ? {} : { opacity: 0.96, scale: 0.98 }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: selectedEvent.color }}
                    />
                    <div className="truncate text-base font-medium">{selectedEvent.title}</div>
                  </div>
                  <div className="mt-1 text-sm text-white/70">
                    {formatEventDateRange(
                      selectedEvent.startTime,
                      selectedEvent.endTime,
                      selectedEvent.isAllDay
                    )}
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={closeEvent}>
                  Close
                </Button>
              </div>

              <div className="mt-5 space-y-4 text-sm">
                {selectedEvent.subtitle ? (
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.18em] text-white/40">Calendar</div>
                    <div className="mt-1 text-white/88">{selectedEvent.subtitle}</div>
                  </div>
                ) : null}

                {selectedEvent.location ? (
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.18em] text-white/40">Location</div>
                    <div className="mt-1 text-white/88">{selectedEvent.location}</div>
                  </div>
                ) : null}

                {selectedEvent.organizer ? (
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.18em] text-white/40">Organizer</div>
                    <div className="mt-1 text-white/88">{selectedEvent.organizer}</div>
                  </div>
                ) : null}

                {selectedEvent.attendees && selectedEvent.attendees.length > 0 ? (
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.18em] text-white/40">Participants</div>
                    <div className="mt-1 flex flex-wrap gap-2">
                      {selectedEvent.attendees.map((attendee) => (
                        <span
                          key={attendee}
                          className="rounded-full border border-white/10 bg-white/6 px-2.5 py-1 text-white/84"
                        >
                          {attendee}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}

                {selectedEvent.description ? (
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.18em] text-white/40">Details</div>
                    <div className="mt-1 whitespace-pre-wrap text-white/80">
                      {selectedEvent.description}
                    </div>
                  </div>
                ) : null}

                {selectedEvent.externalUrl ? (
                  <div>
                    <a
                      href={selectedEvent.externalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-medium text-violet-300 hover:text-violet-200"
                    >
                      Open in calendar
                    </a>
                  </div>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
