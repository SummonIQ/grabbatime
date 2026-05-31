import {
  addDays,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import type { DayCell } from './types';

export type PanelLayoutMode = 'stacked' | 'spread';

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function monthKey(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function buildMonthCells(
  month: Date,
  selectedDate: Date | null,
  today: Date,
  availability: Record<string, { slotCount: number; loading: boolean }>
): DayCell[] {
  const gridStart = startOfWeek(startOfMonth(month), { weekStartsOn: 0 });
  return Array.from({ length: 42 }, (_, index) => {
    const date = addDays(gridStart, index);
    const key = monthKey(date);
    const dayAvailability = availability[key];

    return {
      date,
      inMonth: isSameMonth(date, month),
      isToday: isSameDay(date, today),
      isSelected: selectedDate ? isSameDay(date, selectedDate) : false,
      slotCount: dayAvailability?.slotCount ?? 0,
      loading: dayAvailability?.loading ?? false,
    };
  });
}

export function getPanelDepth(activeStep: number, panel: number) {
  const stackedDepths: Record<number, Record<number, number>> = {
    1: { 1: 70, 2: 46, 3: 24 },
    2: { 1: 44, 2: 72, 3: 28 },
    3: { 1: 32, 2: 48, 3: 74 },
  };

  if (stackedDepths[activeStep]?.[panel]) {
    return stackedDepths[activeStep][panel];
  }

  if (activeStep === panel) return 30;
  if (panel === 2) return 20;
  return 10;
}

export function getPanelScale(
  activeStep: number,
  panel: number,
  layoutMode: PanelLayoutMode = 'spread'
) {
  if (layoutMode === 'stacked') {
    if (activeStep === panel) return 1;
    if (Math.abs(activeStep - panel) === 1) return 0.91;
    return 0.85;
  }

  if (activeStep === panel) return 1.12;
  if (Math.abs(activeStep - panel) === 1) return 0.9;
  return 0.73;
}

export function getPanelOpacity(
  activeStep: number,
  panel: number,
  layoutMode: PanelLayoutMode = 'spread'
) {
  if (layoutMode === 'stacked') {
    if (activeStep === panel) return 1;
    if (Math.abs(activeStep - panel) === 1) return 0.72;
    return 0.5;
  }

  if (activeStep === panel) return 1;
  if (Math.abs(activeStep - panel) === 2) return 0.35;
  if (panel === 2) return 0.72;
  return 0.55;
}

export function getPanelY(
  activeStep: number,
  panel: number,
  layoutMode: PanelLayoutMode = 'spread'
) {
  if (layoutMode === 'stacked') {
    const stackedOffsets: Record<number, Record<number, number>> = {
      1: { 1: -18, 2: 50, 3: 64 },
      2: { 1: -8, 2: 40, 3: 64 },
      3: { 1: -12, 2: 24, 3: 50 },
    };

    return stackedOffsets[activeStep]?.[panel] ?? 0;
  }

  const diff = Math.abs(activeStep - panel);
  if (diff === 0) return 0;
  if (diff === 1) return 8;
  return 24;
}

export function timeStringFromMinutes(totalMinutes: number) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}
