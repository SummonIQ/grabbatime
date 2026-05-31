import {
  Calendar,
  Clock,
  Users,
  TrendingUp,
  CheckCircle2,
  ExternalLink,
  CalendarPlus,
  Link as LinkIcon,
  ArrowRight,
  CircleDashed,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { db } from '@/lib/db';
import { requireCurrentUser } from '@/lib/session';
import { startOfWeek, endOfWeek, format } from 'date-fns';
import { CopyLinkButton } from '@/components/dashboard/copy-link-button';
import { buildBookingPath } from '@/lib/booking-links';

async function getDashboardData() {
  const user = await requireCurrentUser();
  const userId = user.id;
  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 });

  const [
    totalBookings,
    thisWeekBookings,
    activeMeetingTypes,
    avgDurationResult,
    meetingTypes,
    recentBookings,
      userRecord,
    availabilityRuleCount,
    connectedCalendarCount,
  ] =
    await Promise.all([
      db.booking.count({
        where: { meetingType: { userId }, status: 'confirmed' },
      }),
      db.booking.count({
        where: {
          meetingType: { userId },
          status: 'confirmed',
          startTime: { gte: weekStart, lte: weekEnd },
        },
      }),
      db.meetingType.count({
        where: { userId, isActive: true, archivedAt: null },
      }),
      db.meetingType.aggregate({
        where: { userId, isActive: true, archivedAt: null },
        _avg: { duration: true },
      }),
      db.meetingType.findMany({
        where: { userId, isActive: true, archivedAt: null },
        select: { id: true, name: true, slug: true, duration: true, color: true },
        take: 3,
        orderBy: { createdAt: 'desc' },
      }),
      db.booking.findMany({
        where: { meetingType: { userId }, status: { not: 'cancelled' } },
        include: {
          meetingType: { select: { name: true, color: true, duration: true } },
        },
        orderBy: { startTime: 'desc' },
        take: 5,
      }),
      db.user.findUnique({
        where: { id: userId },
        select: { username: true },
      }),
      db.availabilityRule.count({
        where: { availability: { userId } },
      }),
      db.calendarConnection.count({
        where: { userId },
      }),
    ]);

  const setupSteps = [
    {
      id: 'meeting-type',
      title: 'Create a meeting type',
      description: 'Give people something bookable.',
      href: '/dashboard/meeting-types/new',
      cta: 'Create one',
      complete: activeMeetingTypes > 0,
    },
    {
      id: 'availability',
      title: 'Set your weekly availability',
      description: 'Choose when bookings can land.',
      href: '/dashboard/availability',
      cta: 'Set hours',
      complete: availabilityRuleCount > 0,
    },
    {
      id: 'calendar',
      title: 'Connect a calendar',
      description: 'Avoid double-booking and stay in sync.',
      href: '/dashboard/integrations',
      cta: 'Connect one',
      complete: connectedCalendarCount > 0,
    },
    {
      id: 'booking-page',
      title: 'Make your booking page live',
      description: userRecord?.username
        ? 'Your public booking URL is ready to share.'
        : 'Reserve a username so guests can open your page.',
      href: userRecord?.username ? '/dashboard/meeting-types' : '/dashboard/settings',
      cta: userRecord?.username ? 'Open links' : 'Reserve username',
      complete: Boolean(userRecord?.username && activeMeetingTypes > 0),
    },
  ];

  const completedSetupSteps = setupSteps.filter((step) => step.complete).length;

  return {
    stats: {
      totalBookings,
      thisWeekBookings,
      activeMeetingTypes,
      avgDuration: Math.round(avgDurationResult._avg.duration || 0),
    },
    meetingTypes,
    recentBookings,
    setup: {
      completedSteps: completedSetupSteps,
      totalSteps: setupSteps.length,
      isComplete: completedSetupSteps === setupSteps.length,
      steps: setupSteps,
    },
    username: userRecord?.username ?? null,
  };
}

export default async function DashboardPage() {
  const { stats, meetingTypes, recentBookings, setup, username } = await getDashboardData();

  const statCards = [
    {
      title: 'Total Bookings',
      value: stats?.totalBookings ?? 0,
      icon: Calendar,
      description: 'All time confirmed',
      gradient: 'from-violet-500/20 via-violet-400/8 to-transparent',
      iconColor: 'text-violet-400',
      glowColor: 'rgba(139, 92, 246, 0.28)',
    },
    {
      title: 'This Week',
      value: stats?.thisWeekBookings ?? 0,
      icon: Clock,
      description: 'Upcoming meetings',
      gradient: 'from-violet-500/14 via-violet-400/6 to-transparent',
      iconColor: 'text-violet-400',
      glowColor: 'rgba(139, 92, 246, 0.18)',
    },
    {
      title: 'Meeting Types',
      value: stats?.activeMeetingTypes ?? 0,
      icon: Users,
      description: 'Active types',
      gradient: 'from-violet-500/10 via-violet-400/4 to-transparent',
      iconColor: 'text-violet-400',
      glowColor: 'rgba(139, 92, 246, 0.12)',
    },
    {
      title: 'Avg. Duration',
      value: `${stats?.avgDuration ?? 0}m`,
      icon: TrendingUp,
      description: 'Average meeting time',
      gradient: 'from-violet-500/10 via-violet-400/4 to-transparent',
      iconColor: 'text-violet-400',
      glowColor: 'rgba(139, 92, 246, 0.12)',
    },
  ];

  return (
    <div className="space-y-5 px-4 pt-5 sm:px-7 pb-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-base font-medium">Dashboard</h1>
          <p className="text-muted-foreground text-sm">Manage your scheduling and availability</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          asChild
          className="h-9 rounded-lg border-border/70 bg-background/60 px-3 text-xs"
        >
          <Link href="/changelog">
            Changelog
            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <div
            key={stat.title}
            className="relative overflow-hidden rounded-xl border-x-0 border-t border-t-slate-800 border-b border-b-slate-900 bg-white/30 shadow-md dark:bg-white/[0.015] p-4"
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-80"
              style={{
                background: `radial-gradient(70% 72% at 0% 0%, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 42%, transparent 78%), radial-gradient(58% 68% at 100% 0%, ${stat.glowColor} 0%, transparent 76%)`,
              }}
            />
            <div
              className={`pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_0%_0%,var(--tw-gradient-stops))] ${stat.gradient}`}
            />
            <div className="relative flex items-center justify-between">
              <p className="text-muted-foreground text-sm font-medium">{stat.title}</p>
              <stat.icon className={`h-4 w-4 ${stat.iconColor}`} />
            </div>
            <div className="relative mt-2">
              <div className="text-3xl font-bold tracking-tight">
                {stat.value === null ? (
                  <div className="bg-muted h-9 w-16 animate-pulse rounded" />
                ) : (
                  stat.value
                )}
              </div>
              <p className="text-muted-foreground mt-0.5 text-xs">{stat.description}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="relative overflow-hidden rounded-xl border border-border/55 bg-white/45 p-5 shadow-lg dark:bg-white/[0.02]">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-r from-violet-500/10 via-fuchsia-500/8 to-sky-500/10 blur-2xl" />
        <div className="pointer-events-none absolute -top-12 right-0 h-32 w-32 rounded-full bg-violet-500/12 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 left-8 h-28 w-28 rounded-full bg-sky-500/10 blur-3xl" />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-xl">
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-2.5 py-1 text-[11px] font-medium text-violet-300">
              <Sparkles className="h-3.5 w-3.5" />
              Setup checklist
            </div>
            <h2 className="text-base font-semibold">
              {setup.isComplete ? 'Your booking setup is live' : 'Finish the pieces that still block bookings'}
            </h2>
            <p className="text-muted-foreground mt-1 text-sm">
              {setup.isComplete
                ? 'You have the core scheduling setup in place. From here, the highest-leverage work is polishing the booking experience and sharing it.'
                : `${setup.completedSteps} of ${setup.totalSteps} core setup steps are done. Knock out the remaining items so people can actually book time without friction.`}
            </p>
          </div>
          <div className="shrink-0 rounded-xl border border-border/55 bg-black/10 px-4 py-3 text-left backdrop-blur-sm dark:bg-black/20">
            <p className="text-muted-foreground text-[11px] uppercase tracking-[0.16em]">Progress</p>
            <div className="mt-1 flex items-end gap-2">
              <span className="text-2xl font-semibold">{setup.completedSteps}/{setup.totalSteps}</span>
              <span className="text-muted-foreground pb-1 text-xs">
                {setup.isComplete ? 'Complete' : 'Done'}
              </span>
            </div>
          </div>
        </div>
        <div className="relative mt-5 grid gap-3 lg:grid-cols-2">
          {setup.steps.map((step) => (
            <div
              key={step.id}
              className="flex items-start gap-3 rounded-xl border border-border/40 bg-black/8 px-4 py-3.5 backdrop-blur-sm dark:bg-black/15"
            >
              <div
                className={
                  step.complete
                    ? 'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/12 text-emerald-400'
                    : 'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 text-violet-300'
                }
              >
                {step.complete ? <CheckCircle2 className="h-4.5 w-4.5" /> : <CircleDashed className="h-4.5 w-4.5" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-medium">{step.title}</h3>
                  {step.complete && (
                    <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                      Done
                    </span>
                  )}
                </div>
                <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">{step.description}</p>
                {!step.complete && (
                  <Button
                    variant="link"
                    size="sm"
                    asChild
                    className="mt-1.5 h-auto px-0 py-0 text-xs text-violet-400 hover:text-violet-300"
                  >
                    <Link href={step.href}>
                      {step.cta}
                      <ArrowRight className="ml-1 h-3 w-3" />
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Two column: Booking Links + Quick Actions */}
      <div className="grid gap-5 lg:grid-cols-5">
        {/* Quick Actions */}
        <div className="flex flex-col lg:col-span-2">
          <div className="mb-3 flex min-h-8 items-center">
            <h2 className="text-sm font-semibold">Quick Actions</h2>
          </div>
          <div className="relative flex-1 overflow-hidden rounded-xl border-x-0 border-t border-t-slate-800 border-b border-b-slate-900 bg-white/30 shadow-md dark:bg-white/[0.01]">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/10 to-black/10 dark:from-white/5 dark:to-black/20" />
            {[
              { href: '/dashboard/meeting-types', icon: CalendarPlus, label: 'Create Meeting Type', desc: 'Define a new bookable event' },
              { href: '/dashboard/availability', icon: Clock, label: 'Set Availability', desc: "Choose when you're free" },
              { href: '/dashboard/integrations', icon: LinkIcon, label: 'Connect Calendar', desc: 'Sync with Google, Apple, Outlook' },
            ].map((action, i) => (
              <Link
                key={action.href}
                href={action.href}
                className={`group flex items-center gap-3.5 p-4 transition-colors hover:bg-accent/40 ${i < 2 ? 'border-b border-border/40' : ''}`}
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/10">
                  <action.icon className="h-4 w-4 text-violet-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{action.label}</p>
                  <p className="text-muted-foreground text-xs">{action.desc}</p>
                </div>
                <ArrowRight className="text-muted-foreground h-3.5 w-3.5 opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0" />
              </Link>
            ))}
          </div>
        </div>

        {/* Booking Links */}
        <div className="flex flex-col lg:col-span-3">
          <div className="mb-3 flex min-h-8 items-center justify-between">
            <h2 className="text-sm font-semibold">Your Booking Links</h2>
            <Button
              variant="link"
              size="sm"
              asChild
              className="h-auto px-0 py-0 text-xs text-violet-400 hover:text-violet-300"
            >
              <Link href="/dashboard/meeting-types">Manage<ArrowRight className="h-1.5 w-1.5 translate-y-px" /></Link>
            </Button>
          </div>
          {meetingTypes.length === 0 ? (
            <div className="flex-1 flex flex-col overflow-hidden rounded-xl bg-gradient-to-br from-fuchsia-500/30 via-violet-500/15 to-transparent p-px">
              <div className="relative flex flex-1 flex-col items-center justify-center rounded-[11px] bg-white dark:bg-card text-center">
                <div className="pointer-events-none absolute bottom-0 right-0 h-24 w-24 rounded-tl-full bg-violet-500/5 blur-2xl dark:bg-violet-500/10" />
              <div className="pointer-events-none absolute top-0 left-0 h-24 w-24 rounded-br-full bg-fuchsia-500/5 blur-2xl dark:bg-fuchsia-500/10" />
                <Calendar className="text-muted-foreground mb-3 h-8 w-8" />
                <p className="text-muted-foreground mb-3 text-sm">
                  No meeting types yet. Create one to get your booking link.
                </p>
                <Button variant="outline" size="sm" asChild className="h-7 px-3 text-xs">
                  <Link href="/dashboard/meeting-types/new">Create Meeting Type</Link>
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col overflow-hidden rounded-xl bg-gradient-to-br from-fuchsia-500/30 via-violet-500/15 to-transparent p-px shadow-lg">
              <div className="relative flex flex-1 flex-col overflow-hidden rounded-[11px] bg-white dark:bg-card">
              <div className="pointer-events-none absolute bottom-0 right-0 h-24 w-24 rounded-tl-full bg-violet-500/5 blur-2xl dark:bg-violet-500/10" />
              <div className="pointer-events-none absolute top-0 left-0 h-24 w-24 rounded-br-full bg-fuchsia-500/5 blur-2xl dark:bg-fuchsia-500/10" />
              {meetingTypes.map((type, i) => (
                <div
                  key={type.id}
                  className={`group relative flex items-center justify-between p-4 transition-colors hover:bg-accent/40 ${i < meetingTypes.length - 1 ? 'border-b border-border/40' : ''}`}
                >
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_0%_50%,var(--glow),transparent_60%)]" style={{ '--glow': `${type.color || '#8b5cf6'}10` } as React.CSSProperties} />
                  <div className="relative flex items-center gap-3.5">
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-white text-xs font-bold"
                      style={{ backgroundColor: `${type.color || '#8b5cf6'}20`, color: type.color || '#8b5cf6' }}
                    >
                      {type.duration}m
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{type.name}</p>
                      <p className="text-muted-foreground text-xs font-mono">
                        {buildBookingPath(type.slug, username)}
                      </p>
                    </div>
                  </div>
                  <div className="relative flex items-center gap-1">
                    <CopyLinkButton slug={type.slug} username={username} />
                    <Button variant="ghost" size="icon" className="h-8 w-8" asChild title="Preview">
                      <Link
                        href={buildBookingPath(type.slug, username)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Bookings */}
      <div className="mb-8">
        <div className="flex min-h-8 items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">Recent Bookings</h2>
          {recentBookings.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="text-xs text-violet-400 hover:text-violet-300"
            >
              <Link href="/dashboard/bookings">View all <ArrowRight className="ml-1 h-3 w-3" /></Link>
            </Button>
          )}
        </div>
        {recentBookings.length === 0 ? (
          <div className="h-[206px] overflow-hidden rounded-xl p-px shadow-md" style={{ background: 'conic-gradient(from 0deg, rgba(59,130,246,0.2) 0deg, rgba(139,92,246,0.5) 70deg, rgba(236,72,153,0.2) 130deg, rgba(16,185,129,0.2) 180deg, rgba(6,182,212,0.5) 250deg, rgba(59,130,246,0.2) 320deg, rgba(59,130,246,0.2) 360deg)' }}>
            <div className="relative h-full overflow-hidden rounded-[11px] bg-white dark:bg-card">
              {/* Top glow */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-r from-blue-500/6 via-violet-500/8 to-pink-500/10 dark:from-blue-500/8 dark:via-violet-500/10 dark:to-pink-500/12" style={{ maskImage: 'linear-gradient(to bottom, black, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, black, transparent)' }} />
              {/* Bottom glow */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-r from-emerald-500/6 via-cyan-500/8 to-violet-500/6 dark:from-emerald-500/8 dark:via-cyan-500/10 dark:to-violet-500/8" style={{ maskImage: 'linear-gradient(to top, black, transparent)', WebkitMaskImage: 'linear-gradient(to top, black, transparent)' }} />
              {/* Left glow */}
              <div className="pointer-events-none absolute inset-y-0 left-0 w-32 bg-gradient-to-b from-blue-500/4 to-emerald-500/4 dark:from-blue-500/6 dark:to-emerald-500/6" style={{ maskImage: 'linear-gradient(to right, black, transparent)', WebkitMaskImage: 'linear-gradient(to right, black, transparent)' }} />
              {/* Right glow */}
              <div className="pointer-events-none absolute inset-y-0 right-0 w-32 bg-gradient-to-b from-pink-500/4 to-violet-500/4 dark:from-pink-500/6 dark:to-violet-500/6" style={{ maskImage: 'linear-gradient(to left, black, transparent)', WebkitMaskImage: 'linear-gradient(to left, black, transparent)' }} />
              <div className="relative flex h-full flex-col items-center justify-center text-center">
                <Clock className="text-muted-foreground mb-3 h-8 w-8" />
                <p className="text-muted-foreground text-sm">
                  No bookings yet. Create a meeting type to get started.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-[206px] overflow-hidden rounded-xl p-px shadow-md" style={{ background: 'conic-gradient(from 0deg, rgba(59,130,246,0.2) 0deg, rgba(139,92,246,0.5) 70deg, rgba(236,72,153,0.2) 130deg, rgba(16,185,129,0.2) 180deg, rgba(6,182,212,0.5) 250deg, rgba(59,130,246,0.2) 320deg, rgba(59,130,246,0.2) 360deg)' }}>
            <div className="relative h-full overflow-hidden rounded-[11px] bg-white dark:bg-card">
              {/* Top glow */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-r from-blue-500/6 via-violet-500/8 to-pink-500/10 dark:from-blue-500/8 dark:via-violet-500/10 dark:to-pink-500/12" style={{ maskImage: 'linear-gradient(to bottom, black, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, black, transparent)' }} />
              {/* Bottom glow */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-r from-emerald-500/6 via-cyan-500/8 to-violet-500/6 dark:from-emerald-500/8 dark:via-cyan-500/10 dark:to-violet-500/8" style={{ maskImage: 'linear-gradient(to top, black, transparent)', WebkitMaskImage: 'linear-gradient(to top, black, transparent)' }} />
              {/* Left glow */}
              <div className="pointer-events-none absolute inset-y-0 left-0 w-32 bg-gradient-to-b from-blue-500/4 to-emerald-500/4 dark:from-blue-500/6 dark:to-emerald-500/6" style={{ maskImage: 'linear-gradient(to right, black, transparent)', WebkitMaskImage: 'linear-gradient(to right, black, transparent)' }} />
              {/* Right glow */}
              <div className="pointer-events-none absolute inset-y-0 right-0 w-32 bg-gradient-to-b from-pink-500/4 to-violet-500/4 dark:from-pink-500/6 dark:to-violet-500/6" style={{ maskImage: 'linear-gradient(to left, black, transparent)', WebkitMaskImage: 'linear-gradient(to left, black, transparent)' }} />
            <div className="relative">
            {recentBookings.map((booking, i) => (
              <div
                key={booking.id}
                className={`flex items-center gap-4 p-4 ${i < recentBookings.length - 1 ? 'border-b border-border/40' : ''}`}
              >
                <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted/60">
                  <div
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: booking.meetingType.color || '#8b5cf6' }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold truncate">{booking.meetingType.name}</p>
                    <span
                      className={`shrink-0 inline-flex rounded-full px-1.5 py-0.5 text-[10px] font-medium leading-none ${
                        booking.status === 'confirmed'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : booking.status === 'cancelled'
                            ? 'bg-red-500/10 text-red-600 dark:text-red-400'
                            : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                    </span>
                  </div>
                  <p className="text-muted-foreground text-xs mt-0.5">
                    {booking.guestName}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-medium">{format(booking.startTime, 'MMM d')}</p>
                  <p className="text-muted-foreground text-xs">{format(booking.startTime, 'h:mm a')}</p>
                </div>
              </div>
            ))}
            </div>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
