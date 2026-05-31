import type { Metadata } from 'next';
import Link from 'next/link';
import { Check, CheckCircle, ArrowRight, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { isTeamsBetaEnabled } from '@/lib/beta';

export const metadata: Metadata = {
  title: 'Pricing | Free Calendly Alternative',
  description:
    'GrabbaTime pricing. Start free with unlimited bookings and calendar sync. Upgrade to Pro for $12/month for analytics, custom branding, workflows, Slack & Discord notifications, and more. A cheaper Calendly alternative with more on the free tier.',
  alternates: { canonical: '/pricing' },
  openGraph: {
    title: 'GrabbaTime Pricing — Free Calendly Alternative',
    description:
      'Free forever with unlimited bookings. Pro for $12/month. A cheaper Calendly alternative with more features on the free tier.',
  },
};

type PlanHighlight = {
  label: string;
  comingSoon?: boolean;
};

export default function PricingPage() {
  const showTeamTier = isTeamsBetaEnabled();

  const plans: Array<{
    name: string;
    price: string;
    note: string;
    description: string;
    highlights: PlanHighlight[];
    cta: { label: string; href: string };
    accent: boolean;
    borderColor: string;
    glowColor: string;
    shadowColor: string;
    badgeColor?: string;
  }> = [
    {
      name: 'Free',
      price: '$0',
      note: 'Free forever',
      description: 'All the scheduling features you need — no limits on the essentials.',
      highlights: [
        { label: '2 meeting types' },
        { label: 'Unlimited bookings' },
        { label: 'Calendar sync (Google, Outlook, Apple, ICS)' },
        { label: 'Google Meet & Zoom links' },
        { label: 'Email confirmations & reminders' },
        { label: 'Guest self-serve cancel & reschedule' },
        { label: 'Buffers & booking limits' },
        { label: 'Time zone detection' },
        { label: 'Bookings search, filter & CSV export' },
        { label: 'Archive meeting types (keep history)' },
        { label: 'Custom booking page URL' },
      ],
      cta: { label: 'Get started free', href: '/sign-up' },
      accent: true,
      borderColor: 'from-violet-500/40 via-violet-500/15 to-transparent',
      glowColor: 'rgba(139,92,246,0.18)',
      shadowColor: 'shadow-violet-500/10',
      badgeColor: 'bg-violet-600',
    },
    {
      name: 'Pro',
      price: '$12',
      note: 'per user / month',
      description: 'Analytics, branding, and power tools for professionals.',
      highlights: [
        { label: 'Everything in Free' },
        { label: 'Unlimited meeting types' },
        { label: 'Custom branding (logo, colors, headline)' },
        { label: 'Remove GrabbaTime branding' },
        { label: 'Advanced analytics (heatmap, trends, revenue)' },
        { label: 'Per-meeting-type analytics drilldown' },
        { label: 'Timezone-aware peak times & CSV export' },
        { label: 'AI scheduling suggestions' },
        { label: 'Custom domain' },
        { label: 'Workflows & automations' },
        { label: 'Slack & Discord booking notifications' },
        { label: 'Webhooks with delivery history & retry' },
        { label: 'SMS reminders' },
        { label: 'Payment collection (Stripe)' },
        { label: 'Bulk booking actions (cancel, no-show)' },
        { label: 'REST API access' },
        { label: 'HubSpot CRM integration' },
        { label: 'Priority support', comingSoon: true },
      ],
      cta: { label: 'Upgrade to Pro', href: '/dashboard/billing' },
      accent: false,
      borderColor: 'from-fuchsia-500/40 via-fuchsia-500/15 to-transparent',
      glowColor: 'rgba(217,70,239,0.18)',
      shadowColor: 'shadow-fuchsia-500/10',
    },
  ];

  if (showTeamTier) {
    plans.push({
      name: 'Team',
      price: '$39',
      note: 'per team / month',
      description: 'Collaboration tools for teams that schedule together.',
      highlights: [
        { label: 'Everything in Pro' },
        { label: 'Team management' },
        { label: 'Shared availability', comingSoon: true },
        { label: 'Round-robin & advanced routing', comingSoon: true },
        { label: 'Admin controls', comingSoon: true },
        { label: 'Delegated scheduling', comingSoon: true },
        { label: 'Dedicated support', comingSoon: true },
      ],
      cta: { label: 'Upgrade to Team', href: '/dashboard/billing' },
      accent: false,
      borderColor: 'from-pink-500/40 via-pink-500/15 to-transparent',
      glowColor: 'rgba(236,72,153,0.18)',
      shadowColor: 'shadow-pink-500/10',
    });
  }

  const valuePoints = [
    { title: 'Free means free', description: 'No trial period, no credit card, no surprise limits.', iconColor: 'text-violet-400', iconBg: 'from-violet-500/20 to-violet-600/20', glow: 'bg-violet-500/10' },
    { title: 'No contracts', description: 'Upgrade, downgrade, or cancel anytime.', iconColor: 'text-fuchsia-400', iconBg: 'from-fuchsia-500/20 to-fuchsia-600/20', glow: 'bg-fuchsia-500/10' },
    { title: 'Pro pays for itself', description: 'Analytics, automations, and branding save hours every week.', iconColor: 'text-pink-400', iconBg: 'from-pink-500/20 to-pink-600/20', glow: 'bg-pink-500/10' },
  ];

  type ComparisonRow = {
    feature: string;
    free: boolean;
    pro: boolean;
    team?: boolean;
    comingSoon?: boolean;
  };

  const comparisons: ComparisonRow[] = [
    { feature: '2 meeting types', free: true, pro: true, team: true },
    { feature: 'Unlimited meeting types', free: false, pro: true, team: true },
    { feature: 'Unlimited bookings', free: true, pro: true, team: true },
    { feature: 'Calendar sync', free: true, pro: true, team: true },
    { feature: 'Email confirmations & reminders', free: true, pro: true, team: true },
    { feature: 'Buffers & booking limits', free: true, pro: true, team: true },
    { feature: 'Webhooks', free: true, pro: true, team: true },
    { feature: 'Custom branding', free: false, pro: true, team: true },
    { feature: 'API access', free: false, pro: true, team: true },
    { feature: 'Advanced analytics', free: false, pro: true, team: true, comingSoon: true },
    { feature: 'AI scheduling suggestions', free: false, pro: true, team: true, comingSoon: true },
    { feature: 'Custom domain', free: false, pro: true, team: true, comingSoon: true },
    { feature: 'Workflows & automations', free: false, pro: true, team: true, comingSoon: true },
    { feature: 'SMS reminders', free: false, pro: true, team: true, comingSoon: true },
    { feature: 'Payment collection', free: false, pro: true, team: true },
    { feature: 'CRM integrations', free: false, pro: true, team: true, comingSoon: true },
    { feature: 'Priority support', free: false, pro: true, team: true, comingSoon: true },
    ...(showTeamTier
      ? [
          { feature: 'Team management', free: false, pro: false, team: true },
          { feature: 'Shared availability', free: false, pro: false, team: true, comingSoon: true },
          { feature: 'Round-robin routing', free: false, pro: false, team: true, comingSoon: true },
          { feature: 'Admin controls', free: false, pro: false, team: true, comingSoon: true },
          { feature: 'Delegated scheduling', free: false, pro: false, team: true, comingSoon: true },
        ]
      : []),
  ];

  const faqs = [
    { q: 'Do I need a credit card to start?', a: 'Nope. The free plan is fully functional with no credit card required.' },
    { q: 'How many meeting types can I create on Free?', a: 'The free plan includes 2 meeting types with unlimited bookings. Upgrade to Pro for unlimited meeting types.' },
    { q: 'Can I cancel Pro anytime?', a: 'Yes. Upgrade, downgrade, or cancel whenever you want. No long-term contracts.' },
    { q: 'What makes Pro worth it?', a: 'Unlimited meeting types, custom branding, API access, and upcoming features like analytics, AI scheduling, automations, SMS reminders, payment collection, and CRM integrations.' },
  ];

  const gridCols = showTeamTier ? 'md:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-2';
  const compCols = showTeamTier ? 'grid-cols-4 min-w-[640px]' : 'grid-cols-3 min-w-[560px]';

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-border/40 py-16 sm:py-24 lg:py-32">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border-x-0 border-t border-t-violet-500/20 border-b border-b-violet-500/5 bg-violet-500/10 px-4 py-1.5 text-sm text-violet-400">
            <Sparkles className="h-3.5 w-3.5" />
            Simple, honest pricing
          </div>
          <h1 className="mb-4 text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl">
            Free where it matters.{' '}
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text pb-1 text-transparent">
              Pro where it counts.
            </span>
          </h1>
          <p className="text-foreground/60 mx-auto max-w-2xl text-lg">
            Every essential scheduling feature is free — forever. Upgrade to Pro for analytics, branding, and power tools.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button
              size="lg"
              className="h-12 rounded-xl border-x-0 border-t border-t-white/20 border-b border-b-black/20 bg-gradient-to-r from-violet-500 to-fuchsia-500 px-8 text-base font-medium shadow-lg shadow-violet-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:from-violet-600 hover:to-fuchsia-600 hover:shadow-violet-500/40"
              asChild
            >
              <Link href="/sign-up">
                Start free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="ghost" className="h-12 rounded-xl px-8 text-base font-medium" asChild>
              <Link href="/features">Explore features</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Plan Cards */}
      <section className="py-16 sm:py-24 lg:py-32">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6">
          <div className={`mx-auto grid max-w-3xl items-stretch gap-6 ${gridCols}`}>
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`relative rounded-2xl bg-gradient-to-b ${plan.borderColor} p-px transition-shadow duration-300`}
                style={{ boxShadow: `0 -14px 50px 10px ${plan.glowColor}` }}
              >
                <div className="relative flex h-full flex-col rounded-2xl bg-background p-6 pt-8">
                  {plan.accent && plan.badgeColor && (
                    <div className="absolute -top-3 left-6">
                      <span
                        className={`rounded-full border-x-0 border-t border-t-white/25 border-b border-b-black/20 ${plan.badgeColor} px-3 py-1 text-xs font-medium text-white`}
                        style={{ boxShadow: '0 0 12px 4px rgba(139,92,246,0.4)' }}
                      >
                        Most popular
                      </span>
                    </div>
                  )}
                  <div className="mb-4">
                    <h3 className="text-foreground text-lg font-semibold">{plan.name}</h3>
                    <p className="text-foreground/60 text-sm">{plan.description}</p>
                  </div>
                  <div className="mb-6">
                    <span className="text-foreground text-4xl font-semibold">{plan.price}</span>
                    <span className="text-foreground/50 ml-1 text-sm">{plan.note === 'Free forever' ? 'forever' : `/ ${plan.note.split('/ ')[1] || 'month'}`}</span>
                  </div>
                  <ul className="mb-6 flex-1 space-y-3">
                    {plan.highlights.map((h) => (
                      <li key={h.label} className="text-foreground/70 flex items-start gap-2 text-sm">
                        <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        <span>
                          {h.label}
                          {h.comingSoon && (
                            <span className="ml-1.5 rounded-full bg-foreground/5 px-2 py-0.5 text-[10px] font-medium text-foreground/40">
                              Soon
                            </span>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {plan.accent ? (
                    <Button
                      className="w-full rounded-xl border-x-0 border-t border-t-white/20 border-b border-b-black/20 bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:from-violet-600 hover:to-fuchsia-600"
                      asChild
                    >
                      <Link href={plan.cta.href}>{plan.cta.label}</Link>
                    </Button>
                  ) : (
                    <Button className="w-full rounded-xl" variant="outline" asChild>
                      <Link href={plan.cta.href}>{plan.cta.label}</Link>
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Value points */}
          <div className="mx-auto mt-16 grid max-w-5xl gap-4 md:grid-cols-3">
            {valuePoints.map((p) => (
              <div
                key={p.title}
                className="group relative overflow-hidden rounded-2xl border-x-0 border-t border-t-border/60 border-b border-b-border/20 bg-background/50 p-6 backdrop-blur-sm"
              >
                <div className={`pointer-events-none absolute -top-8 -right-8 h-20 w-20 rounded-full ${p.glow} blur-2xl`} />
                <div className="relative">
                  <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${p.iconBg}`}>
                    <Sparkles className={`h-5 w-5 ${p.iconColor}`} />
                  </div>
                  <h3 className="text-foreground mb-1 font-semibold">{p.title}</h3>
                  <p className="text-foreground/60 text-sm leading-relaxed">{p.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="relative overflow-hidden border-t border-border/40 py-16 sm:py-24 lg:py-32">
        {/* Gradient blur blobs */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-20 left-1/4 h-72 w-72 rounded-full bg-violet-500/20 blur-[100px]" />
          <div className="absolute top-1/3 -right-20 h-80 w-80 rounded-full bg-fuchsia-500/15 blur-[120px]" />
          <div className="absolute -bottom-16 left-1/3 h-64 w-64 rounded-full bg-pink-500/15 blur-[100px]" />
          <div className="absolute top-1/2 -left-16 h-56 w-56 rounded-full bg-purple-500/10 blur-[80px]" />
        </div>

        <div className="relative container mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-semibold tracking-tight sm:text-4xl">Compare plans</h2>
            <p className="text-foreground/60 text-lg">Quick side-by-side so you can pick fast.</p>
          </div>

          <div className="relative overflow-x-auto rounded-2xl border border-white/[0.08] bg-background/60 backdrop-blur-xl">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.02] via-black/10 to-black/30" />
            <div className={`grid ${compCols} border-b border-border/40 bg-gradient-to-r from-violet-500/[0.06] via-fuchsia-500/[0.03] to-purple-500/[0.06]`}>
              <div className="px-5 py-4 text-xs font-medium uppercase tracking-widest text-foreground/50">Feature</div>
              <div className="px-5 py-4 text-center text-sm font-bold text-foreground">Free</div>
              <div className="px-5 py-4 text-center text-sm font-bold text-foreground">Pro</div>
              {showTeamTier && <div className="px-5 py-4 text-center text-sm font-bold text-foreground">Team</div>}
            </div>
            {comparisons.map((row, i) => {
              const rowBgs = [
                'bg-violet-500/[0.03]',
                'bg-fuchsia-500/[0.03]',
                'bg-purple-500/[0.03]',
                'bg-pink-500/[0.03]',
              ];
              return (
              <div key={row.feature} className={`grid ${compCols} ${rowBgs[i % rowBgs.length]} ${i < comparisons.length - 1 ? 'border-b border-border/20' : ''}`}>
                <div className="flex items-center gap-2 px-5 py-3.5 text-sm text-foreground/60">
                  {row.feature}
                  {row.comingSoon && (
                    <span className="rounded-full bg-foreground/5 px-2 py-0.5 text-[10px] font-medium text-foreground/40">
                      Soon
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-center px-5 py-3.5">
                  {row.free ? <Check className="h-4 w-4 text-emerald-400" /> : <span className="text-foreground/20">—</span>}
                </div>
                <div className="flex items-center justify-center px-5 py-3.5">
                  {row.pro ? <Check className="h-4 w-4 text-emerald-400" /> : <span className="text-foreground/20">—</span>}
                </div>
                {showTeamTier && (
                  <div className="flex items-center justify-center px-5 py-3.5">
                    {row.team ? <Check className="h-4 w-4 text-emerald-400" /> : <span className="text-foreground/20">—</span>}
                  </div>
                )}
              </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="border-t border-border/40 py-16 sm:py-24 lg:py-32">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-semibold tracking-tight sm:text-4xl">FAQs</h2>
            <p className="text-foreground/60 text-lg">A few quick answers before you jump in.</p>
          </div>

          <div className="mx-auto grid max-w-4xl gap-4 md:grid-cols-2">
            {faqs.map((faq, i) => {
              const glows = [
                'bg-violet-500/10',
                'bg-fuchsia-500/10',
                'bg-pink-500/10',
                'bg-purple-500/10',
              ];
              return (
                <div
                  key={faq.q}
                  className="group relative overflow-hidden rounded-2xl border-x-0 border-t border-t-border/60 border-b border-b-border/20 bg-background/50 p-6 backdrop-blur-sm"
                >
                  <div className={`pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full ${glows[i % glows.length]} blur-2xl transition-opacity group-hover:opacity-150`} />
                  <h3 className="text-foreground relative mb-2 font-semibold">{faq.q}</h3>
                  <p className="text-foreground/60 relative text-sm leading-relaxed">{faq.a}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden border-t border-border/40 py-16 sm:py-24 lg:py-32">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2">
            <div className="h-64 w-64 rounded-full bg-violet-500/15 blur-3xl" />
          </div>
          <div className="absolute top-1/2 right-1/4 -translate-y-1/2 translate-x-1/2">
            <div className="h-48 w-48 rounded-full bg-fuchsia-500/10 blur-3xl" />
          </div>
        </div>

        <div className="relative container mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              Ready when{' '}
              <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">
                you are
              </span>
              .
            </h2>
            <p className="text-foreground/60 mb-8 text-lg">
              Start with Free. It&apos;s the real product, not a teaser. Upgrade to Pro when you
              want superpowers.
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
                <Link href="/features">See what you get</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
