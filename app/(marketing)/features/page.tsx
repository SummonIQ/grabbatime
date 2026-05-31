import type { Metadata } from 'next';
import Link from 'next/link';
import {
  BarChart3,
  Bell,
  Bot,
  Calendar,
  Clock,
  Code2,
  CreditCard,
  Globe,
  Link2,
  MessageSquare,
  Paintbrush,
  Puzzle,
  Shield,
  Users,
  Webhook,
  Workflow,
  Zap,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { getFeatureCategory } from '@/lib/changelog-categories';

export const metadata: Metadata = {
  title: 'Features | Free Calendly Alternative',
  description:
    'Every scheduling feature you need, free. Calendar sync (Google, Outlook, Apple), team scheduling, guest self-serve, email reminders, and more. The best free Calendly alternative for meetings, consultations, and sales calls.',
  alternates: { canonical: '/features' },
  openGraph: {
    title: 'GrabbaTime Features — Free Calendly Alternative',
    description:
      'Calendar sync, team scheduling, guest self-service, email reminders, and more. Free forever, no credit card required.',
  },
};

export default function FeaturesPage() {
  const freeFeatures = [
    {
      icon: Calendar,
      title: '2 meeting types included',
      description: 'Get started with two fully customizable meeting types — set duration, questions, and availability.',
      iconColor: 'text-violet-400',
      iconBg: 'from-violet-500/20 to-violet-600/20',
      glow: 'bg-violet-500/10',
    },
    {
      icon: Clock,
      title: 'Full availability control',
      description: 'Working hours, multiple slots per day, buffers, minimum notice, and booking limits.',
      iconColor: 'text-fuchsia-400',
      iconBg: 'from-fuchsia-500/20 to-fuchsia-600/20',
      glow: 'bg-fuchsia-500/10',
    },
    {
      icon: Globe,
      title: 'Time zone intelligence',
      description: 'Automatic time zone detection with guest override, and smart conflict prevention across regions.',
      iconColor: 'text-purple-400',
      iconBg: 'from-purple-500/20 to-purple-600/20',
      glow: 'bg-purple-500/10',
    },
    {
      icon: Users,
      title: 'Team scheduling',
      description: 'Share availability across your team. Coordinate group meetings effortlessly.',
      iconColor: 'text-pink-400',
      iconBg: 'from-pink-500/20 to-pink-600/20',
      glow: 'bg-pink-500/10',
    },
    {
      icon: Zap,
      title: 'Calendar sync',
      description: 'Import events from Google Calendar, Outlook, Apple Calendar, and ICS feeds to block busy times.',
      iconColor: 'text-amber-400',
      iconBg: 'from-amber-500/20 to-amber-600/20',
      glow: 'bg-amber-500/10',
    },
    {
      icon: Bell,
      title: 'Email confirmations & reminders',
      description: 'Confirmation emails with Add to Calendar links, plus 24h and 1h reminders to reduce no-shows.',
      iconColor: 'text-emerald-400',
      iconBg: 'from-emerald-500/20 to-emerald-600/20',
      glow: 'bg-emerald-500/10',
    },
    {
      icon: Link2,
      title: 'Your own booking URL',
      description: 'A personalized booking page with your profile photo and name. Drop the link anywhere.',
      iconColor: 'text-sky-400',
      iconBg: 'from-sky-500/20 to-sky-600/20',
      glow: 'bg-sky-500/10',
    },
    {
      icon: Bell,
      title: 'Search, filter & export bookings',
      description: 'Find any booking fast with server-side search, status and date filters, then export the matching set to CSV.',
      iconColor: 'text-indigo-400',
      iconBg: 'from-indigo-500/20 to-indigo-600/20',
      glow: 'bg-indigo-500/10',
    },
    {
      icon: Shield,
      title: 'Safe archive, not destructive delete',
      description: 'Archiving a meeting type hides it from your booking page but preserves every booking, so analytics and history stay intact.',
      iconColor: 'text-teal-400',
      iconBg: 'from-teal-500/20 to-teal-600/20',
      glow: 'bg-teal-500/10',
    },
  ];

  const proFeatures = [
    {
      icon: Bot,
      title: 'AI scheduling suggestions',
      description: 'Smart time recommendations based on your patterns and preferences.',
      glow: 'bg-fuchsia-500/10',
    },
    {
      icon: BarChart3,
      title: 'Advanced analytics',
      description: 'Peak times heatmap, prior-period comparisons, status breakdown, lead time distribution, revenue, per-meeting-type drilldown, and CSV export.',
      glow: 'bg-pink-500/10',
    },
    {
      icon: Paintbrush,
      title: 'Custom branding & domain',
      description: 'Upload your own logo, set brand colors, write a custom headline, and connect a custom domain.',
      glow: 'bg-rose-500/10',
    },
    {
      icon: Workflow,
      title: 'Round-robin & routing',
      description: 'Automatically route meetings to the right teammate.',
      glow: 'bg-violet-500/10',
      comingSoon: true,
    },
    {
      icon: Zap,
      title: 'Workflows & automations',
      description: 'Trigger post-booking actions — Slack, CRM, onboarding.',
      glow: 'bg-amber-500/10',
    },
    {
      icon: MessageSquare,
      title: 'SMS reminders',
      description: 'Text message reminders to minimize no-shows further.',
      glow: 'bg-emerald-500/10',
    },
    {
      icon: CreditCard,
      title: 'Payment collection',
      description: 'Collect payments at booking via Stripe.',
      glow: 'bg-sky-500/10',
    },
    {
      icon: Puzzle,
      title: 'CRM integrations',
      description: 'HubSpot integration included. Salesforce and more coming.',
      glow: 'bg-purple-500/10',
    },
    {
      icon: Code2,
      title: 'API access',
      description: 'Full REST API for meeting types, bookings, and availability.',
      glow: 'bg-teal-500/10',
    },
    {
      icon: Webhook,
      title: 'Webhooks with retry',
      description: 'Signed webhooks on booking events, full delivery history, and one-click retry for any failed delivery.',
      glow: 'bg-rose-500/10',
    },
    {
      icon: MessageSquare,
      title: 'Slack & Discord notifications',
      description: 'Post formatted booking alerts to any Slack or Discord channel. Paste an incoming webhook URL and go.',
      glow: 'bg-sky-500/10',
    },
  ];

  const comparisons = [
    {
      title: 'GrabbaTime Free vs. Calendly Free',
      leftTitle: 'Calendly Free',
      left: ['1 meeting type', 'No buffers or limits', 'No team scheduling', 'Basic email only', 'No guest self-serve'],
      rightTitle: 'GrabbaTime Free',
      right: ['2 meeting types free', 'Buffers, limits, min notice', 'Team scheduling included', 'Full email confirmations & reminders', 'Guest cancel & reschedule built in'],
    },
    {
      title: 'GrabbaTime Pro vs. Calendly Pro ($12/mo)',
      leftTitle: 'Calendly Pro',
      left: ['No AI features', 'Basic analytics', 'No payment collection', 'No CRM integrations', 'No Slack/Discord notifications'],
      rightTitle: 'GrabbaTime Pro ($12/mo)',
      right: ['AI scheduling suggestions', 'Heatmap + per-type analytics', 'Stripe payments built in', 'HubSpot integration', 'Slack & Discord notifications'],
    },
    {
      title: 'GrabbaTime vs. Cal.com, SavvyCal, Acuity',
      leftTitle: 'Others',
      left: [
        'Cal.com: open source but self-host complexity',
        'SavvyCal: polished but paid from day one',
        'Acuity: $16/mo minimum',
        'All put core features behind paywalls',
      ],
      rightTitle: 'GrabbaTime',
      right: [
        'Hosted and zero-setup',
        'Free forever on the features you actually need',
        'Pro at $12/mo when you need more',
        'Unlimited bookings on every plan',
      ],
    },
  ];

  const useCases = [
    { title: 'Sales & demos', description: 'Share a link and get qualified meetings on the calendar faster.', icon: Link2, iconColor: 'text-violet-400', iconBg: 'from-violet-500/20 to-violet-600/20', glow: 'bg-violet-500/10' },
    { title: 'Recruiting', description: 'Coordinate interviews across multiple calendars without the headache.', icon: Workflow, iconColor: 'text-fuchsia-400', iconBg: 'from-fuchsia-500/20 to-fuchsia-600/20', glow: 'bg-fuchsia-500/10' },
    { title: 'Customer success', description: 'Offer office hours, onboarding calls, and renewals consistently.', icon: Bell, iconColor: 'text-pink-400', iconBg: 'from-pink-500/20 to-pink-600/20', glow: 'bg-pink-500/10' },
    { title: 'Global teams', description: "Time zones shouldn't be scary. Schedule smoothly worldwide.", icon: Globe, iconColor: 'text-emerald-400', iconBg: 'from-emerald-500/20 to-emerald-600/20', glow: 'bg-emerald-500/10' },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-border/40 py-24 lg:py-32">
        <div className="container mx-auto px-6">
          <div className="mx-auto max-w-6xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border-x-0 border-t border-t-violet-500/20 border-b border-b-violet-500/5 bg-violet-500/10 px-4 py-1.5 text-sm text-violet-400">
              <Sparkles className="h-3.5 w-3.5" />
              All essentials free — forever
            </div>
            <h1 className="mb-4 text-4xl font-semibold tracking-tight sm:text-5xl">
              Everything Calendly charges for.{' '}
              <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text pb-1 text-transparent">
                Free.
              </span>
            </h1>
            <p className="text-foreground/60 mx-auto max-w-2xl text-lg">
              The best free Calendly alternative for scheduling meetings, consultations,
              interviews, and sales calls. Calendar sync with Google, Outlook, and Apple, team
              scheduling, and guest self-serve — no credit card required.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button
                size="lg"
                className="h-12 rounded-xl border-x-0 border-t border-t-white/20 border-b border-b-black/20 bg-gradient-to-r from-violet-500 to-fuchsia-500 px-8 text-base font-medium shadow-lg shadow-violet-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:from-violet-600 hover:to-fuchsia-600 hover:shadow-violet-500/40"
                asChild
              >
                <Link href="/sign-up">
                  Get started free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="ghost" className="h-12 rounded-xl px-8 text-base font-medium" asChild>
                <Link href="/pricing">See pricing</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Free Features */}
      <section className="py-24 lg:py-32">
        <div className="container mx-auto px-6">
          <div className="mx-auto max-w-6xl">
            <div className="mb-16 text-center">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border-x-0 border-t border-t-emerald-500/20 border-b border-b-emerald-500/5 bg-emerald-500/10 px-4 py-1.5 text-sm text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Included free
              </div>
              <h2 className="mb-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                Free — no limits on what matters
              </h2>
              <p className="text-foreground/60 mx-auto max-w-lg text-lg">
                Every core scheduling feature, included for everyone. No credit card, no trial, no catch.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {freeFeatures.map((f) => {
                const cat = getFeatureCategory(f);
                return (
                  <div
                    key={f.title}
                    className="group relative overflow-hidden rounded-2xl border-x-0 border-t border-t-border/60 border-b border-b-border/20 bg-background/50 p-6 backdrop-blur-sm transition-all duration-300 hover:border-t-violet-500/30 hover:shadow-lg hover:shadow-violet-500/5"
                  >
                    <div
                      className={`pointer-events-none absolute -top-8 -right-8 h-20 w-20 rounded-full ${cat.featuresGlow} blur-2xl transition-opacity duration-300 group-hover:opacity-150`}
                    />
                    <div
                      className={`pointer-events-none absolute -bottom-8 -left-8 h-16 w-16 rounded-full ${cat.featuresGlow} opacity-50 blur-2xl`}
                    />
                    <div className="relative">
                      <div
                        className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${cat.featuresIconBg}`}
                      >
                        <f.icon className={`h-5 w-5 ${cat.featuresIconColor}`} />
                      </div>
                      <h3 className="text-foreground mb-1 font-semibold">{f.title}</h3>
                      <p className="text-foreground/60 text-sm leading-relaxed">{f.description}</p>
                      <div className="mt-3">
                        <span
                          className={`inline-flex rounded-full border px-2 py-[0.22rem] text-[8px] font-semibold uppercase tracking-[0.17em] backdrop-blur-sm ${cat.badgeClass}`}
                        >
                          {cat.label}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Pro Features */}
      <section className="border-t border-t-border/40 py-24 lg:py-32">
        <div className="container mx-auto px-6">
          <div className="mx-auto max-w-6xl">
            <div className="mb-16 text-center">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border-x-0 border-t border-t-fuchsia-500/20 border-b border-b-fuchsia-500/5 bg-fuchsia-500/10 px-4 py-1.5 text-sm text-fuchsia-400">
                <ChevronRight className="h-3.5 w-3.5" />
                Pro — $12/mo
              </div>
              <h2 className="mb-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                Level up with AI, analytics, and automations
              </h2>
              <p className="text-foreground/60 mx-auto max-w-lg text-lg">
                For power users and teams who want deeper control and smarter scheduling.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {proFeatures.map((f) => {
                const cat = getFeatureCategory(f);
                return (
                <div
                  key={f.title}
                  className="group relative overflow-hidden rounded-2xl border-x-0 border-t border-t-border/60 border-b border-b-border/20 bg-background/50 p-6 backdrop-blur-sm transition-all duration-300 hover:border-t-fuchsia-500/30 hover:shadow-lg hover:shadow-fuchsia-500/5"
                >
                  <div className={`pointer-events-none absolute -top-8 -right-8 h-20 w-20 rounded-full ${cat.featuresGlow} blur-2xl transition-opacity duration-300 group-hover:opacity-150`} />
                  <div className={`pointer-events-none absolute -bottom-8 -left-8 h-16 w-16 rounded-full ${cat.featuresGlow} opacity-50 blur-2xl`} />
                  <div className="relative">
                    <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${cat.featuresIconBg}`}>
                      <f.icon className={`h-5 w-5 ${cat.featuresIconColor}`} />
                    </div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-foreground font-semibold">{f.title}</h3>
                      {'comingSoon' in f && f.comingSoon && (
                        <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-500">Soon</span>
                      )}
                    </div>
                    <p className="text-foreground/60 mt-1 text-sm leading-relaxed">{f.description}</p>
                    <div className="mt-3">
                      <span
                        className={`inline-flex rounded-full border px-2 py-[0.22rem] text-[8px] font-semibold uppercase tracking-[0.17em] backdrop-blur-sm ${cat.badgeClass}`}
                      >
                        {cat.label}
                      </span>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Comparison */}
      <section className="border-t border-t-border/40 py-24 lg:py-32">
        <div className="container mx-auto px-6">
          <div className="mx-auto max-w-6xl">
            <div className="mb-16 text-center">
              <h2 className="mb-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                Why people switch
              </h2>
              <p className="text-foreground/60 text-lg">
                A quick side-by-side to show what you're getting.
              </p>
            </div>

            <div className="mx-auto max-w-3xl space-y-6">
              {comparisons.map((c) => (
                <div key={c.title} className="overflow-hidden rounded-2xl border-x-0 border-t border-t-border/60 border-b border-b-border/20 bg-background/50 backdrop-blur-sm">
                  <div className="border-b border-border/30 px-6 py-4">
                    <h3 className="font-semibold">{c.title}</h3>
                  </div>
                  <div className="grid grid-cols-2">
                    <div className="border-r border-border/30 p-5">
                      <div className="text-foreground/40 mb-3 text-xs font-semibold uppercase tracking-wider">{c.leftTitle}</div>
                      <ul className="text-foreground/50 space-y-2.5 text-sm">
                        {c.left.map((i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground/20" />
                            {i}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="relative overflow-hidden p-5">
                      <div className="pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full bg-violet-500/10 blur-2xl" />
                      <div className="relative">
                        <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-violet-400">{c.rightTitle}</div>
                        <ul className="space-y-2.5 text-sm">
                          {c.right.map((i) => (
                            <li key={i} className="flex items-start gap-2">
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                              {i}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="border-t border-t-border/40 py-24 lg:py-32">
        <div className="container mx-auto px-6">
          <div className="mx-auto max-w-6xl">
            <div className="mb-16 text-center">
              <h2 className="mb-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                Built for real workflows
              </h2>
              <p className="text-foreground/60 text-lg">
                Whether you're booking one-on-ones or running a business, GrabbaTime fits.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {useCases.map((u) => (
                <div
                  key={u.title}
                  className="group relative overflow-hidden rounded-2xl border-x-0 border-t border-t-border/60 border-b border-b-border/20 bg-background/50 p-6 backdrop-blur-sm transition-all duration-300 hover:border-t-violet-500/30 hover:shadow-lg hover:shadow-violet-500/5"
                >
                  <div className={`pointer-events-none absolute -top-6 -right-6 h-16 w-16 rounded-full ${u.glow} blur-xl transition-opacity duration-300 group-hover:opacity-150`} />
                  <div className="relative">
                    <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${u.iconBg}`}>
                      <u.icon className={`h-5 w-5 ${u.iconColor}`} />
                    </div>
                    <h3 className="text-foreground mb-1 font-semibold">{u.title}</h3>
                    <p className="text-foreground/60 text-sm leading-relaxed">{u.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden border-t border-t-border/40 py-24 lg:py-32">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2">
            <div className="h-64 w-64 rounded-full bg-violet-500/15 blur-3xl" />
          </div>
          <div className="absolute top-1/2 right-1/4 -translate-y-1/2 translate-x-1/2">
            <div className="h-48 w-48 rounded-full bg-fuchsia-500/10 blur-3xl" />
          </div>
        </div>

        <div className="relative container mx-auto px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              Ready to{' '}
              <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">
                grab your time back
              </span>
              ?
            </h2>
            <p className="text-foreground/60 mb-8 text-lg">
              Set up your booking page in minutes. No credit card required.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button
                size="lg"
                className="h-12 w-full rounded-xl border-x-0 border-t border-t-white/20 border-b border-b-black/20 bg-gradient-to-r from-violet-500 to-fuchsia-500 px-8 text-base font-medium shadow-lg shadow-violet-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:from-violet-600 hover:to-fuchsia-600 hover:shadow-violet-500/40 sm:w-auto"
                asChild
              >
                <Link href="/sign-up">
                  Start free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="ghost" className="h-12 w-full rounded-xl px-8 text-base font-medium sm:w-auto" asChild>
                <Link href="/pricing">Compare plans</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
