'use client';

import { useEffect, useState, type FormEvent, type PointerEvent } from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { ClockPlus, Trash2 } from 'lucide-react';

const DAYS_OF_WEEK = [
  { label: 'Sunday', value: 0 },
  { label: 'Monday', value: 1 },
  { label: 'Tuesday', value: 2 },
  { label: 'Wednesday', value: 3 },
  { label: 'Thursday', value: 4 },
  { label: 'Friday', value: 5 },
  { label: 'Saturday', value: 6 },
];

const TIME_OPTIONS = Array.from({ length: 49 }, (_, i) => {
  const hour = Math.floor(i / 2);
  const minute = i % 2 === 0 ? '00' : '30';

  // Include a final 24:00 endpoint to represent the end of the day.
  if (hour === 24 && minute === '00') {
    return {
      value: '24:00',
      label: '12:00 AM',
    };
  }

  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  const period = hour < 12 ? 'AM' : 'PM';
  return {
    value: `${hour.toString().padStart(2, '0')}:${minute}`,
    label: `${displayHour}:${minute} ${period}`,
  };
});

const FALLBACK_TIMEZONES = [
  { label: 'UTC', value: 'UTC' },
  { label: 'America/New_York', value: 'America/New_York' },
  { label: 'America/Chicago', value: 'America/Chicago' },
  { label: 'America/Denver', value: 'America/Denver' },
  { label: 'America/Los_Angeles', value: 'America/Los_Angeles' },
  { label: 'Europe/London', value: 'Europe/London' },
  { label: 'Europe/Paris', value: 'Europe/Paris' },
  { label: 'Asia/Tokyo', value: 'Asia/Tokyo' },
  { label: 'Australia/Sydney', value: 'Australia/Sydney' },
];

const getTimezones = () => {
  try {
    const supported = (
      Intl as unknown as {
        supportedValuesOf?: (key: 'timeZone') => string[];
      }
    )?.supportedValuesOf?.('timeZone');
    if (!supported || supported.length === 0) return FALLBACK_TIMEZONES;
    return supported
      .slice()
      .sort((a, b) => a.localeCompare(b))
      .map((tz) => ({ label: tz, value: tz }));
  } catch {
    return FALLBACK_TIMEZONES;
  }
};

const TAILWIND_COLORS = [
  'slate',
  'gray',
  'zinc',
  'neutral',
  'stone',
  'red',
  'orange',
  'amber',
  'yellow',
  'lime',
  'green',
  'emerald',
  'teal',
  'cyan',
  'sky',
  'blue',
  'indigo',
  'violet',
  'purple',
  'fuchsia',
  'pink',
  'rose',
] as const;

const COLOR_TO_BLOCK_CLASS: Record<(typeof TAILWIND_COLORS)[number], string> = {
  slate: 'bg-slate-500/70',
  gray: 'bg-gray-500/70',
  zinc: 'bg-zinc-500/70',
  neutral: 'bg-neutral-500/70',
  stone: 'bg-stone-500/70',
  red: 'bg-red-500/70',
  orange: 'bg-orange-500/70',
  amber: 'bg-amber-500/70',
  yellow: 'bg-yellow-500/70',
  lime: 'bg-lime-500/70',
  green: 'bg-green-500/70',
  emerald: 'bg-emerald-500/70',
  teal: 'bg-teal-500/70',
  cyan: 'bg-cyan-500/70',
  sky: 'bg-sky-500/70',
  blue: 'bg-blue-500/70',
  indigo: 'bg-indigo-500/70',
  violet: 'bg-violet-500/70',
  purple: 'bg-purple-500/70',
  fuchsia: 'bg-fuchsia-500/70',
  pink: 'bg-pink-500/70',
  rose: 'bg-rose-500/70',
};

const COLOR_TO_SWATCH_CLASS: Record<(typeof TAILWIND_COLORS)[number], string> = {
  slate: 'bg-slate-500',
  gray: 'bg-gray-500',
  zinc: 'bg-zinc-500',
  neutral: 'bg-neutral-500',
  stone: 'bg-stone-500',
  red: 'bg-red-500',
  orange: 'bg-orange-500',
  amber: 'bg-amber-500',
  yellow: 'bg-yellow-500',
  lime: 'bg-lime-500',
  green: 'bg-green-500',
  emerald: 'bg-emerald-500',
  teal: 'bg-teal-500',
  cyan: 'bg-cyan-500',
  sky: 'bg-sky-500',
  blue: 'bg-blue-500',
  indigo: 'bg-indigo-500',
  violet: 'bg-violet-500',
  purple: 'bg-purple-500',
  fuchsia: 'bg-fuchsia-500',
  pink: 'bg-pink-500',
  rose: 'bg-rose-500',
};

const TIME_INDEX: Record<string, number> = Object.fromEntries(
  TIME_OPTIONS.map((t, idx) => [t.value, idx])
);

const BLOCK_COUNT = TIME_OPTIONS.length - 1;

interface TimeSlot {
  id: string;
  title?: string | null;
  color?: string | null;
  startTime: string;
  endTime: string;
}

interface DayAvailability {
  enabled: boolean;
  slots: TimeSlot[];
}

type WeeklyAvailability = Record<number, DayAvailability>;

interface AvailabilityFormProps {
  initialTimezone: string;
  initialAvailability: WeeklyAvailability;
}

const AVAILABILITY_MEMORY_KEY = 'grabbatime:availability-last-used';
const DEFAULT_DAY_SLOT: TimeSlot = {
  id: 'default-slot',
  title: null,
  color: 'violet',
  startTime: '09:00',
  endTime: '17:00',
};

export function AvailabilityForm({ initialTimezone, initialAvailability }: AvailabilityFormProps) {
  const [loading, setLoading] = useState(false);
  const [timezone, setTimezone] = useState(initialTimezone);
  const [availability, setAvailability] = useState<WeeklyAvailability>(initialAvailability);
  const [rememberedSlots, setRememberedSlots] = useState<Record<number, TimeSlot[]>>(() => {
    const initial: Record<number, TimeSlot[]> = {};
    for (const day of DAYS_OF_WEEK) {
      initial[day.value] = initialAvailability[day.value]?.slots ?? [];
    }
    return initial;
  });

  const [drag, setDrag] = useState<{
    dayIndex: number;
    startBlock: number;
    endBlock: number;
    pointerId: number;
  } | null>(null);

  const [resize, setResize] = useState<{
    dayIndex: number;
    slotId: string;
    edge: 'start' | 'end';
    pointerId: number;
  } | null>(null);

  const [hovered, setHovered] = useState<{
    dayIndex: number;
    blockIndex: number;
  } | null>(null);

  const [editor, setEditor] = useState<{
    dayIndex: number;
    slotId?: string;
    title: string;
    color: string | null;
    startTime: string;
    endTime: string;
  } | null>(null);

  const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(AVAILABILITY_MEMORY_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Record<string, TimeSlot[]>;

      setRememberedSlots((prev) => {
        const next = { ...prev };
        for (const day of DAYS_OF_WEEK) {
          const saved = parsed[String(day.value)];
          if (Array.isArray(saved) && saved.length > 0) {
            next[day.value] = saved;
          }
        }
        return next;
      });
    } catch {
      // Ignore malformed saved availability memory.
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(AVAILABILITY_MEMORY_KEY, JSON.stringify(rememberedSlots));
    } catch {
      // Ignore storage failures.
    }
  }, [rememberedSlots]);

  const getBlockIndexFromPointer = (e: PointerEvent<HTMLDivElement>, element: HTMLDivElement) => {
    const rect = element.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const width = rect.width || 1;
    const raw = Math.floor((x / width) * BLOCK_COUNT);
    return clamp(raw, 0, BLOCK_COUNT - 1);
  };

  const mergeSlots = (slots: TimeSlot[]): TimeSlot[] => {
    const ranges = slots
      .map((s) => ({
        id: s.id,
        title: s.title ?? null,
        color: s.color ?? null,
        start: TIME_INDEX[s.startTime],
        end: TIME_INDEX[s.endTime],
      }))
      .filter(
        (r) =>
          typeof r.start === 'number' &&
          typeof r.end === 'number' &&
          r.start >= 0 &&
          r.end >= 0 &&
          r.start < r.end
      )
      .sort((a, b) => a.start - b.start);

    const merged: Array<{
      id: string;
      title: string | null;
      color: string | null;
      start: number;
      end: number;
    }> = [];
    for (const r of ranges) {
      const last = merged[merged.length - 1];
      if (!last) {
        merged.push({ ...r });
        continue;
      }

      // Merge overlaps and adjacent blocks
      if (r.start <= last.end) {
        last.end = Math.max(last.end, r.end);
        // Keep title if compatible; otherwise drop
        if (last.title !== r.title) {
          if (!last.title) {
            last.title = r.title;
          } else if (r.title) {
            last.title = null;
          }
        }
        // Keep color if compatible; otherwise drop
        if (last.color !== r.color) {
          if (!last.color) {
            last.color = r.color;
          } else if (r.color) {
            last.color = null;
          }
        }
      } else {
        merged.push({ ...r });
      }
    }

    return merged
      .map((r) => ({
        id: r.id,
        title: r.title ?? null,
        color: r.color ?? null,
        startTime: TIME_OPTIONS[r.start]?.value,
        endTime: TIME_OPTIONS[r.end]?.value,
      }))
      .filter((s) => Boolean(s.startTime && s.endTime))
      .map((s) => ({
        id: s.id,
        title: s.title ?? null,
        color: s.color ?? null,
        startTime: s.startTime as string,
        endTime: s.endTime as string,
      }));
  };

  const applySlotsToDay = (dayIndex: number, slots: TimeSlot[]) => {
    const mergedSlots = mergeSlots(slots);

    setRememberedSlots((remembered) => ({
      ...remembered,
      [dayIndex]: mergedSlots,
    }));

    setAvailability((prev) => {
      const day = prev[dayIndex];
      return {
        ...prev,
        [dayIndex]: {
          ...day,
          enabled: true,
          slots: mergedSlots,
        },
      };
    });
  };

  const addSlotFromBlocks = (dayIndex: number, startBlock: number, endBlock: number) => {
    const start = Math.min(startBlock, endBlock);
    const end = Math.max(startBlock, endBlock);

    const startTime = TIME_OPTIONS[start]?.value;
    const endTime = TIME_OPTIONS[end + 1]?.value;
    if (!startTime || !endTime) return;

    const baseSlots = availability[dayIndex]?.slots ?? [];
    applySlotsToDay(dayIndex, [
      ...baseSlots,
      {
        id: `${Date.now()}`,
        title: null,
        color: 'violet',
        startTime,
        endTime,
      },
    ]);
  };

  const openEditSlotEditor = (dayIndex: number, slot: TimeSlot) => {
    setEditor({
      dayIndex,
      slotId: slot.id,
      title: slot.title ?? '',
      color: slot.color ?? 'violet',
      startTime: slot.startTime,
      endTime: slot.endTime,
    });
  };

  const openNewSlotEditor = (dayIndex: number) => {
    const newSlot: TimeSlot = {
      id: Date.now().toString(),
      title: null,
      color: 'violet',
      startTime: '09:00',
      endTime: '17:00',
    };

    const baseSlots = availability[dayIndex]?.slots ?? [];
    applySlotsToDay(dayIndex, [...baseSlots, newSlot]);
    openEditSlotEditor(dayIndex, newSlot);
  };

  const buildEffectiveAvailability = (
    baseAvailability: WeeklyAvailability,
    activeEditor: typeof editor
  ): WeeklyAvailability => {
    if (!activeEditor) return baseAvailability;

    const dayIndex = activeEditor.dayIndex;
    const existingDay = baseAvailability[dayIndex];
    if (!existingDay) return baseAvailability;
    if (!existingDay.enabled) return baseAvailability;

    const slotFromEditor: TimeSlot = {
      id: activeEditor.slotId ?? '__editor__',
      title: activeEditor.title.trim() || null,
      color: activeEditor.color || null,
      startTime: activeEditor.startTime,
      endTime: activeEditor.endTime,
    };

    const nextSlots = activeEditor.slotId
      ? existingDay.slots.map((slot) => (slot.id === activeEditor.slotId ? slotFromEditor : slot))
      : [...existingDay.slots, slotFromEditor];

    return {
      ...baseAvailability,
      [dayIndex]: {
        ...existingDay,
        enabled: true,
        slots: mergeSlots(nextSlots),
      },
    };
  };

  const upsertSlotFromEditor = () => {
    if (!editor) return;

    const startIdx = TIME_INDEX[editor.startTime];
    const endIdx = TIME_INDEX[editor.endTime];
    if (typeof startIdx !== 'number' || typeof endIdx !== 'number' || endIdx <= startIdx) {
      toast.error('End time must be after start time');
      return;
    }

    const dayIndex = editor.dayIndex;
    const currentSlots = availability[dayIndex]?.slots ?? [];
    const next: TimeSlot[] = editor.slotId
      ? currentSlots.map((s) =>
          s.id === editor.slotId
            ? {
                ...s,
                title: editor.title.trim() || null,
                color: editor.color || null,
                startTime: editor.startTime,
                endTime: editor.endTime,
              }
            : s
        )
      : [
          ...currentSlots,
          {
            id: Date.now().toString(),
            title: editor.title.trim() || null,
            color: editor.color || null,
            startTime: editor.startTime,
            endTime: editor.endTime,
          },
        ];

    applySlotsToDay(dayIndex, next);

    setEditor(null);
  };

  const _getHoverLabelForBlock = (dayIndex: number, blockIndex: number) => {
    const day = availability[dayIndex];
    const blockTimeLabel = TIME_OPTIONS[blockIndex]?.label;
    if (!day?.enabled) return blockTimeLabel;

    const slotsForLabel: TimeSlot[] = (() => {
      if (!editor || editor.dayIndex !== dayIndex) return day.slots;
      const preview: TimeSlot = {
        id: editor.slotId ?? '__preview__',
        title: editor.title.trim() || null,
        color: editor.color || null,
        startTime: editor.startTime,
        endTime: editor.endTime,
      };
      const withoutEdited = editor.slotId
        ? day.slots.filter((s) => s.id !== editor.slotId)
        : day.slots;
      return [...withoutEdited, preview];
    })();

    const slot = slotsForLabel.find((s) => {
      const sStart = TIME_INDEX[s.startTime];
      const sEnd = TIME_INDEX[s.endTime];
      return typeof sStart === 'number' && typeof sEnd === 'number'
        ? blockIndex >= sStart && blockIndex < sEnd
        : false;
    });

    if (!slot) return blockTimeLabel;

    if (slot.title?.trim()) return slot.title;
    return `${slot.startTime}–${slot.endTime}`;
  };

  const formatTimeRange = (startTime: string, endTime: string) => {
    const s = TIME_INDEX[startTime];
    const e = TIME_INDEX[endTime];
    const startLabel = typeof s === 'number' ? TIME_OPTIONS[s]?.label : undefined;
    const endLabel = typeof e === 'number' ? TIME_OPTIONS[e]?.label : undefined;
    return startLabel && endLabel ? `${startLabel} – ${endLabel}` : `${startTime}–${endTime}`;
  };

  const getSlotAtBlock = (dayIndex: number, blockIndex: number) => {
    const day = availability[dayIndex];
    if (!day?.enabled) return null;

    const slots: TimeSlot[] = (() => {
      if (!editor || editor.dayIndex !== dayIndex) return day.slots;
      const preview: TimeSlot = {
        id: editor.slotId ?? '__preview__',
        title: editor.title.trim() || null,
        color: editor.color || null,
        startTime: editor.startTime,
        endTime: editor.endTime,
      };
      const withoutEdited = editor.slotId
        ? day.slots.filter((s) => s.id !== editor.slotId)
        : day.slots;
      return [...withoutEdited, preview];
    })();

    return (
      slots.find((s) => {
        const sStart = TIME_INDEX[s.startTime];
        const sEnd = TIME_INDEX[s.endTime];
        return typeof sStart === 'number' && typeof sEnd === 'number'
          ? blockIndex >= sStart && blockIndex < sEnd
          : false;
      }) ?? null
    );
  };

  const deleteSlotFromEditor = () => {
    if (!editor?.slotId) return;
    setAvailability((prev) => {
      const day = prev[editor.dayIndex];
      const nextSlots = day.slots.filter((s) => s.id !== editor.slotId);
      if (nextSlots.length > 0) {
        setRememberedSlots((remembered) => ({
          ...remembered,
          [editor.dayIndex]: nextSlots,
        }));
      }
      return {
        ...prev,
        [editor.dayIndex]: {
          ...day,
          slots: nextSlots,
        },
      };
    });
    setEditor(null);
  };

  const toggleDay = (dayIndex: number) => {
    if (editor?.dayIndex === dayIndex) {
      setEditor(null);
    }

    setAvailability((prev) => {
      const day = prev[dayIndex];
      const enabling = !day.enabled;
      const fallbackSlots =
        rememberedSlots[dayIndex]?.length > 0
          ? rememberedSlots[dayIndex]
          : [
              {
                ...DEFAULT_DAY_SLOT,
                id: `${dayIndex}-default`,
              },
            ];

      if (!enabling && day.slots.length > 0) {
        setRememberedSlots((remembered) => ({
          ...remembered,
          [dayIndex]: day.slots,
        }));
      }

      return {
        ...prev,
        [dayIndex]: {
          ...day,
          enabled: enabling,
          slots: enabling
            ? day.slots.length === 0
              ? fallbackSlots
              : day.slots
            : [],
        },
      };
    });
  };

  const addTimeSlot = (dayIndex: number) => {
    openNewSlotEditor(dayIndex);
  };

  const _removeTimeSlot = (dayIndex: number, slotId: string) => {
    setAvailability({
      ...availability,
      [dayIndex]: {
        ...availability[dayIndex],
        slots: availability[dayIndex].slots.filter((slot) => slot.id !== slotId),
      },
    });
  };

  const _updateTimeSlot = (
    dayIndex: number,
    slotId: string,
    field: 'startTime' | 'endTime',
    value: string
  ) => {
    setAvailability({
      ...availability,
      [dayIndex]: {
        ...availability[dayIndex],
        slots: availability[dayIndex].slots.map((slot) =>
          slot.id === slotId ? { ...slot, [field]: value } : slot
        ),
      },
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const effectiveAvailability = buildEffectiveAvailability(availability, editor);
      const rules: Record<
        string,
        {
          enabled: boolean;
          slots: {
            title?: string | null;
            color?: string | null;
            startTime: string;
            endTime: string;
          }[];
        }
      > = {};
      for (const [dayIndex, dayData] of Object.entries(effectiveAvailability)) {
        rules[dayIndex] = {
          enabled: dayData.enabled,
          slots: dayData.slots.map((s) => ({
            title: s.title ?? null,
            color: s.color ?? null,
            startTime: s.startTime,
            endTime: s.endTime,
          })),
        };
      }

      const response = await fetch('/api/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ timezone, rules }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to save');
      }

      setAvailability(effectiveAvailability);
      if (editor) {
        setRememberedSlots((remembered) => ({
          ...remembered,
          [editor.dayIndex]: effectiveAvailability[editor.dayIndex].slots,
        }));
        setEditor(null);
      }
      toast.success('Availability updated successfully!');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update availability');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Timezone Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Timezone</CardTitle>
          <CardDescription>Your availability will be displayed in this timezone</CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={timezone} onValueChange={setTimezone} disabled={loading}>
            <SelectTrigger className="w-full max-w-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {getTimezones().map((tz) => (
                <SelectItem key={tz.value} value={tz.value}>
                  {tz.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Weekly Schedule */}
      <Card>
        <CardHeader>
          <CardTitle>Weekly Hours</CardTitle>
          <CardDescription>Set your available hours for each day of the week</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground text-xs">
            Click and drag on the timeline to create availability
          </p>
          <div className="divide-y rounded-lg border bg-black/5 backdrop-blur-sm dark:bg-black/15">
            {DAYS_OF_WEEK.map((day) => (
              <div key={day.value} className="group space-y-3 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={availability[day.value].enabled}
                      onCheckedChange={() => toggleDay(day.value)}
                      disabled={loading}
                    />
                    <Label className="text-base font-medium">{day.label}</Label>
                  </div>
                  {availability[day.value].enabled && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-7 gap-1.5 px-2 opacity-0 transition-opacity group-hover:opacity-100"
                      onClick={() => addTimeSlot(day.value)}
                      disabled={loading}
                    >
                      <ClockPlus className="h-4 w-4" />
                      <span className="text-xs font-medium">Add event</span>
                    </Button>
                  )}
                </div>

                <div>
                  <PopoverPrimitive.Root
                    open={editor?.dayIndex === day.value}
                    onOpenChange={(open) => {
                      if (!open) setEditor(null);
                    }}
                  >
                    <PopoverPrimitive.Anchor asChild>
                      <div className="relative">
                        {(() => {
                          const isDragging = Boolean(drag && drag.dayIndex === day.value);
                          const hasHover = Boolean(hovered && hovered.dayIndex === day.value);
                          if (!isDragging && !hasHover) return null;

                          const hoverSlot = hasHover
                            ? getSlotAtBlock(day.value, hovered!.blockIndex)
                            : null;

                          const centerPercent = isDragging
                            ? (() => {
                                const start = Math.min(drag!.startBlock, drag!.endBlock);
                                const end = Math.max(drag!.startBlock, drag!.endBlock);
                                return ((start + end + 1) / 2 / BLOCK_COUNT) * 100;
                              })()
                            : (() => {
                                if (hoverSlot) {
                                  const s = TIME_INDEX[hoverSlot.startTime];
                                  const e = TIME_INDEX[hoverSlot.endTime];
                                  if (typeof s === 'number' && typeof e === 'number') {
                                    return ((s + e) / 2 / BLOCK_COUNT) * 100;
                                  }
                                }
                                return ((hovered!.blockIndex + 0.5) / BLOCK_COUNT) * 100;
                              })();

                          const dragLabel = isDragging
                            ? (() => {
                                const start = Math.min(drag!.startBlock, drag!.endBlock);
                                const end = Math.max(drag!.startBlock, drag!.endBlock);
                                const startLabel = TIME_OPTIONS[start]?.label;
                                const endLabel = TIME_OPTIONS[end + 1]?.label;
                                return startLabel && endLabel ? `${startLabel} – ${endLabel}` : '';
                              })()
                            : '';

                          const hoverTimeLabel = hasHover
                            ? TIME_OPTIONS[hovered!.blockIndex]?.label || ''
                            : '';

                          const hoverRangeLabel = hoverSlot
                            ? formatTimeRange(hoverSlot.startTime, hoverSlot.endTime)
                            : '';

                          const hoverTitle = hoverSlot
                            ? hoverSlot.title?.trim()
                              ? hoverSlot.title
                              : 'Available'
                            : '';

                          if (!isDragging && !hoverTimeLabel) return null;

                          return (
                            <div
                              className="bg-popover/80 text-popover-foreground animate-in fade-in zoom-in-95 pointer-events-none absolute -top-11 z-10 w-max max-w-[260px] rounded-lg border px-3 py-2 shadow-2xl backdrop-blur-md duration-150"
                              style={{
                                left: `${Math.min(98, Math.max(2, centerPercent))}%`,
                                transform: 'translateX(-50%)',
                              }}
                            >
                              {isDragging ? (
                                <div className="space-y-0.5">
                                  <div className="text-[11px] font-medium">Selecting</div>
                                  <div className="text-muted-foreground text-[11px]">
                                    {dragLabel}
                                  </div>
                                </div>
                              ) : hoverSlot ? (
                                <div className="space-y-0.5">
                                  <div className="truncate text-[11px] font-medium">
                                    {hoverTitle}
                                  </div>
                                  <div className="text-muted-foreground text-[11px]">
                                    {hoverRangeLabel}
                                  </div>
                                </div>
                              ) : (
                                <div className="text-[11px] font-medium">{hoverTimeLabel}</div>
                              )}
                            </div>
                          );
                        })()}

                        <div
                          className={`grid h-7 w-full overflow-hidden rounded-md border select-none ${
                            availability[day.value].enabled
                              ? 'cursor-crosshair touch-none'
                              : 'cursor-not-allowed opacity-50'
                          }`}
                          style={{ gridTemplateColumns: `repeat(${BLOCK_COUNT}, minmax(0, 1fr))` }}
                          onPointerMove={(e) => {
                            const el = e.currentTarget;
                            const idx = getBlockIndexFromPointer(e, el);
                            setHovered({ dayIndex: day.value, blockIndex: idx });

                            if (
                              resize &&
                              resize.dayIndex === day.value &&
                              resize.pointerId === e.pointerId
                            ) {
                              setEditor((prev) => {
                                if (!prev) return prev;
                                if (prev.dayIndex !== day.value) return prev;
                                if (prev.slotId !== resize.slotId) return prev;

                                const currentStartIdx = TIME_INDEX[prev.startTime];
                                const currentEndIdx = TIME_INDEX[prev.endTime];
                                if (
                                  typeof currentStartIdx !== 'number' ||
                                  typeof currentEndIdx !== 'number'
                                ) {
                                  return prev;
                                }

                                if (resize.edge === 'start') {
                                  const nextStartIdx = Math.min(idx, currentEndIdx - 1);
                                  const nextStart = TIME_OPTIONS[nextStartIdx]?.value;
                                  if (!nextStart) return prev;
                                  return { ...prev, startTime: nextStart };
                                }

                                const nextEndIdx = Math.max(idx + 1, currentStartIdx + 1);
                                const nextEnd = TIME_OPTIONS[nextEndIdx]?.value;
                                if (!nextEnd) return prev;
                                return { ...prev, endTime: nextEnd };
                              });
                              return;
                            }

                            if (!drag) return;
                            if (drag.dayIndex !== day.value) return;
                            if (drag.pointerId !== e.pointerId) return;

                            setDrag({ ...drag, endBlock: idx });
                          }}
                          onPointerLeave={() => {
                            setHovered((prev) => (prev?.dayIndex === day.value ? null : prev));
                          }}
                          onPointerDown={(e) => {
                            if (loading) return;
                            if (!availability[day.value].enabled) {
                              toast.error('Enable this day to add hours');
                              return;
                            }

                            const el = e.currentTarget;
                            const idx = getBlockIndexFromPointer(e, el);

                            const clickedSlot = availability[day.value].slots.find((s) => {
                              const sStart = TIME_INDEX[s.startTime];
                              const sEnd = TIME_INDEX[s.endTime];
                              return typeof sStart === 'number' && typeof sEnd === 'number'
                                ? idx >= sStart && idx < sEnd
                                : false;
                            });

                            if (clickedSlot) {
                              const rect = el.getBoundingClientRect();
                              const x = e.clientX - rect.left;
                              const startIdx = TIME_INDEX[clickedSlot.startTime];
                              const endIdx = TIME_INDEX[clickedSlot.endTime];
                              if (typeof startIdx === 'number' && typeof endIdx === 'number') {
                                const blockWidth = rect.width / BLOCK_COUNT;
                                const startPx = startIdx * blockWidth;
                                const endPx = endIdx * blockWidth;
                                const threshold = 6;
                                const edge =
                                  Math.abs(x - startPx) <= threshold
                                    ? 'start'
                                    : Math.abs(x - endPx) <= threshold
                                      ? 'end'
                                      : null;
                                if (edge) {
                                  openEditSlotEditor(day.value, clickedSlot);
                                  el.setPointerCapture(e.pointerId);
                                  setResize({
                                    dayIndex: day.value,
                                    slotId: clickedSlot.id,
                                    edge,
                                    pointerId: e.pointerId,
                                  });
                                  return;
                                }
                              }

                              openEditSlotEditor(day.value, clickedSlot);
                              return;
                            }

                            el.setPointerCapture(e.pointerId);
                            setDrag({
                              dayIndex: day.value,
                              startBlock: idx,
                              endBlock: idx,
                              pointerId: e.pointerId,
                            });
                          }}
                          onPointerUp={(e) => {
                            if (
                              resize &&
                              resize.dayIndex === day.value &&
                              resize.pointerId === e.pointerId
                            ) {
                              setResize(null);
                              return;
                            }
                            if (!drag) return;
                            if (drag.dayIndex !== day.value) return;
                            if (drag.pointerId !== e.pointerId) return;

                            addSlotFromBlocks(day.value, drag.startBlock, drag.endBlock);
                            setDrag(null);
                          }}
                          onPointerCancel={() => {
                            setDrag(null);
                            setResize(null);
                          }}
                        >
                          {(() => {
                            const baseSlots = availability[day.value].slots;
                            const slotsForRender: TimeSlot[] = (() => {
                              if (!editor || editor.dayIndex !== day.value) return baseSlots;
                              const preview: TimeSlot = {
                                id: editor.slotId ?? '__preview__',
                                title: editor.title.trim() || null,
                                color: editor.color || null,
                                startTime: editor.startTime,
                                endTime: editor.endTime,
                              };
                              const withoutEdited = editor.slotId
                                ? baseSlots.filter((s) => s.id !== editor.slotId)
                                : baseSlots;
                              return [...withoutEdited, preview];
                            })();

                            const slotByBlock = new Map<number, TimeSlot>();
                            for (const slot of slotsForRender) {
                              const start = TIME_INDEX[slot.startTime];
                              const end = TIME_INDEX[slot.endTime];
                              if (typeof start !== 'number' || typeof end !== 'number') continue;
                              for (let b = start; b < end; b++) {
                                // Later slots (like the editor preview) should win.
                                slotByBlock.set(b, slot);
                              }
                            }

                            const selectingFromDrag =
                              drag && drag.dayIndex === day.value
                                ? {
                                    start: Math.min(drag.startBlock, drag.endBlock),
                                    end: Math.max(drag.startBlock, drag.endBlock),
                                  }
                                : null;

                            const selectingFromEditor =
                              editor && editor.dayIndex === day.value
                                ? (() => {
                                    const s = TIME_INDEX[editor.startTime];
                                    const e2 = TIME_INDEX[editor.endTime];
                                    if (typeof s !== 'number' || typeof e2 !== 'number')
                                      return null;
                                    return { start: s, end: e2 - 1 };
                                  })()
                                : null;

                            const selecting = selectingFromDrag ?? selectingFromEditor;

                            return Array.from({ length: BLOCK_COUNT }, (_, i) => {
                              const blockSlot = slotByBlock.get(i);
                              const isSelected = selecting
                                ? i >= selecting.start && i <= selecting.end
                                : false;
                              const isOn = Boolean(blockSlot);
                              const base = 'border-r last:border-r-0';
                              const rawColor = (blockSlot?.color ?? 'violet') as string;
                              const slotColor = (
                                rawColor in COLOR_TO_BLOCK_CLASS ? rawColor : 'violet'
                              ) as (typeof TAILWIND_COLORS)[number];
                              const bg = isOn
                                ? COLOR_TO_BLOCK_CLASS[slotColor]
                                : isSelected
                                  ? 'bg-violet-200 dark:bg-violet-500/30'
                                  : 'bg-muted/30';
                              const ring = isSelected && isOn ? 'ring-1 ring-violet-500/40' : '';

                              const startIdx = blockSlot
                                ? TIME_INDEX[blockSlot.startTime]
                                : undefined;
                              const endIdx = blockSlot ? TIME_INDEX[blockSlot.endTime] : undefined;
                              const isStartEdge =
                                isOn && typeof startIdx === 'number' ? i === startIdx : false;
                              const isEndEdge =
                                isOn && typeof endIdx === 'number' ? i === endIdx - 1 : false;
                              const isResizingThis =
                                Boolean(
                                  resize &&
                                    resize.dayIndex === day.value &&
                                    blockSlot &&
                                    resize.slotId === blockSlot.id
                                ) ||
                                Boolean(
                                  editor &&
                                    editor.dayIndex === day.value &&
                                    blockSlot &&
                                    editor.slotId === blockSlot.id
                                );
                              const showHandles =
                                isOn &&
                                (isResizingThis || hovered?.dayIndex === day.value || isSelected);
                              const cursor = isStartEdge || isEndEdge ? 'cursor-ew-resize' : '';

                              const hoverLabel = blockSlot
                                ? blockSlot.title?.trim()
                                  ? blockSlot.title
                                  : `${blockSlot.startTime}–${blockSlot.endTime}`
                                : TIME_OPTIONS[i]?.label;

                              return (
                                <div
                                  key={i}
                                  title={hoverLabel}
                                  className={`${base} ${bg} ${ring} ${cursor} relative`}
                                >
                                  {isStartEdge && showHandles ? (
                                    <span className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-white/35 dark:bg-white/20" />
                                  ) : null}
                                  {isEndEdge && showHandles ? (
                                    <span className="pointer-events-none absolute inset-y-0 right-0 w-[3px] bg-white/35 dark:bg-white/20" />
                                  ) : null}
                                </div>
                              );
                            });
                          })()}
                        </div>
                      </div>
                    </PopoverPrimitive.Anchor>

                    <PopoverPrimitive.Portal>
                      <PopoverPrimitive.Content
                        align="start"
                        side="bottom"
                        sideOffset={8}
                        onInteractOutside={(e) => {
                          const target = e.target as HTMLElement | null;
                          if (target?.closest?.('[data-grabbatime-select-content]')) {
                            e.preventDefault();
                          }
                        }}
                        className="bg-popover/80 text-popover-foreground z-50 w-[360px] rounded-md border p-4 shadow-[0_24px_80px_-20px_rgba(0,0,0,0.65)] backdrop-blur-lg"
                      >
                        <div className="space-y-3">
                          <div className="space-y-1">
                            <Label>Internal label</Label>
                            <Input
                              value={editor?.title ?? ''}
                              onChange={(e) =>
                                setEditor((prev) =>
                                  prev ? { ...prev, title: e.target.value } : prev
                                )
                              }
                              placeholder="e.g., Lunch, Focus time"
                            />
                            <p className="text-muted-foreground text-xs">
                              Not shown on public booking page
                            </p>
                          </div>

                          <div className="space-y-1">
                            <Label>Color</Label>
                            <Select
                              value={(editor?.color ?? 'violet') as string}
                              onValueChange={(value) =>
                                setEditor((prev) => (prev ? { ...prev, color: value } : prev))
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {TAILWIND_COLORS.map((c) => (
                                  <SelectItem key={c} value={c}>
                                    <div className="flex items-center gap-2">
                                      <span
                                        className={`h-3 w-3 rounded-full ${
                                          COLOR_TO_SWATCH_CLASS[c]
                                        }`}
                                      />
                                      <span className="capitalize">{c}</span>
                                    </div>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <Label>Start</Label>
                              <Select
                                value={editor?.startTime}
                                onValueChange={(value) =>
                                  setEditor((prev) => (prev ? { ...prev, startTime: value } : prev))
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {TIME_OPTIONS.slice(0, -1).map((time) => (
                                    <SelectItem key={time.value} value={time.value}>
                                      {time.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-1">
                              <Label>End</Label>
                              <Select
                                value={editor?.endTime}
                                onValueChange={(value) =>
                                  setEditor((prev) => (prev ? { ...prev, endTime: value } : prev))
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {TIME_OPTIONS.map((time) => (
                                    <SelectItem key={time.value} value={time.value}>
                                      {time.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <div>
                              {editor?.slotId ? (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  className="text-destructive hover:text-destructive"
                                  onClick={deleteSlotFromEditor}
                                >
                                  <Trash2 className="h-4 w-4" />
                                  Delete
                                </Button>
                              ) : null}
                            </div>
                            <div className="flex gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEditor(null)}
                              >
                                Cancel
                              </Button>
                              <Button type="button" onClick={upsertSlotFromEditor}>
                                Save
                              </Button>
                            </div>
                          </div>
                        </div>
                      </PopoverPrimitive.Content>
                    </PopoverPrimitive.Portal>
                  </PopoverPrimitive.Root>
                  <div className="text-muted-foreground mt-1 grid grid-cols-5 text-[10px] leading-none">
                    <span className="text-left">12a</span>
                    <span className="text-center">6a</span>
                    <span className="text-center">12p</span>
                    <span className="text-center">6p</span>
                    <span className="text-right">12a</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" disabled={loading}>
          {loading ? 'Saving...' : 'Save Availability'}
        </Button>
      </div>
    </form>
  );
}
