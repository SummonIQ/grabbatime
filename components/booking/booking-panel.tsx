'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { format } from 'date-fns';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import {
  getPanelDepth,
  type PanelLayoutMode,
  getPanelOpacity,
  getPanelScale,
  getPanelY,
} from './panel-helpers';

function formatTimeLabel(time: string) {
  const [hours, minutes] = time.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return format(date, 'h:mm a');
}

function formatMinutesLabel(totalMinutes: number) {
  const date = new Date();
  date.setHours(Math.floor(totalMinutes / 60), totalMinutes % 60, 0, 0);
  return format(date, 'h:mm a');
}

interface BookingPanelProps {
  activeStep: number;
  layoutMode: PanelLayoutMode;
  selectedDate: Date;
  selectedTime: string | null;
  selectedEndMinutes: number | null;
  localTimezone: string;
  hasPickedTime: boolean;
  loading: boolean;
  formData: { name: string; email: string; phone: string; notes: string };
  setFormData: (updater: (current: { name: string; email: string; phone: string; notes: string }) => { name: string; email: string; phone: string; notes: string }) => void;
  requirePayment?: boolean;
  paymentAmount?: number | null;
  paymentCurrency?: string;
  smsRemindersEnabled?: boolean;
  onBackToTime: () => void;
  onPanelClick: () => void;
  onSubmit: (event: React.FormEvent) => void;
}

export function BookingPanel({
  activeStep,
  layoutMode,
  selectedDate,
  selectedTime,
  selectedEndMinutes,
  localTimezone,
  hasPickedTime,
  loading,
  formData,
  setFormData,
  requirePayment,
  paymentAmount,
  paymentCurrency = 'usd',
  smsRemindersEnabled,
  onBackToTime,
  onPanelClick,
  onSubmit,
}: BookingPanelProps) {
  const prefersReducedMotion = useReducedMotion();
  const shouldCompactWhenTimeActive = layoutMode === 'spread' && activeStep === 2;
  const shouldNudgeWhenMonthActive = layoutMode === 'spread' && activeStep === 1;
  const shouldMirrorWhenTimeActive = layoutMode === 'spread' && activeStep === 2;
  const paymentLabel =
    requirePayment && paymentAmount
      ? new Intl.NumberFormat(undefined, {
          style: 'currency',
          currency: paymentCurrency.toUpperCase(),
        }).format(paymentAmount / 100)
      : null;

  return (
    <motion.aside
      initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
      animate={{
        opacity: getPanelOpacity(activeStep, 3, layoutMode),
        scale: prefersReducedMotion
          ? 1
          : shouldMirrorWhenTimeActive
            ? 1
            : getPanelScale(activeStep, 3, layoutMode),
        y: prefersReducedMotion
          ? 0
          : shouldMirrorWhenTimeActive
            ? getPanelY(activeStep, 3, layoutMode) + 17
            : getPanelY(activeStep, 3, layoutMode) + (shouldNudgeWhenMonthActive ? 12 : 0),
        x: prefersReducedMotion
          ? 0
          : shouldNudgeWhenMonthActive
            ? -56
            : shouldMirrorWhenTimeActive
              ? 36
              : 0,
      }}
      transition={{
        type: 'spring',
        stiffness: 260,
        damping: 26,
      }}
      className={cn(
        'relative overflow-hidden mx-auto -mt-[21rem] w-full max-w-[33rem] min-w-0 shrink-0 select-none rounded-3xl border border-white/10 bg-transparent p-2 pb-1 shadow-[0_-28px_64px_-34px_rgba(0,0,0,0.58),0_32px_78px_-30px_rgba(0,0,0,1)] backdrop-blur-2xl will-change-transform transition-[height] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] sm:-mt-[22rem] md:mx-0 md:mt-0 md:w-[clamp(17.25rem,33vw,26rem)] md:-ml-[5.25rem] lg:w-[clamp(18rem,30vw,28rem)] lg:-ml-[7.75rem] xl:-ml-[14.5rem] xl:flex xl:w-[38%] xl:flex-none xl:flex-col 2xl:w-[32%] 2xl:-ml-[10.5rem]',
        shouldCompactWhenTimeActive
          ? 'md:h-[27.25rem] lg:h-[27.75rem] xl:h-[28.75rem]'
          : activeStep === 1
            ? 'md:h-[27rem] lg:h-[27.5rem] xl:h-[28rem]'
            : 'md:min-h-[27.5rem] lg:min-h-[28rem] xl:min-h-[28.75rem]',
        'pb-1.5',
        activeStep !== 3 && 'cursor-pointer'
      )}
      style={{
        zIndex: getPanelDepth(activeStep, 3),
        transformOrigin: 'center center',
      }}
      onClick={() => {
        if (activeStep !== 3 && hasPickedTime) onPanelClick();
      }}
    >
      <motion.div
        animate={{
          opacity: activeStep === 3 ? 0 : 1,
          background: activeStep === 1
            ? 'linear-gradient(180deg, rgba(8,10,18,0.34), rgba(8,10,18,0.62))'
            : 'linear-gradient(180deg, rgba(8,10,18,0.18), rgba(8,10,18,0.48))',
        }}
        transition={{ type: 'spring', stiffness: 200, damping: 28, mass: 0.8 }}
        className="overflow-hidden pointer-events-none absolute inset-0 z-20 rounded-3xl"
      />
      <div className={cn('flex min-h-[18.75rem] overflow-hidden flex-1 flex-col rounded-[1.1rem] border-t border-b border-t-black border-b-white/20 sm:min-h-[19.5rem]', activeStep !== 3 && 'pointer-events-none')}>
        <div className="border-b border-white/10 overflow-hidden bg-black/58 px-3 pt-2.5 pb-2 sm:px-3.5 sm:pt-3 sm:pb-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="text-lg font-semibold text-white">
              {format(selectedDate, 'EEEE, MMMM d')}
            </div>
            <div className="relative inline-flex shrink-0 items-center gap-1.5 overflow-hidden rounded-full border-y border-t-emerald-500/35 border-b-emerald-950 px-2.5 py-1 text-xs font-semibold text-emerald-100/85 shadow-[0_2px_4px_-1px_rgba(0,0,0,0.3),0_0_12px_-4px_rgba(52,211,153,0.4)]">
              <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(52,211,153,0.18)_0%,rgba(16,185,129,0.08)_50%,rgba(16,185,129,0.14)_100%)]" />
              <CalendarDays className="relative h-3 w-3" />
              <span className="relative">Proposed time</span>
            </div>
          </div>
          <div className="mt-1 text-sm text-white/58">
            {selectedTime && selectedEndMinutes !== null
              ? `${formatTimeLabel(selectedTime)} to ${formatMinutesLabel(selectedEndMinutes)} • ${localTimezone}`
              : 'Choose an open slot to continue.'}
          </div>
        </div>

        <form
          onSubmit={onSubmit}
          id="booking-form"
          className="flex flex-1 flex-col select-text bg-black/28 px-3 pt-2.5 pb-3 sm:px-3.5 sm:pt-3 sm:pb-3.5"
        >
          <div className="flex flex-1 flex-col space-y-2.5 sm:space-y-3">
            <div>
              <label htmlFor="name" className="mb-1 block text-xs font-semibold text-white/70">
                Name
              </label>
              <Input
                id="name"
                value={formData.name}
                onChange={(event) =>
                  setFormData((current) => ({ ...current, name: event.target.value }))
                }
                placeholder="What should we call you?"
                disabled={loading}
                className="h-9 rounded-lg border-white/10 bg-black/14 px-3 py-2 text-sm text-white placeholder:text-white/28"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-1 block text-xs font-semibold text-white/70">
                Email
              </label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(event) =>
                  setFormData((current) => ({ ...current, email: event.target.value }))
                }
                placeholder="you@company.com"
                disabled={loading}
                className="h-9 rounded-lg border-white/10 bg-black/14 px-3 py-2 text-sm text-white placeholder:text-white/28"
              />
            </div>

            {smsRemindersEnabled && (
              <div>
                <label htmlFor="phone" className="mb-1 block text-xs font-semibold text-white/70">
                  Phone <span className="font-normal text-white/40">(for SMS reminders)</span>
                </label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(event) =>
                    setFormData((current) => ({ ...current, phone: event.target.value }))
                  }
                  placeholder="+1 (555) 123-4567"
                  disabled={loading}
                  className="h-9 rounded-lg border-white/10 bg-black/14 px-3 py-2 text-sm text-white placeholder:text-white/28"
                />
              </div>
            )}

            <div className="flex flex-1 flex-col">
              <label htmlFor="notes" className="mb-1 block text-xs font-semibold text-white/70">
                What do you want help with?
              </label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(event) =>
                  setFormData((current) => ({ ...current, notes: event.target.value }))
                }
                rows={4}
                disabled={loading}
                placeholder="Anything useful for the host before the meeting..."
                className="flex-1 resize-none rounded-t-lg rounded-b-xl border-white/10 bg-black/14 px-3 py-2 text-sm text-white placeholder:text-white/28"
              />
            </div>

            {paymentLabel ? (
              <div className="rounded-xl border border-cyan-400/15 bg-cyan-400/8 px-3 py-2 text-xs text-cyan-100/80">
                Payment required. You&apos;ll pay {paymentLabel} in Stripe before the booking is confirmed.
              </div>
            ) : null}
          </div>
        </form>
      </div>

      <motion.div
        initial={false}
        animate={{
          height: activeStep === 3 ? 52 : 0,
          opacity: activeStep === 3 ? 1 : 0,
        }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="overflow-hidden"
      >
        <div className="flex items-center justify-between px-0 pt-2 pb-1 sm:px-0 sm:pt-2.5 sm:pb-1">
              {hasPickedTime ? (
                <button
                  type="button"
                  onClick={onBackToTime}
                  className="relative inline-flex items-center gap-1.5 overflow-hidden rounded-full border-y border-t-gray-500/35 border-b-black/15 px-3.5 py-2 text-xs font-semibold text-white/55 shadow-[0_2px_4px_-1px_rgba(0,0,0,0.3),0_0_12px_-4px_rgba(0,0,0,0.2)] transition-all duration-150 hover:text-white/75"
                >
                  <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.08)_0%,rgba(255,255,255,0.02)_50%,rgba(0,0,0,0.06)_100%)]" />
                  <ChevronLeft className="relative h-3 w-3" />
                  <span className="relative">Back</span>
                </button>
              ) : <div />}
              <button
                type="submit"
                form="booking-form"
                disabled={
                  loading ||
                  !hasPickedTime ||
                  !selectedTime ||
                  !formData.name.trim() ||
                  !formData.email.trim()
                }
                className={cn(
                  'relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full border-y px-5 py-2 text-xs font-semibold transition-all duration-150',
                  hasPickedTime && selectedTime && formData.name.trim() && formData.email.trim()
                    ? 'border-t-cyan-700 border-b-cyan-700/40 text-cyan-100/85 shadow-[0_2px_4px_-1px_rgba(0,0,0,0.3),0_0_16px_-6px_rgba(34,211,238,0.5)] hover:text-cyan-50'
                    : 'cursor-not-allowed border-t-white/6 border-b-white/10 text-white/24'
                )}
              >
                <span className={cn(
                  'pointer-events-none absolute inset-0',
                  hasPickedTime && selectedTime && formData.name.trim() && formData.email.trim()
                    ? 'bg-[linear-gradient(135deg,rgba(34,211,238,0.18)_0%,rgba(14,165,233,0.08)_50%,rgba(14,165,233,0.14)_100%)]'
                    : 'bg-[linear-gradient(135deg,rgba(255,255,255,0.04)_0%,rgba(255,255,255,0.01)_100%)]'
                )} />
                <span className="relative">
                  {loading
                    ? requirePayment
                      ? 'Redirecting...'
                      : 'Booking...'
                    : requirePayment
                      ? 'Continue to payment'
                      : 'Confirm booking'}
                </span>
                <ChevronRight className="relative h-3 w-3" />
              </button>
            </div>
      </motion.div>
    </motion.aside>
  );
}
