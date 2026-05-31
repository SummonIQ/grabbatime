'use client';

import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { usePathname, useRouter } from 'next/navigation';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import {
  CalendarDays,
  XCircle,
  Clock,
  Users,
  Timer,
  Repeat,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  CalendarCheck,
  Download,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ProGate } from '@/components/dashboard/pro-gate';
import { useSession } from '@/lib/auth-client';
import { format, parseISO } from 'date-fns';

interface AnalyticsOverviewData {
  meetingTypeId: string;
  meetingTypes: { id: string; name: string; color: string | null }[];
  totalBookings: number;
  bookingsThisMonth: number;
  cancellationRate: number;
  avgLeadTimeDays: number;
  period: {
    bookings: number;
    bookingsDelta: number | null;
    cancellationRate: number;
    cancellationRateDelta: number | null;
    avgLeadTimeDays: number;
    avgLeadTimeDelta: number | null;
    uniqueClients: number;
    uniqueClientsDelta: number | null;
    totalMinutes: number;
    totalMinutesDelta: number | null;
  };
  upcomingBookings: number;
  repeatClientRate: number;
  revenue: { amountCents: number; currency: string };
  funnel: {
    pageViews: number;
    slotSelections: number;
    completedBookings: number;
    slotSelectionRate: number;
    completionRate: number;
    pageViewsDelta: number | null;
    slotSelectionsDelta: number | null;
    completedBookingsDelta: number | null;
    slotSelectionRateDelta: number | null;
    completionRateDelta: number | null;
  };
  insights: {
    title: string;
    value: string;
    description: string;
  }[];
}

interface AnalyticsChartsData {
  timezone: string;
  bookingsByDay: { date: string; count: number }[];
  bookingsByHour: { hour: number; count: number }[];
  bookingsByMeetingType: { name: string; count: number; color: string }[];
  bookingsByDayOfWeek: { day: string; count: number }[];
  statusBreakdown: { name: string; value: number; color: string }[];
  leadTimeBuckets: { label: string; count: number }[];
  heatmap: { day: number; dayLabel: string; hour: number; count: number }[];
}

const CHART_COLORS = {
  primary: '#06b6d4',
  violet: '#8b5cf6',
  amber: '#f59e0b',
  emerald: '#10b981',
  rose: '#ef4444',
  sky: '#3b82f6',
};

function formatHour(hour: number) {
  if (hour === 0) return '12am';
  if (hour === 12) return '12pm';
  return hour < 12 ? `${hour}am` : `${hour - 12}pm`;
}

function formatDateShort(dateStr: string) {
  return format(parseISO(dateStr), 'MMM d');
}

function formatDateLong(dateStr: string) {
  return format(parseISO(dateStr), 'EEE, MMM d');
}

function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

function formatCurrency(cents: number, currency: string) {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
      maximumFractionDigits: 0,
    }).format(cents / 100);
  } catch {
    return `$${(cents / 100).toFixed(0)}`;
  }
}

// ----- Shared tooltip -----
interface TooltipPayload {
  value: number | string;
  name: string;
  color?: string;
  payload?: Record<string, unknown>;
}

function ChartTooltip({
  active,
  payload,
  label,
  labelFormatter,
  valueFormatter,
  unit,
}: {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string | number;
  labelFormatter?: (v: string | number) => string;
  valueFormatter?: (v: number) => string;
  unit?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-border/60 bg-card/95 px-3 py-2 shadow-lg backdrop-blur-sm">
      {label !== undefined && (
        <div className="mb-1 text-xs font-medium text-muted-foreground">
          {labelFormatter ? labelFormatter(label) : label}
        </div>
      )}
      {payload.map((entry, i) => {
        const v = typeof entry.value === 'number' ? entry.value : Number(entry.value);
        return (
          <div key={i} className="flex items-center gap-2 text-sm">
            {entry.color && (
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
            )}
            <span className="font-semibold tabular-nums text-foreground">
              {valueFormatter ? valueFormatter(v) : v.toLocaleString()}
              {unit && !valueFormatter ? ` ${unit}` : ''}
            </span>
            <span className="text-xs text-muted-foreground">{entry.name}</span>
          </div>
        );
      })}
    </div>
  );
}

// ----- Delta badge -----
function DeltaBadge({
  delta,
  invert = false,
}: {
  delta: number | null;
  invert?: boolean;
}) {
  if (delta === null) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-md bg-muted/60 px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
        <Minus className="h-3 w-3" />
        new
      </span>
    );
  }
  if (delta === 0) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-md bg-muted/60 px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
        <Minus className="h-3 w-3" />
        0%
      </span>
    );
  }
  const isPositive = delta > 0;
  const isGood = invert ? !isPositive : isPositive;
  const Icon = isPositive ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-medium ${
        isGood
          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
          : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
      }`}
    >
      <Icon className="h-3 w-3" />
      {Math.abs(delta)}%
    </span>
  );
}

// ----- Stat tile (dashboard card style) -----
function StatTile({
  title,
  value,
  description,
  icon: Icon,
  delta,
  invertDelta,
  glowColor = 'rgba(139, 92, 246, 0.18)',
  gradient = 'from-violet-500/14 via-violet-400/6 to-transparent',
}: {
  title: string;
  value: string;
  description?: string;
  icon: React.ComponentType<{ className?: string }>;
  delta?: number | null;
  invertDelta?: boolean;
  glowColor?: string;
  gradient?: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-xl border-x-0 border-t border-t-slate-800 border-b border-b-slate-900 bg-white/30 shadow-md dark:bg-white/[0.015] p-4">
      <div
        className="pointer-events-none absolute inset-0 opacity-80"
        style={{
          background: `radial-gradient(70% 72% at 0% 0%, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 42%, transparent 78%), radial-gradient(58% 68% at 100% 0%, ${glowColor} 0%, transparent 76%)`,
        }}
      />
      <div
        className={`pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_0%_0%,var(--tw-gradient-stops))] ${gradient}`}
      />
      <div className="relative flex items-center justify-between">
        <p className="text-muted-foreground text-sm font-medium">{title}</p>
        <Icon className="h-4 w-4 text-violet-400" />
      </div>
      <div className="relative mt-2">
        <div className="flex items-baseline gap-2">
          <div className="text-3xl font-bold tracking-tight tabular-nums">{value}</div>
          {delta !== undefined && <DeltaBadge delta={delta} invert={invertDelta} />}
        </div>
        {description && <p className="text-muted-foreground mt-0.5 text-xs">{description}</p>}
      </div>
    </div>
  );
}

// ----- Panel (dashboard style container for charts) -----
function Panel({
  title,
  description,
  children,
  className = '',
  bodyClassName = '',
}: {
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border-x-0 border-t border-t-slate-800 border-b border-b-slate-900 bg-white/30 shadow-md dark:bg-white/[0.015] ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/10 to-black/10 dark:from-white/5 dark:to-black/20" />
      {(title || description) && (
        <div className="relative px-5 pt-4 pb-2">
          {title && <h3 className="text-sm font-semibold">{title}</h3>}
          {description && (
            <p className="text-muted-foreground mt-0.5 text-xs">{description}</p>
          )}
        </div>
      )}
      <div className={`relative px-5 pb-5 pt-2 ${bodyClassName}`}>{children}</div>
    </div>
  );
}

// ----- Peak times heatmap (compact) -----
function PeakTimesHeatmap({ data }: { data: AnalyticsChartsData['heatmap'] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const dayOrder = [1, 2, 3, 4, 5, 6, 0];

  const grid: { day: number; bucket: number; count: number }[] = [];
  for (const d of dayOrder) {
    for (let b = 0; b < 8; b++) {
      const hours = [b * 3, b * 3 + 1, b * 3 + 2];
      const count = data
        .filter((x) => x.day === d && hours.includes(x.hour))
        .reduce((sum, x) => sum + x.count, 0);
      grid.push({ day: d, bucket: b, count });
    }
  }
  const bucketMax = Math.max(1, ...grid.map((g) => g.count));

  const shadeFor = (count: number) => {
    if (count === 0) return 'bg-muted/40';
    const ratio = count / bucketMax;
    if (ratio < 0.2) return 'bg-cyan-900/40';
    if (ratio < 0.4) return 'bg-cyan-800/60';
    if (ratio < 0.6) return 'bg-cyan-700';
    if (ratio < 0.8) return 'bg-cyan-600';
    return 'bg-cyan-500';
  };

  const bucketLabels = ['12a', '3a', '6a', '9a', '12p', '3p', '6p', '9p'];

  return (
    <div className="space-y-1.5">
      <div className="grid grid-cols-[32px_repeat(8,1fr)] gap-1">
        <div />
        {bucketLabels.map((l) => (
          <div
            key={l}
            className="text-center text-[9px] font-medium text-muted-foreground"
          >
            {l}
          </div>
        ))}
        {dayOrder.map((d, rowIdx) => (
          <div key={d} className="contents">
            <div className="flex items-center text-[10px] font-medium text-muted-foreground">
              {dayLabels[rowIdx]}
            </div>
            {Array.from({ length: 8 }).map((_, bucket) => {
              const cell = grid.find((g) => g.day === d && g.bucket === bucket);
              const count = cell?.count || 0;
              return (
                <div
                  key={bucket}
                  className={`h-5 rounded ${shadeFor(count)} transition-transform hover:scale-110`}
                  title={`${dayLabels[rowIdx]} ${bucketLabels[bucket]}: ${count} booking${count === 1 ? '' : 's'}`}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between pt-1 text-[10px] text-muted-foreground">
        <span>Peak: <span className="text-foreground font-medium">{max}</span>/hr</span>
        <div className="flex items-center gap-1">
          <span>Less</span>
          <div className="h-1.5 w-3 rounded-sm bg-muted/40" />
          <div className="h-1.5 w-3 rounded-sm bg-cyan-900/40" />
          <div className="h-1.5 w-3 rounded-sm bg-cyan-800/60" />
          <div className="h-1.5 w-3 rounded-sm bg-cyan-700" />
          <div className="h-1.5 w-3 rounded-sm bg-cyan-600" />
          <div className="h-1.5 w-3 rounded-sm bg-cyan-500" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}

function SectionSkeleton({
  panels = 1,
  height = 240,
  className = '',
}: {
  panels?: number;
  height?: number;
  className?: string;
}) {
  return (
    <div className={className}>
      {Array.from({ length: panels }).map((_, i) => (
        <Panel key={i}>
          <div className="animate-pulse rounded bg-muted/40" style={{ height }} />
        </Panel>
      ))}
    </div>
  );
}

async function fetchAnalyticsSection<T>(
  section: 'overview' | 'charts',
  selectedMeetingTypeId: string
): Promise<T> {
  const qs = new URLSearchParams({ section });
  if (selectedMeetingTypeId !== 'all') {
    qs.set('meetingTypeId', selectedMeetingTypeId);
  }

  const res = await fetch(`/api/dashboard/analytics?${qs.toString()}`);
  if (res.status === 403) {
    const error = new Error('upgrade');
    (error as Error & { code?: string }).code = 'upgrade';
    throw error;
  }
  if (res.status === 401) {
    const error = new Error('unauthorized');
    (error as Error & { code?: string }).code = 'unauthorized';
    throw error;
  }
  if (!res.ok) {
    throw new Error('Failed to fetch analytics');
  }
  return res.json() as Promise<T>;
}

// ----- Main page -----
export default function AnalyticsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const [selectedMeetingTypeId, setSelectedMeetingTypeId] = useState<string>('all');
  const authReady = !isPending;
  const isAuthenticated = !!session?.user;

  const overviewQuery = useQuery<AnalyticsOverviewData, Error>({
    queryKey: ['analytics-overview', selectedMeetingTypeId],
    queryFn: () => fetchAnalyticsSection<AnalyticsOverviewData>('overview', selectedMeetingTypeId),
    placeholderData: (previousData) => previousData,
    enabled: authReady && isAuthenticated,
    retry: (failureCount, error) =>
      (error as Error & { code?: string }).code !== 'unauthorized' && failureCount < 3,
  });

  const chartsQuery = useQuery<AnalyticsChartsData, Error>({
    queryKey: ['analytics-charts', selectedMeetingTypeId],
    queryFn: () => fetchAnalyticsSection<AnalyticsChartsData>('charts', selectedMeetingTypeId),
    placeholderData: (previousData) => previousData,
    enabled: authReady && isAuthenticated,
    retry: (failureCount, error) =>
      (error as Error & { code?: string }).code !== 'unauthorized' && failureCount < 3,
  });

  const overviewData = overviewQuery.data;
  const chartsData = chartsQuery.data;
  const overviewErrorCode = (overviewQuery.error as Error & { code?: string } | null)?.code;
  const chartsErrorCode = (chartsQuery.error as Error & { code?: string } | null)?.code;
  const hasRevenue = useMemo(
    () => (overviewData?.revenue?.amountCents ?? 0) > 0,
    [overviewData]
  );

  useEffect(() => {
    if (!authReady) return;
    if (isAuthenticated) return;
    router.replace(`/sign-in?callbackUrl=${encodeURIComponent(pathname || '/dashboard/analytics')}`);
  }, [authReady, isAuthenticated, pathname, router]);

  useEffect(() => {
    if (overviewErrorCode !== 'unauthorized' && chartsErrorCode !== 'unauthorized') return;
    router.replace(`/sign-in?callbackUrl=${encodeURIComponent(pathname || '/dashboard/analytics')}`);
  }, [chartsErrorCode, overviewErrorCode, pathname, router]);

  if (overviewErrorCode === 'upgrade' || chartsErrorCode === 'upgrade') {
    return (
      <ProGate
        feature="Analytics"
        description="See detailed insights about your bookings, trends, and meeting types."
      >
        <div className="space-y-5 px-4 pt-5 sm:px-7 pb-10">
          <h1 className="text-base font-medium">Analytics</h1>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              { title: 'Bookings (30d)', value: '128' },
              { title: 'Upcoming', value: '12' },
              { title: 'Cancellation', value: '8%' },
              { title: 'Avg Lead', value: '3d' },
            ].map((m) => (
              <StatTile
                key={m.title}
                title={m.title}
                value={m.value}
                icon={CalendarDays}
              />
            ))}
          </div>
          <Panel title="Bookings Over Time">
            <div className="h-[280px] rounded bg-muted/30" />
          </Panel>
        </div>
      </ProGate>
    );
  }

  if (!authReady || !isAuthenticated || overviewErrorCode === 'unauthorized' || chartsErrorCode === 'unauthorized') {
    return null;
  }

  if (!overviewData && overviewQuery.isError) {
    return (
      <div className="space-y-5 px-4 pt-5 sm:px-7 pb-10">
        <h1 className="text-base font-medium">Analytics</h1>
        <Panel>
          <p className="py-8 text-center text-muted-foreground">
            {overviewQuery.error?.message || 'Failed to load analytics data'}
          </p>
        </Panel>
      </div>
    );
  }

  return (
    <div className="space-y-5 px-4 pt-5 sm:px-7 pb-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-base font-medium">Analytics</h1>
          <p className="text-muted-foreground text-sm">
            Last 30 days compared to previous 30 days
            {selectedMeetingTypeId !== 'all' &&
            overviewData?.meetingTypes.find((m) => m.id === selectedMeetingTypeId)
              ? ` · ${overviewData.meetingTypes.find((m) => m.id === selectedMeetingTypeId)?.name}`
              : ''}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Select value={selectedMeetingTypeId} onValueChange={setSelectedMeetingTypeId}>
            <SelectTrigger className="h-9 w-[200px] text-xs">
              <SelectValue placeholder={overviewData ? 'All meeting types' : 'Loading meeting types...'} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All meeting types</SelectItem>
              {overviewData?.meetingTypes.map((mt) => (
                <SelectItem key={mt.id} value={mt.id}>
                  {mt.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="text-muted-foreground text-xs">
            {overviewData ? `${overviewData.totalBookings.toLocaleString()} total bookings` : 'Loading totals...'}
          </div>
          <Button
            size="sm"
            variant="outline"
            disabled={!overviewData}
            onClick={() => {
              const url =
                selectedMeetingTypeId === 'all'
                  ? '/api/dashboard/analytics/export'
                  : `/api/dashboard/analytics/export?meetingTypeId=${encodeURIComponent(selectedMeetingTypeId)}`;
              window.location.href = url;
            }}
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Primary metrics */}
      {!overviewData ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="relative h-24 overflow-hidden rounded-xl border-x-0 border-t border-t-slate-800 border-b border-b-slate-900 bg-white/30 p-4 shadow-md dark:bg-white/[0.015]"
            >
              <div className="h-3 w-20 animate-pulse rounded bg-muted" />
              <div className="mt-3 h-7 w-16 animate-pulse rounded bg-muted" />
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatTile
              title="Bookings (30d)"
              value={overviewData.period.bookings.toLocaleString()}
              description={`${overviewData.bookingsThisMonth.toLocaleString()} this calendar month`}
              icon={CalendarDays}
              delta={overviewData.period.bookingsDelta}
              glowColor="rgba(139, 92, 246, 0.28)"
              gradient="from-violet-500/20 via-violet-400/8 to-transparent"
            />
            <StatTile
              title="Upcoming"
              value={overviewData.upcomingBookings.toLocaleString()}
              description="Confirmed future bookings"
              icon={CalendarCheck}
              glowColor="rgba(139, 92, 246, 0.18)"
              gradient="from-violet-500/14 via-violet-400/6 to-transparent"
            />
            <StatTile
              title="Cancellation Rate"
              value={`${overviewData.period.cancellationRate}%`}
              description={`${overviewData.cancellationRate}% all-time`}
              icon={XCircle}
              delta={overviewData.period.cancellationRateDelta}
              invertDelta
              glowColor="rgba(139, 92, 246, 0.12)"
              gradient="from-violet-500/10 via-violet-400/4 to-transparent"
            />
            <StatTile
              title="Avg Lead Time"
              value={`${overviewData.period.avgLeadTimeDays}d`}
              description={`${overviewData.avgLeadTimeDays}d all-time`}
              icon={Clock}
              delta={overviewData.period.avgLeadTimeDelta}
              glowColor="rgba(139, 92, 246, 0.12)"
              gradient="from-violet-500/10 via-violet-400/4 to-transparent"
            />
          </div>

          {/* Secondary metrics */}
          <div className={`grid gap-4 md:grid-cols-2 ${hasRevenue ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
            <StatTile
              title="Unique Clients"
              value={overviewData.period.uniqueClients.toLocaleString()}
              description="Distinct guests (30d)"
              icon={Users}
              delta={overviewData.period.uniqueClientsDelta}
            />
            <StatTile
              title="Hours Booked"
              value={formatDuration(overviewData.period.totalMinutes)}
              description="Confirmed time scheduled"
              icon={Timer}
              delta={overviewData.period.totalMinutesDelta}
            />
            <StatTile
              title="Repeat Clients"
              value={`${overviewData.repeatClientRate}%`}
              description="Guests with >1 booking"
              icon={Repeat}
            />
            {hasRevenue && (
              <StatTile
                title="Revenue (30d)"
                value={formatCurrency(overviewData.revenue.amountCents, overviewData.revenue.currency)}
                description="Collected via Stripe"
                icon={DollarSign}
              />
            )}
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
            <Panel
              title="Booking Funnel"
              description="Public page visits to completed bookings over the last 30 days"
            >
              <div className="grid gap-4 md:grid-cols-3">
                <StatTile
                  title="Page Views"
                  value={overviewData.funnel.pageViews.toLocaleString()}
                  description="Public booking page loads"
                  icon={Users}
                  delta={overviewData.funnel.pageViewsDelta}
                  glowColor="rgba(59, 130, 246, 0.18)"
                  gradient="from-sky-500/12 via-sky-400/6 to-transparent"
                />
                <StatTile
                  title="Slot Selections"
                  value={overviewData.funnel.slotSelections.toLocaleString()}
                  description={`${overviewData.funnel.slotSelectionRate}% of page views`}
                  icon={CalendarCheck}
                  delta={overviewData.funnel.slotSelectionsDelta}
                  glowColor="rgba(16, 185, 129, 0.18)"
                  gradient="from-emerald-500/12 via-emerald-400/6 to-transparent"
                />
                <StatTile
                  title="Completed Bookings"
                  value={overviewData.funnel.completedBookings.toLocaleString()}
                  description={`${overviewData.funnel.completionRate}% of selected slots`}
                  icon={CalendarDays}
                  delta={overviewData.funnel.completedBookingsDelta}
                  glowColor="rgba(245, 158, 11, 0.18)"
                  gradient="from-amber-500/12 via-amber-400/6 to-transparent"
                />
              </div>
            </Panel>

            <Panel
              title="Actionable Insights"
              description="The quickest opportunities from your last 30 days"
            >
              <div className="space-y-3">
                {overviewData.insights.map((insight) => (
                  <div
                    key={insight.title}
                    className="rounded-lg border border-border/60 bg-background/40 px-4 py-3"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="text-sm font-medium">{insight.title}</p>
                      <span className="text-sm font-semibold text-violet-300">{insight.value}</span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{insight.description}</p>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        </>
      )}

      {!chartsData ? (
        <>
          <SectionSkeleton height={280} />
          <SectionSkeleton panels={2} className="grid gap-5 lg:grid-cols-2" height={220} />
          <SectionSkeleton panels={2} className="grid gap-5 lg:grid-cols-2" height={220} />
        </>
      ) : chartsQuery.isError ? (
        <Panel title="Charts unavailable" description="Summary metrics loaded, but chart data failed to load.">
          <p className="py-8 text-center text-muted-foreground">
            {chartsQuery.error?.message || 'Failed to load chart data'}
          </p>
        </Panel>
      ) : (
        <>
          {/* Bookings over time */}
          <Panel
            title="Bookings Over Time"
            description="Daily bookings created in the last 30 days"
          >
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart
                data={chartsData.bookingsByDay}
                margin={{ top: 10, right: 8, bottom: 0, left: -20 }}
              >
            <defs>
              <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART_COLORS.primary} stopOpacity={0.35} />
                <stop offset="100%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="2 4" stroke="hsl(var(--border))" vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={formatDateShort}
              tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
              minTickGap={24}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
              tickLine={false}
              axisLine={false}
              width={32}
            />
            <Tooltip
              cursor={{ stroke: CHART_COLORS.primary, strokeWidth: 1, strokeDasharray: '3 3' }}
              content={
                <ChartTooltip
                  labelFormatter={(v) => formatDateLong(String(v))}
                  unit="bookings"
                />
              }
            />
            <Area
              type="monotone"
              dataKey="count"
              stroke={CHART_COLORS.primary}
              strokeWidth={2.5}
              fill="url(#colorBookings)"
              name="Bookings"
              activeDot={{ r: 5, strokeWidth: 2, stroke: 'hsl(var(--background))' }}
            />
              </AreaChart>
            </ResponsiveContainer>
          </Panel>

          {/* Peak times (compact) + Status breakdown */}
          <div className="grid gap-5 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <Panel
                title="Peak Booking Times"
                description="3-hour blocks, last 30 days"
              >
                <PeakTimesHeatmap data={chartsData.heatmap} />
              </Panel>
            </div>
            <div className="lg:col-span-3">
              <Panel
                title="Status Breakdown"
                description="Bookings by status (last 30 days)"
              >
                {chartsData.statusBreakdown.length === 0 ? (
                  <div className="flex h-[200px] items-center justify-center text-sm text-muted-foreground">
                    No data for this period
                  </div>
                ) : (
                  <div className="flex items-center gap-6">
                    <ResponsiveContainer width="55%" height={200}>
                      <PieChart>
                        <Pie
                          data={chartsData.statusBreakdown}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={45}
                          outerRadius={80}
                          paddingAngle={2}
                          strokeWidth={0}
                        >
                          {chartsData.statusBreakdown.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<ChartTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="flex flex-col gap-3">
                      {chartsData.statusBreakdown.map((s) => {
                        const total = chartsData.statusBreakdown.reduce((sum, x) => sum + x.value, 0);
                        const pct = total > 0 ? Math.round((s.value / total) * 100) : 0;
                        return (
                          <div key={s.name} className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: s.color }}
                            />
                            <div className="text-sm">
                              <div className="font-medium">{s.name}</div>
                              <div className="text-muted-foreground text-xs tabular-nums">
                                {s.value} · {pct}%
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </Panel>
            </div>
          </div>

          {/* Day of week + Hour of day */}
          <div className="grid gap-5 lg:grid-cols-2">
            <Panel
              title="Bookings by Day of Week"
              description="Non-cancelled meetings in the last 30 days"
            >
              <ResponsiveContainer width="100%" height={220}>
                <BarChart
                  data={chartsData.bookingsByDayOfWeek}
                  margin={{ top: 8, right: 8, bottom: 0, left: -20 }}
                >
                  <CartesianGrid strokeDasharray="2 4" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                    tickLine={false}
                    axisLine={false}
                    width={32}
                  />
                  <Tooltip
                    cursor={{ fill: 'hsl(var(--muted) / 0.4)' }}
                    content={<ChartTooltip unit="bookings" />}
                  />
                  <Bar
                    dataKey="count"
                    fill={CHART_COLORS.violet}
                    radius={[6, 6, 0, 0]}
                    name="Bookings"
                    maxBarSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Panel>

            <Panel
              title="Bookings by Hour of Day"
              description={`Start times, last 30 days (${chartsData.timezone})`}
            >
              <ResponsiveContainer width="100%" height={220}>
                <BarChart
                  data={chartsData.bookingsByHour}
                  margin={{ top: 8, right: 8, bottom: 0, left: -20 }}
                >
                  <CartesianGrid strokeDasharray="2 4" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis
                    dataKey="hour"
                    tickFormatter={formatHour}
                    tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                    tickLine={false}
                    axisLine={false}
                    interval={2}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                    tickLine={false}
                    axisLine={false}
                    width={32}
                  />
                  <Tooltip
                    cursor={{ fill: 'hsl(var(--muted) / 0.4)' }}
                    content={
                      <ChartTooltip
                        labelFormatter={(v) => formatHour(Number(v))}
                        unit="bookings"
                      />
                    }
                  />
                  <Bar
                    dataKey="count"
                    fill={CHART_COLORS.amber}
                    radius={[4, 4, 0, 0]}
                    name="Bookings"
                  />
                </BarChart>
              </ResponsiveContainer>
            </Panel>
          </div>

          {/* Lead time + meeting type */}
          <div className="grid gap-5 lg:grid-cols-2">
            <Panel
              title="Lead Time Distribution"
              description="How far in advance guests book"
            >
              <ResponsiveContainer width="100%" height={220}>
                <BarChart
                  data={chartsData.leadTimeBuckets}
                  margin={{ top: 8, right: 8, bottom: 0, left: -20 }}
                >
                  <CartesianGrid strokeDasharray="2 4" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                    tickLine={false}
                    axisLine={false}
                    width={32}
                  />
                  <Tooltip
                    cursor={{ fill: 'hsl(var(--muted) / 0.4)' }}
                    content={<ChartTooltip unit="bookings" />}
                  />
                  <Bar
                    dataKey="count"
                    fill={CHART_COLORS.sky}
                    radius={[6, 6, 0, 0]}
                    name="Bookings"
                    maxBarSize={48}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Panel>

            {chartsData.bookingsByMeetingType.length > 0 ? (
              <Panel
                title="Bookings by Meeting Type"
                description="Last 30 days"
              >
                <ResponsiveContainer
                  width="100%"
                  height={Math.max(200, chartsData.bookingsByMeetingType.length * 44)}
                >
                  <BarChart
                    data={chartsData.bookingsByMeetingType}
                    layout="vertical"
                    margin={{ top: 4, right: 16, bottom: 0, left: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="2 4"
                      stroke="hsl(var(--border))"
                      horizontal={false}
                    />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      tick={{ fontSize: 12, fill: 'hsl(var(--foreground))' }}
                      tickLine={false}
                      axisLine={false}
                      width={140}
                    />
                    <Tooltip
                      cursor={{ fill: 'hsl(var(--muted) / 0.4)' }}
                      content={<ChartTooltip unit="bookings" />}
                    />
                    <Bar dataKey="count" radius={[0, 6, 6, 0]} name="Bookings" maxBarSize={24}>
                      {chartsData.bookingsByMeetingType.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Panel>
            ) : (
              <Panel title="Bookings by Meeting Type" description="Last 30 days">
                <div className="flex h-[200px] items-center justify-center text-sm text-muted-foreground">
                  No meeting type bookings in this period
                </div>
              </Panel>
            )}
          </div>
        </>
      )}
    </div>
  );
}
