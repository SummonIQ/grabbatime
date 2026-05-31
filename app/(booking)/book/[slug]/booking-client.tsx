'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, useReducedMotion } from 'framer-motion';
import {
  addDays,
  addMonths,
  format,
  isBefore,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import { toast } from 'sonner';
import { Sparkles } from 'lucide-react';

import { track } from '@/lib/analytics';
import type { MeetingType, PageCustomization } from '@/components/booking/types';
import {
  monthKey,
  type PanelLayoutMode,
} from '@/components/booking/panel-helpers';
import { MonthPanel } from '@/components/booking/month-panel';
import { TimePanel } from '@/components/booking/time-panel';
import { BookingPanel } from '@/components/booking/booking-panel';

function parseTimeToMinutes(time: string) {
  const [hourValue, minuteValue] = time.split(':');
  const hours = Number.parseInt(hourValue ?? '0', 10);
  const minutes = Number.parseInt(minuteValue ?? '0', 10);
  return (Number.isNaN(hours) ? 0 : hours) * 60 + (Number.isNaN(minutes) ? 0 : minutes);
}

interface BookingClientProps {
  meetingType: MeetingType;
}

async function recordBookingFunnelEvent(
  meetingTypeId: string,
  eventType: 'page_view' | 'slot_selected',
  metadata?: Record<string, unknown>
) {
  try {
    await fetch('/api/public/booking-funnel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        meetingTypeId,
        eventType,
        metadata,
      }),
      keepalive: true,
    });
  } catch {
    // Ignore analytics failures on the public booking flow.
  }
}

export function BookingClient({ meetingType }: BookingClientProps) {
  const [previewCustomization, setPreviewCustomization] = useState<PageCustomization | null>(
    meetingType.pageCustomization ?? null
  );
  const customization = previewCustomization ?? meetingType.pageCustomization;
  const brandColor = customization?.brandColor ?? '#06b6d4';
  const accentColor = customization?.accentColor ?? '#f59e0b';
  const backgroundStyle = customization?.backgroundStyle ?? 'aurora';
  const showPoweredBy = customization?.showPoweredBy ?? true;
  const headline = customization?.headline;
  const subheadline = customization?.subheadline;
  const logoUrl = customization?.logoUrl;
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const [loading, setLoading] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(true);
  // Cache: dateKey -> { duration -> slots[] }
  const [slotsCache, setSlotsCache] = useState<Record<string, Record<number, string[]>>>({});
  const [monthAvailability, setMonthAvailability] = useState<
    Record<string, { slotCount: number; loading: boolean }>
  >({});
  const [currentMonth, setCurrentMonth] = useState(() => startOfMonth(new Date()));
  const [selectedDate, setSelectedDate] = useState(() => startOfDay(new Date()));
  const [selectedDuration, setSelectedDuration] = useState<number | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [hasSelectedDateInMonth, setHasSelectedDateInMonth] = useState(false);
  const [slotsByDuration, setSlotsByDuration] = useState<Record<number, string[]>>({});
  const [hasPickedDate, setHasPickedDate] = useState(false);
  const [hasPickedTime, setHasPickedTime] = useState(false);
  const [activePanelOverride, setActivePanelOverride] = useState<number | null>(null);
  const [layoutMode, setLayoutMode] = useState<PanelLayoutMode>('spread');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    notes: '',
  });

  const today = useMemo(() => startOfDay(new Date()), []);
  const [localTimezone, setLocalTimezone] = useState(
    Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  );

  useEffect(() => {
    const storageKey = `booking-funnel:view:${meetingType.id}`;
    if (window.sessionStorage.getItem(storageKey)) return;
    window.sessionStorage.setItem(storageKey, '1');
    track('booking_page_viewed', {
      meetingTypeId: meetingType.id,
      slug: meetingType.slug,
      duration: meetingType.duration,
    });
    void recordBookingFunnelEvent(meetingType.id, 'page_view', {
      slug: meetingType.slug,
    });
  }, [meetingType.id, meetingType.slug]);

  const allowedDurations = useMemo(() => {
    const durationSet = new Set([30, 60]);
    if (meetingType.duration) {
      durationSet.add(meetingType.duration);
    }
    return Array.from(durationSet).sort((a, b) => a - b);
  }, [meetingType.duration]);

  useEffect(() => {
    setPreviewCustomization(meetingType.pageCustomization ?? null);
  }, [meetingType.pageCustomization]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 767px)');

    const syncLayoutMode = () => {
      setLayoutMode(mediaQuery.matches ? 'stacked' : 'spread');
    };

    syncLayoutMode();

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', syncLayoutMode);
      return () => mediaQuery.removeEventListener('change', syncLayoutMode);
    }

    mediaQuery.addListener(syncLayoutMode);
    return () => mediaQuery.removeListener(syncLayoutMode);
  }, []);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;

      const data = event.data as
        | {
            type?: string;
            payload?: PageCustomization;
          }
        | undefined;

      if (data?.type !== 'grabbatime.preview.customization' || !data.payload) return;
      setPreviewCustomization(data.payload);
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  useEffect(() => {
    setSelectedDuration((current) => current ?? meetingType.duration);
  }, [meetingType]);

  useEffect(() => {
    // Generate dates for 24 months of calendar grids
    const allDatesSet = new Set<string>();
    const allDates: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const month = addMonths(startOfMonth(today), i);
      const gridStart = startOfWeek(startOfMonth(month), { weekStartsOn: 0 });
      for (let j = 0; j < 42; j++) {
        const date = addDays(gridStart, j);
        const key = monthKey(date);
        if (!allDatesSet.has(key)) {
          allDatesSet.add(key);
          allDates.push(date);
        }
      }
    }
    const futureDates = allDates.filter((date) => !isBefore(date, today));

    setMonthAvailability((prev) => {
      const next = { ...prev };
      for (const date of allDates) {
        const key = monthKey(date);
        const existing = prev[key];
        next[key] = {
          slotCount: existing?.slotCount ?? 0,
          loading: !isBefore(date, today),
        };
      }
      return next;
    });

    let cancelled = false;

    const load = async () => {
      if (futureDates.length === 0) return;

      try {
        const response = await fetch('/api/availability/slots/batch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            meetingTypeId: meetingType.id,
            dates: futureDates.map((d) => format(d, 'yyyy-MM-dd')),
            duration: meetingType.duration,
          }),
        });

        if (cancelled) return;

        if (!response.ok) {
          setMonthAvailability((prev) => {
            const next = { ...prev };
            for (const d of futureDates) {
              const key = monthKey(d);
              next[key] = {
                slotCount: prev[key]?.slotCount ?? 0,
                loading: false,
              };
            }
            return next;
          });
          return;
        }

        const data = await response.json();
        const counts: Record<string, number> = data.counts ?? {};

        const entries = Object.fromEntries(
          futureDates.map((d) => {
            const dateStr = format(d, 'yyyy-MM-dd');
            return [monthKey(d), { slotCount: counts[dateStr] ?? 0, loading: false }];
          })
        );

        setMonthAvailability((prev) => ({ ...prev, ...entries }));
      } catch {
        if (cancelled) return;
        setMonthAvailability((prev) => {
          const next = { ...prev };
          for (const d of futureDates) {
            const key = monthKey(d);
            next[key] = {
              slotCount: prev[key]?.slotCount ?? 0,
              loading: false,
            };
          }
          return next;
        });
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [meetingType, today]);

  // Prefetch slots for the next 14 days in a single batch request
  useEffect(() => {
    if (!selectedDuration) return;

    let cancelled = false;
    const prefetch = async () => {
      try {
        const dates = Array.from({ length: 14 }, (_, i) =>
          format(addDays(today, i), 'yyyy-MM-dd')
        );

        const response = await fetch('/api/availability/slots/batch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            meetingTypeId: meetingType.id,
            dates,
            duration: selectedDuration,
            durations: allowedDurations,
            includeSlots: true,
          }),
        });

        if (cancelled) return;

        if (!response.ok) {
          return;
        }

        const data = await response.json();
        const batchSlots: Record<string, Record<string, string[]>> = data.slots ?? {};

        // Convert string keys to number keys for the cache
        const cache: Record<string, Record<number, string[]>> = {};
        for (const [dateStr, durMap] of Object.entries(batchSlots)) {
          cache[dateStr] = {};
          for (const [durStr, times] of Object.entries(durMap as Record<string, string[]>)) {
            cache[dateStr][Number(durStr)] = times;
          }
        }

        setSlotsCache((prev) => ({ ...prev, ...cache }));
      } catch (error) {
        console.error('Error prefetching slots:', error);
      }
    };

    prefetch();
    return () => { cancelled = true; };
  }, [allowedDurations, meetingType, selectedDuration, today]);

  // When selectedDate changes, use cached data or fetch if not cached
  useEffect(() => {
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const cached = slotsCache[dateStr];
    if (cached) {
      setSlotsByDuration(cached);
      setLoadingSlots(false);
      return;
    }

    // Not in cache — single-date batch request
    let cancelled = false;
    const fetchSlots = async () => {
      setLoadingSlots(true);
      try {
        const response = await fetch('/api/availability/slots/batch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            meetingTypeId: meetingType.id,
            dates: [dateStr],
            duration: selectedDuration,
            durations: allowedDurations,
            includeSlots: true,
          }),
        });

        if (cancelled) return;
        if (!response.ok) {
          setSlotsByDuration({});
          return;
        }

        const data = await response.json();
        const batchSlots: Record<string, Record<string, string[]>> = data.slots ?? {};
        const durMap = batchSlots[dateStr] ?? {};
        const result: Record<number, string[]> = {};
        for (const [durStr, times] of Object.entries(durMap)) {
          result[Number(durStr)] = times as string[];
        }

        setSlotsCache((prev) => ({ ...prev, [dateStr]: result }));
        setSlotsByDuration(result);
      } catch (error) {
        console.error('Error fetching slots:', error);
        setSlotsByDuration({});
      } finally {
        if (!cancelled) setLoadingSlots(false);
      }
    };

    fetchSlots();
    return () => { cancelled = true; };
  }, [allowedDurations, meetingType, selectedDate, selectedDuration, slotsCache]);

  const availableSlots = useMemo(
    () => (selectedDuration ? (slotsByDuration[selectedDuration] ?? []) : []),
    [selectedDuration, slotsByDuration]
  );

  useEffect(() => {
    setSelectedTime((current) => {
      if (!current) return current;
      return availableSlots.includes(current) ? current : null;
    });
  }, [availableSlots]);

  useEffect(() => {
    if (!selectedTime) {
      setHasPickedTime(false);
    }
  }, [selectedTime]);

    // Poll for updates every 45 seconds (30s-1m range)
    useEffect(() => {
      const pollInterval = 45 * 1000; // 45 seconds

      const pollAvailability = async () => {
        try {
          const gridStart = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 0 });
          const dates = Array.from({ length: 42 }, (_, index) => addDays(gridStart, index));
          const futureDates = dates.filter((date) => !isBefore(date, today));

          if (futureDates.length === 0) return;

          // Fetch month availability
          const response = await fetch('/api/availability/slots/batch', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              meetingTypeId: meetingType.id,
              dates: futureDates.map((d) => format(d, 'yyyy-MM-dd')),
              duration: meetingType.duration,
            }),
          });

          if (!response.ok) return;

          const data = await response.json();
          const counts: Record<string, number> = data.counts ?? {};

          const entries = Object.fromEntries(
            futureDates.map((d) => {
              const dateStr = format(d, 'yyyy-MM-dd');
              return [monthKey(d), { slotCount: counts[dateStr] ?? 0, loading: false }];
            })
          );

          setMonthAvailability((prev) => ({ ...prev, ...entries }));
        } catch (error) {
          console.error('Polling error (month availability):', error);
        }
      };

      const pollSlots = async () => {
        if (!selectedDuration) return;

        try {
          const dates = Array.from({ length: 14 }, (_, i) =>
            format(addDays(today, i), 'yyyy-MM-dd')
          );

          const response = await fetch('/api/availability/slots/batch', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              meetingTypeId: meetingType.id,
              dates,
              duration: selectedDuration,
              durations: allowedDurations,
              includeSlots: true,
            }),
          });

          if (!response.ok) return;

          const data = await response.json();
          const batchSlots: Record<string, Record<string, string[]>> = data.slots ?? {};

          const cache: Record<string, Record<number, string[]>> = {};
          for (const [dateStr, durMap] of Object.entries(batchSlots)) {
            cache[dateStr] = {};
            for (const [durStr, times] of Object.entries(durMap as Record<string, string[]>)) {
              cache[dateStr][Number(durStr)] = times;
            }
          }

          setSlotsCache((prev) => ({ ...prev, ...cache }));

          const currentDateStr = format(selectedDate, 'yyyy-MM-dd');
          setSlotsByDuration((prev) => {
            const updated = { ...prev };
            for (const dur of allowedDurations) {
              updated[dur] = cache[currentDateStr]?.[dur] ?? prev[dur] ?? [];
            }
            return updated;
          });
        } catch (error) {
          console.error('Polling error (slots):', error);
        }
      };

      const poll = async () => {
        await pollAvailability();
        await pollSlots();
      };

      // Initial poll
      poll();

      // Set up interval
      const interval = setInterval(poll, pollInterval);

      return () => clearInterval(interval);
    }, [currentMonth, today, selectedDate, selectedDuration, meetingType, allowedDurations]);

  const slotEntries = useMemo(
    () =>
      availableSlots
        .map((time) => ({ time, minutes: parseTimeToMinutes(time) }))
        .sort((a, b) => a.minutes - b.minutes),
    [availableSlots]
  );
  const slotTimeline = useMemo(() => {
    const durationMinutes = selectedDuration ?? meetingType.duration ?? 30;
    const times = slotEntries.map((slot) => slot.minutes);
    const earliest = times[0] ?? 9 * 60;
    const latest = (times[times.length - 1] ?? 17 * 60) + durationMinutes;
    const startMinutes = Math.max(0, Math.floor((earliest - 30) / 30) * 30);
    const endMinutes = Math.min(24 * 60, Math.ceil((latest + 45) / 30) * 30);
    const startHour = Math.floor(startMinutes / 60);
    const endHour = Math.ceil(endMinutes / 60);
    const hours = Array.from({ length: endHour - startHour + 1 }, (_, index) => startHour + index);
    const totalMinutes = Math.max(60, endMinutes - startMinutes);

    return { durationMinutes, startMinutes, hours, totalMinutes };
  }, [meetingType.duration, selectedDuration, slotEntries]);

  const workflowStep = !hasPickedDate ? 1 : !hasPickedTime ? 2 : 3;
  const activeStep = activePanelOverride ?? workflowStep;
  const isMonthPanelActive = activeStep === 1;

  const selectedTimeMinutes = selectedTime ? parseTimeToMinutes(selectedTime) : null;
  const selectedEndMinutes =
    selectedTimeMinutes === null
      ? null
      : selectedTimeMinutes + (selectedDuration ?? meetingType.duration ?? 30);

  useEffect(() => {
    if (activePanelOverride === null) return;

    if (activePanelOverride > workflowStep && activePanelOverride > 1) {
      setActivePanelOverride(workflowStep);
    }
  }, [activePanelOverride, workflowStep]);

  const handleDateSelection = (date: Date) => {
    const dateKey = format(date, 'yyyy-MM-dd');
    track('booking_date_selected', {
      meetingTypeId: meetingType.id,
      slug: meetingType.slug,
      date: dateKey,
      timezone: localTimezone,
    });
    setSelectedDate(date);
    setCurrentMonth((month) => (isSameMonth(month, date) ? month : startOfMonth(date)));
    setHasSelectedDateInMonth(true);
    setSelectedTime(null);
    setHasPickedDate(true);
    setHasPickedTime(false);
    setActivePanelOverride(2);
  };

  const handleMonthNext = () => {
    if (!hasSelectedDateInMonth) return;
    setSelectedTime(null);
    setHasPickedDate(true);
    setHasPickedTime(false);
    setActivePanelOverride(2);
  };

  const handleBackToDate = () => {
    setActivePanelOverride(1);
  };

  const handleBackToTime = () => {
    setActivePanelOverride(2);
  };

  const handleTimeSelection = (time: string) => {
    const dateKey = format(selectedDate, 'yyyy-MM-dd');
    track('booking_time_slot_selected', {
      meetingTypeId: meetingType.id,
      slug: meetingType.slug,
      date: dateKey,
      time,
      duration: selectedDuration ?? meetingType.duration,
      timezone: localTimezone,
    });
    setSelectedTime(time);
    setHasPickedTime(true);
    setActivePanelOverride(3);
    const storageKey = `booking-funnel:slot:${meetingType.id}:${dateKey}:${time}`;
    if (!window.sessionStorage.getItem(storageKey)) {
      window.sessionStorage.setItem(storageKey, '1');
      void recordBookingFunnelEvent(meetingType.id, 'slot_selected', {
        slug: meetingType.slug,
        date: dateKey,
        time,
      });
    }
  };

  const handleDurationChange = (duration: number) => {
    track('booking_duration_selected', {
      meetingTypeId: meetingType.id,
      slug: meetingType.slug,
      duration,
    });
    setSelectedDuration(duration);
    setHasPickedTime(false);
    if (selectedTime && !(slotsByDuration[duration] ?? []).includes(selectedTime)) {
      setSelectedTime(null);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedTime) return;
    track('booking_create_started', {
      meetingTypeId: meetingType.id,
      slug: meetingType.slug,
      date: format(selectedDate, 'yyyy-MM-dd'),
      time: selectedTime,
      duration: selectedDuration ?? meetingType.duration,
      timezone: localTimezone,
      hasPhone: Boolean(formData.phone),
      hasNotes: Boolean(formData.notes),
    });
    setLoading(true);

    try {
      const [hours, minutes] = selectedTime.split(':').map(Number);
      const startTime = new Date(selectedDate);
      startTime.setHours(hours, minutes, 0, 0);

      const endTime = new Date(startTime);
      endTime.setMinutes(endTime.getMinutes() + (selectedDuration ?? meetingType.duration));

      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          meetingTypeId: meetingType.id,
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
          guestName: formData.name,
          guestEmail: formData.email,
          guestPhone: formData.phone || null,
          guestNotes: formData.notes || null,
          timezone: localTimezone,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 409) {
          track('booking_create_conflict', {
            meetingTypeId: meetingType.id,
            slug: meetingType.slug,
          });
          toast.error('This time slot is no longer available. Please select another time.');
          setSelectedTime(null);
          setHasPickedTime(false);
          return;
        }

        track('booking_create_failed', {
          meetingTypeId: meetingType.id,
          slug: meetingType.slug,
          status: response.status,
        });
        throw new Error(data.error || 'Failed to create booking');
      }

      track('booking_created', {
        bookingId: data.id,
        meetingTypeId: meetingType.id,
        slug: meetingType.slug,
        duration: selectedDuration ?? meetingType.duration,
        requiresCheckout: Boolean(data.checkoutUrl),
      });

      if (data.checkoutUrl) {
        track('booking_checkout_redirected', {
          bookingId: data.id,
          meetingTypeId: meetingType.id,
          slug: meetingType.slug,
        });
        window.location.href = data.checkoutUrl;
        return;
      }

      toast.success('Booking confirmed! Check your email for details.');
      router.push(`/booking-confirmed?id=${data.id}`);
    } catch (error) {
      track('booking_create_failed', {
        meetingTypeId: meetingType.id,
        slug: meetingType.slug,
        status: 'exception',
      });
      toast.error(error instanceof Error ? error.message : 'Failed to create booking');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`bg-grain relative min-h-screen overflow-visible [color-scheme:dark] ${backgroundStyle === 'aurora' ? 'booking-aurora-bg' : ''} ${backgroundStyle === 'minimal' ? 'bg-gray-950' : ''} ${backgroundStyle === 'solid' ? 'bg-gray-900' : ''} ${backgroundStyle === 'gradient' ? 'bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950' : ''}`}
      style={{ '--brand-color': brandColor, '--accent-color': accentColor } as React.CSSProperties}
    >
      <div className="pointer-events-none absolute inset-0">
        {backgroundStyle === 'aurora' && (
          <>
            <div className="absolute top-[-6%] left-[-8%] h-[28rem] w-[28rem] rounded-full blur-3xl" style={{ backgroundColor: `${brandColor}1a` }} />
            <div className="absolute top-[12%] right-[-10%] h-[24rem] w-[24rem] rounded-full blur-3xl" style={{ backgroundColor: `${accentColor}1a` }} />
            <div className="absolute bottom-[-10%] left-[18%] h-[30rem] w-[30rem] rounded-full bg-emerald-400/8 blur-3xl" />
          </>
        )}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_36%),linear-gradient(180deg,rgba(255,255,255,0.03),rgba(255,255,255,0))]" />
      </div>

      <section className="relative mx-auto max-w-[96rem] px-3 pt-6 pb-12 sm:px-6 sm:pt-13 sm:pb-20 lg:px-8">
        <div className="flex flex-col items-start justify-center gap-4 px-0 pb-4 md:px-4 xl:mx-auto xl:w-full xl:max-w-[90rem] xl:gap-5 xl:px-5 2xl:max-w-[96rem]">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mb-6 max-w-2xl px-1 sm:px-3 md:px-0 md:pl-6 xl:pl-14 2xl:pl-10"
          >
            {logoUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={logoUrl}
                alt="Logo"
                className="mb-5 h-12 w-auto max-w-[220px] object-contain"
              />
            )}
            <div className="flex items-center gap-3">
              {meetingType.user.image && (
                <img
                  src={meetingType.user.image}
                  alt={meetingType.user.name || ''}
                  className="h-10 w-10 rounded-full border border-white/20 object-cover"
                />
              )}
              <div>
                {meetingType.user.name && (
                  <div className="text-sm font-medium text-white/90">{meetingType.user.name}</div>
                )}
                <div className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/6 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.2em] text-white/68 uppercase backdrop-blur-xl">
                  <Sparkles className="h-3 w-3" style={{ color: brandColor }} />
                  {meetingType.name}
                </div>
              </div>
            </div>
            <h1 className="mt-5 text-3xl font-semibold tracking-tight text-balance text-white sm:text-4xl lg:text-[2.6rem] lg:leading-[1.08]">
              {headline || 'Pick a day, drag to a time, and lock the conversation in.'}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/72 sm:text-base sm:leading-7">
              {subheadline || 'Start with the month view, click into a day, then drag through the open daily calendar until the slot feels right. Live availability and booking confirmation stay wired to GrabbaTime.'}
            </p>
            <div className="mt-4 flex items-center gap-2">
              <svg className="h-3.5 w-3.5 text-white/50" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <select
                value={localTimezone}
                onChange={(e) => setLocalTimezone(e.target.value)}
                className="appearance-none border-none bg-transparent text-xs text-white/60 outline-none cursor-pointer hover:text-white/80"
              >
                {Intl.supportedValuesOf('timeZone').map((tz) => (
                  <option key={tz} value={tz} className="bg-zinc-900 text-white">
                    {tz.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>
          </motion.div>

          <div className="flex w-full flex-col items-center justify-start pt-8 sm:pt-12 md:flex-row md:items-start md:justify-start md:gap-0 md:pl-6 md:pt-4 xl:items-stretch xl:gap-5 xl:pl-14 2xl:gap-8 2xl:pl-10">
          <MonthPanel
            activeStep={activeStep}
            layoutMode={layoutMode}
            isMonthPanelActive={isMonthPanelActive}
            canGoNext={hasSelectedDateInMonth}
            currentMonth={currentMonth}
            setCurrentMonth={setCurrentMonth}
            selectedDate={hasPickedDate || hasSelectedDateInMonth ? selectedDate : null}
            today={today}
            monthAvailability={monthAvailability}
            onDateSelect={handleDateSelection}
            onNext={handleMonthNext}
            onPanelClick={() => setActivePanelOverride(1)}
          />

          <TimePanel
            meetingTypeId={meetingType.id}
            activeStep={activeStep}
            layoutMode={layoutMode}
            selectedDate={selectedDate}
            selectedTime={selectedTime}
            selectedDuration={selectedDuration}
            selectedTimeMinutes={selectedTimeMinutes}
            selectedEndMinutes={selectedEndMinutes}
            meetingTypeDuration={meetingType.duration}
            localTimezone={localTimezone}
            hasPickedDate={hasPickedDate}
            loadingSlots={loadingSlots}
            slotEntries={slotEntries}
            slotTimeline={slotTimeline}
            allowedDurations={allowedDurations}
            slotsByDuration={slotsByDuration}
            onBackToDate={handleBackToDate}
            onDurationChange={handleDurationChange}
            onTimeSelect={handleTimeSelection}
            onPanelClick={() => setActivePanelOverride(2)}
            setSelectedTime={setSelectedTime}
            setHasPickedTime={setHasPickedTime}
            setSelectedDuration={setSelectedDuration}
          />

          <BookingPanel
            activeStep={activeStep}
            layoutMode={layoutMode}
            selectedDate={selectedDate}
            selectedTime={selectedTime}
            selectedEndMinutes={selectedEndMinutes}
            localTimezone={localTimezone}
            hasPickedTime={hasPickedTime}
            loading={loading}
            formData={formData}
            setFormData={setFormData}
            requirePayment={meetingType.requirePayment}
            paymentAmount={meetingType.paymentAmount}
            paymentCurrency={meetingType.paymentCurrency}
            smsRemindersEnabled={meetingType.smsRemindersEnabled}
            onBackToTime={handleBackToTime}
            onPanelClick={() => setActivePanelOverride(3)}
            onSubmit={handleSubmit}
          />
          </div>
        </div>
      </section>

      {showPoweredBy && (
        <div className="relative pb-6 text-center">
          <span className="text-xs text-white/40">
            Powered by{' '}
            <Link href="/" className="underline hover:text-white/60 transition-colors">
              GrabbaTime
            </Link>
          </span>
        </div>
      )}
    </div>
  );
}
