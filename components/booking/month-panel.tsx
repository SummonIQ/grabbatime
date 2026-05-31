'use client';

import { useEffect, useMemo, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { addDays, addMonths, format, isBefore, isSameDay, startOfMonth, startOfWeek } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { cn } from '@/lib/utils';
import { DAY_NAMES } from './types';
import {
  monthKey,
  getPanelDepth,
  type PanelLayoutMode,
  getPanelOpacity,
  getPanelScale,
  getPanelY,
} from './panel-helpers';

interface MonthPanelProps {
  activeStep: number;
  layoutMode: PanelLayoutMode;
  isMonthPanelActive: boolean;
  canGoNext: boolean;
  currentMonth: Date;
  setCurrentMonth: (updater: (month: Date) => Date) => void;
  selectedDate: Date | null;
  today: Date;
  monthAvailability: Record<string, { slotCount: number; loading: boolean }>;
  onDateSelect: (date: Date) => void;
  onNext: () => void;
  onPanelClick: () => void;
}

export function MonthPanel({
  activeStep,
  layoutMode,
  isMonthPanelActive,
  canGoNext,
  currentMonth,
  setCurrentMonth,
  selectedDate,
  today,
  monthAvailability,
  onDateSelect,
  onNext,
  onPanelClick,
}: MonthPanelProps) {
  const prefersReducedMotion = useReducedMotion();
  const isFooterVisible = isMonthPanelActive;
  const shouldCompactWhenTimeActive = layoutMode === 'spread' && activeStep === 2;
  const shouldMirrorWhenTimeActive = layoutMode === 'spread' && activeStep === 2;
  const shouldMirrorWhenBookingActive = layoutMode === 'spread' && activeStep === 3;
  const monthPanelY =
    shouldMirrorWhenBookingActive
      ? getPanelY(activeStep, 1, layoutMode) + 12
      : getPanelY(activeStep, 1, layoutMode) + (shouldCompactWhenTimeActive ? 14 : 0) + (isMonthPanelActive ? 0 : 3);

  const monthDirectionRef = useRef(1);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const didInitialPositionRef = useRef(false);
  const firstDisplayMonth = useMemo(() => startOfMonth(addMonths(today, -1)), [today]);

  const calendarDays = useMemo(() => {
    const items: Array<{ date: Date; key: string; isFirstOfMonth: boolean; isFirstDisplayedMonth: boolean }> = [];

    const lastMonth = addMonths(firstDisplayMonth, 6);
    const lastDayOfRange = new Date(lastMonth.getFullYear(), lastMonth.getMonth() + 1, 0);
    const gridStart = startOfWeek(firstDisplayMonth, { weekStartsOn: 0 });
    const gridEnd = addDays(startOfWeek(lastDayOfRange, { weekStartsOn: 0 }), 6);

    let current = new Date(gridStart);

    while (current <= gridEnd) {
      const isFirst = current.getDate() === 1 && !isBefore(current, firstDisplayMonth);
      const isFirstMonth = current.getMonth() === firstDisplayMonth.getMonth() && current.getFullYear() === firstDisplayMonth.getFullYear();
      items.push({
        date: new Date(current),
        key: format(current, 'yyyy-MM-dd'),
        isFirstOfMonth: isFirst,
        isFirstDisplayedMonth: isFirstMonth,
      });
      current = addDays(current, 1);
    }

    return items;
  }, [firstDisplayMonth]);

  // Track visible month from scroll position and sync to header
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const containerRect = container.getBoundingClientRect();
      const monthFirstCells = container.querySelectorAll<HTMLElement>('button[data-month-first]');
      const threshold = containerRect.top + containerRect.height * 0.45;
      let activeMonth: string | null = null;

      for (const cell of monthFirstCells) {
        const cellRect = cell.getBoundingClientRect();
        const mk = cell.getAttribute('data-month-first')!.substring(0, 7);
        if (cellRect.top <= threshold) {
          activeMonth = mk;
        }
      }

      if (!activeMonth) {
        activeMonth = format(firstDisplayMonth, 'yyyy-MM');
      }

      const [y, m] = activeMonth.split('-').map(Number);
      const newMonth = new Date(y, m - 1, 1);
      setCurrentMonth((prev) => {
        if (prev.getTime() === newMonth.getTime()) return prev;
        const dir = newMonth.getTime() > prev.getTime() ? 1 : -1;
        monthDirectionRef.current = dir;
        return newMonth;
      });
    };

    if (!didInitialPositionRef.current) {
      const target = container.querySelector<HTMLElement>(
        `[data-month-first="${format(currentMonth, 'yyyy-MM-dd')}"]`
      );
      if (target) {
        const desiredTopOffset = container.clientHeight * 0.45;
        container.scrollTop = Math.max(0, target.offsetTop - desiredTopOffset);
      }
      didInitialPositionRef.current = true;
      requestAnimationFrame(handleScroll);
    } else {
      handleScroll();
    }

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, [setCurrentMonth, firstDisplayMonth]);

  return (
    <motion.section
      initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
      animate={{
        opacity: getPanelOpacity(activeStep, 1, layoutMode),
        scale:
          prefersReducedMotion || (layoutMode === 'spread' && activeStep === 2)
            ? 1
            : getPanelScale(activeStep, 1, layoutMode),
        y: prefersReducedMotion ? 0 : monthPanelY,
        x: prefersReducedMotion ? 0 : shouldMirrorWhenTimeActive ? 0 : shouldMirrorWhenBookingActive ? 56 : 0,
      }}
      transition={{
        type: 'spring',
        stiffness: 180,
        damping: 24,
        mass: 0.9,
      }}
      className={cn(
        'relative mx-auto w-full max-w-[33rem] min-w-0 shrink-0 select-none rounded-3xl overflow-hidden border border-white/10 bg-transparent p-2 shadow-[0_-26px_60px_-34px_rgba(0,0,0,0.54),0_30px_72px_-32px_rgba(0,0,0,0.94)] backdrop-blur-2xl will-change-transform transition-[height,padding-bottom] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:mx-0 md:flex md:w-[clamp(17.25rem,33vw,26rem)] md:flex-col md:-mr-16 lg:w-[clamp(18rem,30vw,28rem)] lg:-mr-24 xl:-mr-44 xl:flex xl:w-[38%] xl:flex-none xl:flex-col 2xl:w-[34%] 2xl:-mr-32',
        shouldCompactWhenTimeActive
          ? 'md:h-[27.25rem] lg:h-[27.75rem] xl:h-[28.75rem]'
          : isFooterVisible
            ? 'md:h-[30.5rem] lg:h-[31rem] xl:h-[32rem]'
            : shouldMirrorWhenBookingActive
              ? 'md:h-[27rem] lg:h-[27.5rem] xl:h-[28rem]'
              : 'md:h-[27.5rem] lg:h-[28rem] xl:h-[28.75rem]',
        isFooterVisible ? 'pb-0' : 'pb-1.5'
      )}
      style={{
        zIndex: getPanelDepth(activeStep, 1),
        transformOrigin: 'center center',
      }}
      onClick={() => {
        if (!isMonthPanelActive) {
          onPanelClick();
        }
      }}
    >
      <div className="overflow-hidden flex min-h-0 bg-neutral-950/20 flex-1 flex-col rounded-2xl border-t border-b border-t-white/20 border-b-white/20">
        <div className="flex bg-black/35 rounded-t-xl items-center justify-between p-3">
          <div className="text-lg px-1 font-semibold tracking-tight text-white">
            {format(currentMonth, 'MMMM yyyy')}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                if (!isMonthPanelActive) {
                  onPanelClick();
                  return;
                }
                monthDirectionRef.current = -1;
                const target = addMonths(currentMonth, -1);
                setCurrentMonth(() => target);
                const el = scrollContainerRef.current?.querySelector(`[data-month-first="${format(target, 'yyyy-MM-dd')}"]`);
                el?.scrollIntoView({ block: 'start', behavior: 'smooth' });
              }}
              className="flex h-7 w-7 items-center justify-center rounded-full text-white/60 transition-colors duration-150 hover:bg-white/10 hover:text-white disabled:pointer-events-none disabled:opacity-30"
              aria-label="Previous month"
              disabled={!isMonthPanelActive || !isBefore(startOfMonth(new Date()), currentMonth)}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                if (!isMonthPanelActive) {
                  onPanelClick();
                  return;
                }
                monthDirectionRef.current = 1;
                const target = addMonths(currentMonth, 1);
                setCurrentMonth(() => target);
                const el = scrollContainerRef.current?.querySelector(`[data-month-first="${format(target, 'yyyy-MM-dd')}"]`);
                el?.scrollIntoView({ block: 'start', behavior: 'smooth' });
              }}
              className="flex h-7 w-7 items-center justify-center rounded-full text-white/60 transition-colors duration-150 hover:bg-white/10 hover:text-white"
              aria-label="Next month"
              disabled={!isMonthPanelActive}
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        <div className="bg-black/50 grid grid-cols-7 gap-px p-px text-[10px] font-semibold tracking-[0.18em] text-white/38 uppercase bg-black/25">
          {DAY_NAMES.map((day) => (
            <div key={day} className="px-2 py-1.5">
              {day}
            </div>
          ))}
        </div>

        <div
          ref={scrollContainerRef}
          className={cn(
            'flex-1 min-h-0 overflow-y-auto [&::-webkit-scrollbar]:hidden',
            !isMonthPanelActive && 'pointer-events-none'
          )}
          style={{ scrollbarWidth: 'none' }}
        >
          <div className="grid grid-cols-7 gap-px bg-black/40 p-px">
            {calendarDays.map((item) => {
              const { date, key: dayKey, isFirstOfMonth, isFirstDisplayedMonth } = item;
              const availKey = monthKey(date);
              const avail = monthAvailability[availKey];
              const isPast = isBefore(date, today);
              const isWeekend = date.getDay() === 0 || date.getDay() === 6;
              const thisMonth = date.getMonth();
              const inHeaderMonth = thisMonth === currentMonth.getMonth() && date.getFullYear() === currentMonth.getFullYear();
              const isOutOfMonth = !inHeaderMonth;
              const weekStart = addDays(date, -date.getDay());
              const weekEnd = addDays(weekStart, 6);
              const monthStart = startOfMonth(date);
              const isFirstDayOfMonth = date.getDate() === 1;
              // Only put borders on the NEW month's cells (top + left), not the outgoing month's (no bottom/right)
              const hasLeftBorder = !isFirstDisplayedMonth && isFirstDayOfMonth && date.getDay() > 0;
              const hasTopBorder =
                !isFirstDisplayedMonth &&
                monthStart >= weekStart &&
                monthStart <= weekEnd &&
                date >= monthStart;
              const dayIsToday = isSameDay(date, today);
              const dayIsSelected = selectedDate ? isSameDay(date, selectedDate) : false;
              const slotCount = avail?.slotCount ?? 0;
              const loading = avail?.loading ?? false;
              const isUnavailable = !loading && slotCount === 0;
              const disabled = isPast || isUnavailable;
              const canInteract = isMonthPanelActive && !disabled;
              const hasAvailableSlots = slotCount > 0;
              const canHoverCell = canInteract && hasAvailableSlots;

              return (
                <button
                  key={dayKey}
                  type="button"
                  disabled={isMonthPanelActive && disabled}
                  data-date={dayKey}
                  data-month-first={isFirstOfMonth ? dayKey : undefined}
                  onClick={(event) => {
                    event.stopPropagation();
                    if (!isMonthPanelActive) {
                      onPanelClick();
                      return;
                    }
                    if (disabled) return;
                    onDateSelect(date);
                  }}
                  className={cn(
                    'relative flex min-h-12 flex-col justify-start px-2 pt-1.5 pb-2 text-left transition-transform duration-200 ease-out',
                    `col-start-${date.getDay() + 1}`,
                    dayIsSelected && 'z-10 scale-105 rounded-md',
                    canHoverCell && !isOutOfMonth && 'hover:bg-zinc-800',
                    isOutOfMonth
                      ? 'bg-zinc-950 text-white/20'
                      : isPast
                        ? 'bg-zinc-900 text-white/20'
                        : isWeekend
                          ? 'bg-zinc-900 text-white/60'
                          : 'bg-zinc-900/80 text-white',
                    dayIsSelected && '!bg-cyan-500/40 shadow-lg shadow-cyan-500/20',
                    hasTopBorder && 'border-t border-t-white/10',
                    hasLeftBorder && 'border-l border-l-white/10'
                  )}
                >
                  {dayIsSelected && (
                    <span className="pointer-events-none absolute inset-0 rounded-inherit bg-gradient-to-br from-cyan-400/20 via-cyan-700/25 to-cyan-900/40" />
                  )}
                  {date.getDay() === 0 && date.getDate() >= 1 && date.getDate() <= 7 && !isFirstDisplayedMonth && !inHeaderMonth && (
                    <span className="pointer-events-none absolute -top-3 left-4 z-30 text-base font-normal tracking-tight text-zinc-500 drop-shadow-[0_0_8px_rgba(10,10,14,1)]">
                      {format(date, 'MMMM')}
                    </span>
                  )}
                  <div className="flex w-full items-center justify-between gap-1">
                    <span
                      className={cn(
                        'font-mono text-xs leading-none tracking-tight',
                        !isPast && !isWeekend && !isOutOfMonth
                          ? 'font-semibold text-white'
                          : 'font-medium',
                        (isOutOfMonth || (!isPast && isWeekend)) && !dayIsSelected && !dayIsToday && 'text-white/25',
                        isPast && !isOutOfMonth && !dayIsSelected && !dayIsToday && 'text-white/22',
                        dayIsToday && !dayIsSelected && 'font-semibold text-amber-300',
                        dayIsSelected && 'font-semibold text-white'
                      )}
                    >
                      {date.getDate()}
                    </span>
                    {loading && !isPast ? (
                      <span className="h-1 w-1 shrink-0 animate-pulse rounded-full bg-white/30" />
                    ) : slotCount > 0 ? (
                      <span
                        className={cn(
                          'h-1 w-1 shrink-0 rounded-full shadow-sm shadow-emerald-400/30',
                          dayIsSelected
                            ? 'bg-emerald-400/70 ring-1 ring-emerald-300/50'
                            : isOutOfMonth
                              ? 'bg-emerald-400/30'
                              : 'bg-emerald-300/80'
                        )}
                      />
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <div
        className={cn(
          'overflow-hidden transition-[grid-template-rows,opacity] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
          'grid',
          isMonthPanelActive ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        )}
      >
        <div className="overflow-hidden">
          <div className="flex justify-end px-1 pt-2 pb-2 sm:px-1 sm:pt-2.5 sm:pb-2">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                if (!canGoNext) return;
                onNext();
              }}
              disabled={!canGoNext}
              className={cn(
                'relative -translate-y-px inline-flex items-center gap-1.5 overflow-hidden rounded-full border-y px-4 py-2 text-xs font-semibold transition-colors duration-150',
                canGoNext
                  ? 'border-t-cyan-700 border-b-cyan-700/40 text-cyan-100/85 shadow-[0_2px_4px_-1px_rgba(0,0,0,0.3),0_0_16px_-6px_rgba(34,211,238,0.5)] hover:text-cyan-50'
                  : 'cursor-not-allowed border-t-white/10 border-b-black/15 text-white/24'
              )}
            >
              <span
                className={cn(
                  'pointer-events-none absolute inset-0',
                  canGoNext
                    ? 'bg-[linear-gradient(135deg,rgba(34,211,238,0.18)_0%,rgba(14,165,233,0.08)_50%,rgba(14,165,233,0.14)_100%)]'
                    : 'bg-[linear-gradient(135deg,rgba(255,255,255,0.04)_0%,rgba(255,255,255,0.01)_100%)]'
                  )}
              />
              <span className="relative">Next</span>
              <ChevronRight className="relative h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
