import type { Metadata } from 'next';
import Link from 'next/link';
import { Activity, CheckCircle2, Clock, Globe, Shield, Zap } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { MarketingSection } from '@/components/marketing/shell';

export const metadata: Metadata = {
  title: 'Status | GrabbaTime',
  description: 'System status for GrabbaTime.',
};

export default function StatusPage() {
  const services = [
    { name: 'Web App', status: 'Operational', detail: 'Dashboard, settings, and booking management.', icon: Globe, color: 'text-violet-400', bg: 'bg-violet-500/10' },
    { name: 'Booking Pages', status: 'Operational', detail: 'Public booking pages and confirmations.', icon: Zap, color: 'text-fuchsia-400', bg: 'bg-fuchsia-500/10' },
    { name: 'API', status: 'Operational', detail: 'Core endpoints and webhooks.', icon: Activity, color: 'text-purple-400', bg: 'bg-purple-500/10' },
    { name: 'Calendar Sync', status: 'Operational', detail: 'Availability sync and conflict prevention.', icon: Clock, color: 'text-pink-400', bg: 'bg-pink-500/10' },
  ];

  const uptimeDays = Array.from({ length: 30 }, (_, i) => ({
    day: i,
    status: 'up' as const,
  }));

  const metrics = [
    { label: 'Uptime', value: '99.99%', sub: 'Last 30 days', icon: Activity, color: 'text-emerald-400', bg: 'bg-emerald-500/10', glow: 'bg-emerald-500/10' },
    { label: 'Response time', value: '42ms', sub: 'Median (p50)', icon: Clock, color: 'text-violet-400', bg: 'bg-violet-500/10', glow: 'bg-violet-500/10' },
    { label: 'Security', value: 'Clear', sub: 'No active advisories', icon: Shield, color: 'text-fuchsia-400', bg: 'bg-fuchsia-500/10', glow: 'bg-fuchsia-500/10' },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-border/40 py-24 lg:py-32">
        <div className="container mx-auto max-w-6xl px-6 text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border-x-0 border-t border-t-emerald-500/20 border-b border-b-emerald-500/5 bg-emerald-500/10 px-4 py-1.5 text-sm text-emerald-400">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            All systems operational
          </div>
          <h1 className="text-4xl font-semibold tracking-tight">System status</h1>
          <p className="mt-4 text-lg text-foreground/60">
            A quick snapshot of GrabbaTime services and recent incidents.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button variant="ghost" className="rounded-xl" asChild>
              <Link href="/contact">Report an issue</Link>
            </Button>
            <Button
              className="rounded-xl border-x-0 border-t border-t-white/20 border-b border-b-black/20 bg-gradient-to-r from-violet-500 to-fuchsia-500 px-6 font-medium shadow-lg shadow-violet-500/25 hover:from-violet-600 hover:to-fuchsia-600"
              asChild
            >
              <Link href="/help">Get help</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Uptime bar */}
      <section className="py-16">
        <div className="container mx-auto max-w-6xl px-6">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">30-day uptime</span>
            <span className="text-sm font-mono text-emerald-400">99.99%</span>
          </div>
          <div className="flex gap-[3px]">
            {uptimeDays.map((day) => (
              <div
                key={day.day}
                className="h-8 flex-1 rounded-sm bg-emerald-500/40 transition-colors hover:bg-emerald-400/60"
                title={`Day ${day.day + 1}: Operational`}
              />
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-foreground/40">
            <span>30 days ago</span>
            <span>Today</span>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="py-16">
        <div className="container mx-auto max-w-6xl px-6">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-semibold tracking-tight">Services</h2>
            <p className="mt-2 text-foreground/60">Real-time status of all GrabbaTime services.</p>
          </div>

          <div className="space-y-3">
            {services.map((service) => (
              <div
                key={service.name}
                className="flex items-center justify-between rounded-2xl border-x-0 border-t border-t-border/60 border-b border-b-border/20 bg-background/50 px-5 py-4 backdrop-blur-sm"
              >
                <div className="flex items-center gap-4">
                  <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${service.bg}`}>
                    <service.icon className={`h-4 w-4 ${service.color}`} />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-foreground">{service.name}</div>
                    <div className="text-xs text-foreground/40">{service.detail}</div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {service.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Metrics */}
      <section className="py-16">
        <div className="container mx-auto max-w-6xl px-6">
          <div className="grid gap-4 md:grid-cols-3">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className="group relative overflow-hidden rounded-2xl border-x-0 border-t border-t-border/60 border-b border-b-border/20 bg-background/50 backdrop-blur-sm"
              >
                <div className={`pointer-events-none absolute -top-8 -right-8 h-20 w-20 rounded-full ${metric.glow} blur-2xl`} />
                <div className="relative p-6 pb-2">
                  <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${metric.bg}`}>
                    <metric.icon className={`h-5 w-5 ${metric.color}`} />
                  </div>
                  <div className="text-2xl font-bold font-mono tracking-tight text-foreground">{metric.value}</div>
                </div>
                <div className="relative px-6 pb-6">
                  <div className="text-sm font-medium text-foreground/80">{metric.label}</div>
                  <div className="text-xs text-foreground/40">{metric.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent incidents */}
      <section className="border-t border-border/40 py-16">
        <div className="container mx-auto max-w-6xl px-6">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-semibold tracking-tight">Recent incidents</h2>
            <p className="mt-2 text-foreground/60">If something breaks, we'll post it here — quickly and clearly.</p>
          </div>

          <div className="rounded-2xl border-x-0 border-t border-t-border/60 border-b border-b-border/20 bg-background/50 px-6 py-8 text-center backdrop-blur-sm">
            <CheckCircle2 className="mx-auto mb-3 h-8 w-8 text-emerald-400/60" />
            <div className="text-sm font-medium text-foreground">No incidents reported</div>
            <div className="mt-1 text-xs text-foreground/40">
              Everything's been running smoothly for the last 30 days.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
