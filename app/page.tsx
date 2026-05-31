import { Button } from '@/components/ui/button';
import changelog from '@/data/changelog.json';
import { getEntryCategory, isMinorEntry, type ChangelogEntry } from '@/lib/changelog-categories';
import {
  Calendar,
  Clock,
  Zap,
  CheckCircle,
  ArrowRight,
  Shield,
  Smartphone,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import Link from 'next/link';
import { Logo } from '@/components/logo';
import { HeroBackground } from '@/components/hero-background';
import { MaskedCtaFill } from '@/components/masked-cta-fill';
import { SiteNav } from '@/components/nav/site-nav';
import { TrackedLink } from '@/components/tracked-link';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

export default function HomePage() {
  const features = [
    {
      icon: Calendar,
      title: 'Smart Scheduling',
      description:
        'Intelligent time zone detection and conflict prevention. Your calendar, everywhere.',
      color: 'from-violet-500/20 to-violet-600/20',
      iconColor: 'text-violet-400',
      glow: 'bg-violet-500/10',
      large: true,
    },
    {
      icon: Clock,
      title: 'Flexible Availability',
      description: 'Set custom hours, buffer times, blackout periods, and booking limits.',
      color: 'from-fuchsia-500/20 to-pink-500/20',
      iconColor: 'text-fuchsia-400',
      glow: 'bg-fuchsia-500/10',
      large: true,
    },
    {
      icon: Zap,
      title: 'Powerful Integrations',
      description: 'Google Calendar, Outlook, Apple Calendar, and more.',
      color: 'from-amber-500/20 to-orange-500/20',
      iconColor: 'text-amber-400',
      glow: 'bg-amber-500/10',
    },
    {
      icon: Shield,
      title: 'Secure by Default',
      description: 'Encryption in transit and least-privilege access.',
      color: 'from-emerald-500/20 to-teal-500/20',
      iconColor: 'text-emerald-400',
      glow: 'bg-emerald-500/10',
    },
    {
      icon: Smartphone,
      title: 'Mobile Ready',
      description: 'Manage your schedule on any device, anywhere.',
      color: 'from-sky-500/20 to-blue-500/20',
      iconColor: 'text-sky-400',
      glow: 'bg-sky-500/10',
    },
    {
      icon: Sparkles,
      title: 'Beautiful Booking Pages',
      description: 'Branded pages your guests will love.',
      color: 'from-rose-500/20 to-pink-500/20',
      iconColor: 'text-rose-400',
      glow: 'bg-rose-500/10',
    },
  ];

  const steps = [
    {
      number: '01',
      title: 'Create Your Account',
      description: 'Sign up in seconds and set up your first meeting type',
      borderTop: 'border-t-violet-500/30',
      borderBottom: 'border-b-violet-500/10',
      bg: 'from-violet-500 to-violet-600',
      shadow: 'shadow-violet-500/25',
      glow: 'bg-violet-500',
    },
    {
      number: '02',
      title: 'Set Availability',
      description: 'Define your hours, buffer times, and booking rules',
      borderTop: 'border-t-fuchsia-500/30',
      borderBottom: 'border-b-fuchsia-500/10',
      bg: 'from-fuchsia-500 to-fuchsia-600',
      shadow: 'shadow-fuchsia-500/25',
      glow: 'bg-fuchsia-500',
    },
    {
      number: '03',
      title: 'Share Your Link',
      description: 'Send your booking link to anyone who needs to schedule',
      borderTop: 'border-t-pink-500/30',
      borderBottom: 'border-b-pink-500/10',
      bg: 'from-pink-500 to-pink-600',
      shadow: 'shadow-pink-500/25',
      glow: 'bg-pink-500',
    },
    {
      number: '04',
      title: 'Get Booked',
      description: 'Sit back while bookings roll in automatically',
      borderTop: 'border-t-rose-500/30',
      borderBottom: 'border-b-rose-500/10',
      bg: 'from-rose-500 to-rose-600',
      shadow: 'shadow-rose-500/25',
      glow: 'bg-rose-500',
    },
  ];

  const stats = [
    { value: '30+', label: 'Active Users' },
    { value: '150+', label: 'Meetings Scheduled' },
    { value: '5+', label: 'Companies Trust Us' },
    { value: '4.9/5', label: 'User Rating' },
  ];

  const freePlanFeatures = [
    '2 meeting types',
    'Unlimited bookings',
    'Calendar sync (Google, Outlook, Apple, ICS)',
    'Google Meet & Zoom links',
    'Email confirmations & reminders',
    'Guest self-service (reschedule & cancel)',
    'Bookings search, filter & CSV export',
    'Safe archive (never loses history)',
  ];

  const proPlanFeatures = [
    'Everything in Free',
    'Unlimited meeting types',
    'Custom branding (logo, colors, domain)',
    'Advanced analytics & heatmap',
    'AI scheduling suggestions',
    'Automated workflows',
    'Slack & Discord notifications',
    'Signed webhooks with retry + REST API',
    'SMS reminders',
    'Payment collection (Stripe)',
    'HubSpot CRM integration',
  ];

  const benefits = [
    'No more back-and-forth emails',
    'Automatic timezone detection',
    'Calendar sync across platforms',
    'Custom booking pages',
    'Email reminders & notifications',
    'Guest self-service management',
  ];

  const faqs = [
    {
      question: 'Is GrabbaTime a free Calendly alternative?',
      answer:
        "Yes. GrabbaTime is a free Calendly alternative that gives you the features Calendly puts behind its Pro and Teams plans — unlimited bookings, calendar sync with Google, Outlook, and Apple, email reminders, buffer times, booking limits, team scheduling, and guest self-service — without a credit card. Our paid Pro plan adds analytics, AI suggestions, workflows, custom branding, and developer tools at $12/month.",
    },
    {
      question: 'How does GrabbaTime compare to Calendly, Cal.com, SavvyCal, and Acuity?',
      answer:
        "GrabbaTime focuses on giving you Calendly Pro features for free without forcing you into a teams plan. Compared to Cal.com (open source but complex), SavvyCal (polished but paid from day one), and Acuity (powerful but pricey), GrabbaTime starts free with two meeting types, real calendar sync, and guest self-service built in. You only upgrade when you need advanced analytics, custom branding, or automations.",
    },
    {
      question: 'Which calendars does GrabbaTime sync with?',
      answer:
        'GrabbaTime integrates with Google Calendar, Outlook / Microsoft 365, Apple iCloud Calendar, and any ICS feed. Bookings are reflected in real time, and your availability reads from every connected calendar so you never get double-booked.',
    },
    {
      question: 'Can I use GrabbaTime for sales calls, interviews, and client consultations?',
      answer:
        'Yes. GrabbaTime works for sales demos, recruiter interviews, customer success calls, coaching sessions, legal consultations, and any meeting where a guest picks a time. Add Google Meet or Zoom links, collect payment with Stripe, and send confirmation and reminder emails automatically.',
    },
    {
      question: 'Does GrabbaTime support team scheduling and round-robin?',
      answer:
        'Team scheduling is available on the free plan. Round-robin routing and shared team availability are part of our Team plan.',
    },
    {
      question: 'Can I integrate GrabbaTime with Slack, Discord, or my own webhook endpoint?',
      answer:
        'Yes. Pro users can post formatted booking notifications to Slack or Discord channels with a single incoming webhook URL, send signed JSON webhooks to any endpoint for booking events, and retry failed deliveries from the developer page.',
    },
    {
      question: 'Can I cancel anytime?',
      answer:
        "Absolutely. No long-term contracts. Cancel anytime and you'll retain access until the end of your billing period.",
    },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: 'GrabbaTime',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        description:
          'GrabbaTime is a free Calendly alternative for scheduling meetings, consultations, interviews, and sales calls. Unlimited bookings, calendar sync, email reminders, team scheduling.',
        offers: [
          {
            '@type': 'Offer',
            name: 'Free',
            price: '0',
            priceCurrency: 'USD',
          },
          {
            '@type': 'Offer',
            name: 'Pro',
            price: '12',
            priceCurrency: 'USD',
          },
        ],
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: '5',
          ratingCount: '1',
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      },
    ],
  };

  // On the home page we only surface major entries — bug fixes and small
  // changes belong in the full changelog, not the marketing timeline.
  const latestChangelogDays = (changelog as Array<{
    date: string;
    entries: ChangelogEntry[];
  }>)
    .map((day) => ({
      date: day.date,
      entries: day.entries.filter((e) => !isMinorEntry(e)),
    }))
    .filter((day) => day.entries.length > 0)
    .slice(0, 2);

  return (
    <div className="bg-background min-h-screen">
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="relative">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[75vh] overflow-hidden" style={{ maskImage: 'linear-gradient(to bottom, black 70%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to bottom, black 70%, transparent 100%)' }}>
          <div className="relative h-full">
            <HeroBackground />
          </div>
        </div>

        {/* Navigation */}
        <SiteNav />

        {/* Hero Section — UNTOUCHED */}
        <section className="relative flex min-h-[75vh] items-start justify-center overflow-hidden pt-6">
          <div className="relative z-10 container mx-auto px-6 pt-10 pb-20">
            <div className="mx-auto max-w-5xl text-center">
              {/* Pill badge */}
              <div className="mt-18 mb-10 inline-flex items-center gap-2 rounded-full border-x-0 border-t border-t-white/25 border-b border-b-white/8 bg-white/5 px-4 py-1.5 text-sm backdrop-blur-md">
                <span className="flex h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                <span className="text-foreground/80">Introducing AI-powered scheduling</span>
              </div>

              {/* Main headline */}
              <h1 className="mb-6 text-3xl font-semibold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
                <span className="text-foreground block">Stop wasting time</span>
                <span className="mt-2 block bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text pb-1 text-transparent">
                  scheduling meetings
                </span>
              </h1>

              {/* Subheadline */}
              <p className="text-foreground/60 mx-auto mb-10 max-w-xl text-base sm:text-xl">
                Let your calendar work for you. Smart scheduling that syncs everywhere and saves
                hours every week.
              </p>

              {/* CTA buttons */}
              <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                <TrackedLink
                  href="/sign-up"
                  aria-label="Get started free"
                  className="group/cta block rounded-xl shadow-lg shadow-violet-500/25 transition-all duration-300 [--cta-arrow-hover-offset:3px] hover:-translate-y-0.5 hover:shadow-violet-500/40"
                  eventName="marketing_get_started_clicked"
                  eventProperties={{
                    location: 'hero',
                    label: 'Get started free',
                  }}
                >
                  <MaskedCtaFill
                    label="Get started free"
                    width={206}
                    height={48}
                    radius={12}
                    fontSize={16}
                    textWidth={116}
                    arrowSize={16}
                    gap={6}
                    arrowOffsetX={4}
                  />
                  <span className="sr-only">Get started free</span>
                </TrackedLink>
                <Button
                  size="lg"
                  variant="ghost"
                  className="text-foreground/80 hover:text-foreground h-12 w-full rounded-xl px-8 text-base font-medium hover:bg-white/5 sm:w-auto"
                  asChild
                >
                  <Link href="#features">How it works</Link>
                </Button>
              </div>

              {/* Trust indicators */}
              <div className="text-foreground/50 mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-sm">
                <span className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-emerald-400" />
                  Free forever plan
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-emerald-400" />
                  No credit card required
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-emerald-400" />
                  Setup in 2 minutes
                </span>
              </div>
            </div>
          </div>

          {/* Subtle bottom fade — smoother transition */}
          <div className="from-background via-background absolute right-0 bottom-0 left-0 h-48 bg-gradient-to-t to-transparent" />
        </section>
      </div>

      {/* Features Section — Bento Grid */}
      <section id="features" className="pt-12 pb-24 lg:pt-16 lg:pb-32">
        <div className="container mx-auto px-6">
          <div className="mb-16 text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border-x-0 border-t border-t-violet-500/20 border-b border-b-violet-500/5 bg-violet-500/10 px-4 py-1.5 text-sm text-violet-400">
              <Sparkles className="h-3.5 w-3.5" />
              Features
            </div>
            <h2 className="mb-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              Everything you need to schedule smarter
            </h2>
            <p className="text-foreground/60 mx-auto max-w-lg text-lg">
              Calendly Pro features, free. Powerful extras when you need them.
            </p>
          </div>

          {/* Bento grid: 2 large on top, 4 small on bottom */}
          <div className="mx-auto max-w-5xl">
            <div className="grid gap-4 sm:grid-cols-2">
              {features.filter(f => f.large).map((feature, index) => (
                <div
                  key={index}
                  className="group relative overflow-hidden rounded-2xl border-x-0 border-t border-t-border/60 border-b border-b-border/20 bg-background/50 p-8 backdrop-blur-sm transition-all duration-300 hover:border-t-violet-500/30 hover:shadow-lg hover:shadow-violet-500/5"
                >
                  <div className={`pointer-events-none absolute -top-20 -left-20 h-40 w-40 rounded-full ${feature.glow} blur-3xl`} />
                  <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-fuchsia-500/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <div className="relative">
                    <div className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${feature.color}`}>
                      <feature.icon className={`h-6 w-6 ${feature.iconColor}`} />
                    </div>
                    <h3 className="text-foreground mb-2 text-lg font-semibold">{feature.title}</h3>
                    <p className="text-foreground/60 leading-relaxed">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {features.filter(f => !f.large).map((feature, index) => (
                <div
                  key={index}
                  className="group relative overflow-hidden rounded-2xl border-x-0 border-t border-t-border/60 border-b border-b-border/20 bg-background/50 p-6 backdrop-blur-sm transition-all duration-300 hover:border-t-violet-500/30 hover:shadow-lg hover:shadow-violet-500/5"
                >
                  <div className={`pointer-events-none absolute -top-20 -left-20 h-40 w-40 rounded-full ${feature.glow} blur-3xl`} />
                  <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-fuchsia-500/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <div className="relative">
                    <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${feature.color}`}>
                      <feature.icon className={`h-5 w-5 ${feature.iconColor}`} />
                    </div>
                    <h3 className="text-foreground mb-1 font-semibold">{feature.title}</h3>
                    <p className="text-foreground/60 text-sm leading-relaxed">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section — Gradient text with orbs */}
      <section className="relative overflow-hidden border-x-0 border-t border-t-fuchsia-500/15 border-b border-b-fuchsia-500/10 py-20">
        {/* Background orbs */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2">
            <div className="h-80 w-80 animate-pulse rounded-full bg-violet-500/25 blur-3xl" />
          </div>
          <div className="absolute top-1/2 right-1/4 -translate-y-1/2 translate-x-1/2">
            <div className="h-64 w-64 animate-pulse rounded-full bg-fuchsia-500/20 blur-3xl" style={{ animationDelay: '700ms' }} />
          </div>
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2">
            <div className="h-72 w-72 animate-pulse rounded-full bg-pink-500/15 blur-3xl" style={{ animationDelay: '1400ms' }} />
          </div>
        </div>

        <div className="relative container mx-auto px-6">
          <div className="mx-auto grid max-w-4xl gap-12 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="mb-2 bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-5xl font-bold tracking-tight text-transparent">
                  {stat.value}
                </div>
                <div className="text-foreground/50 text-sm font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works — Connected Timeline */}
      <section className="py-24 lg:py-32">
        <div className="container mx-auto px-6">
          <div className="mb-16 text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border-x-0 border-t border-t-fuchsia-500/20 border-b border-b-fuchsia-500/5 bg-fuchsia-500/10 px-4 py-1.5 text-sm text-fuchsia-400">
              <ChevronRight className="h-3.5 w-3.5" />
              How it works
            </div>
            <h2 className="mb-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              Up and running in 2 minutes
            </h2>
            <p className="text-foreground/60 mx-auto max-w-lg text-lg">
              Four simple steps to scheduling freedom
            </p>
          </div>

          <div className="mx-auto max-w-4xl">
            <div className="relative grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {/* Connecting line — glowing gradient (desktop only) */}
              <div className="absolute top-8 hidden lg:block" style={{ left: '12.5%', right: '12.5%' }}>
                {/* Glow layer */}
                <div className="absolute inset-0 h-[6px] -translate-y-[2px] bg-gradient-to-r from-violet-500/50 via-fuchsia-500/50 to-rose-500/50 blur-md" />
                {/* Core line */}
                <div className="relative h-[2px] bg-gradient-to-r from-violet-500 via-fuchsia-500 to-rose-500 opacity-60" />
              </div>

              {steps.map((step, index) => (
                <div key={index} className="group relative text-center">
                  {/* Flare glow behind the square */}
                  <div className={`pointer-events-none absolute left-1/2 top-8 -translate-x-1/2 -translate-y-1/2 h-24 w-24 rounded-full ${step.glow}/20 blur-2xl transition-all duration-300 group-hover:scale-125 group-hover:opacity-100 opacity-70`} />
                  {/* Number badge */}
                  <div className={`relative z-10 mx-auto mb-5 flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border-x-0 border-t border-b ${step.borderTop} ${step.borderBottom} bg-gradient-to-br ${step.bg} text-lg font-bold text-white shadow-lg ${step.shadow} transition-transform duration-300 group-hover:scale-110`}>
                    {/* Lighter top-left to darker bottom-right overlay */}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-black/20" />
                    {/* Center fade */}
                    <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(circle at center, rgba(0,0,0,0.15) 0%, transparent 70%)' }} />
                    <span className="relative">{step.number}</span>
                  </div>
                  <h3 className="text-foreground mb-2 font-semibold">{step.title}</h3>
                  <p className="text-foreground/60 text-sm leading-relaxed">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section — Split Layout */}
      <section className="py-24 lg:py-32">
        <div className="container mx-auto px-6">
          <div className="mx-auto max-w-5xl">
            <div className="grid items-center gap-12 lg:grid-cols-2">
              {/* Left: content */}
              <div>
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border-x-0 border-t border-t-emerald-500/20 border-b border-b-emerald-500/5 bg-emerald-500/10 px-4 py-1.5 text-sm text-emerald-400">
                  <CheckCircle className="h-3.5 w-3.5" />
                  Why GrabbaTime
                </div>
                <h2 className="mb-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                  Scheduling that actually{' '}
                  <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                    works for you
                  </span>
                </h2>
                <p className="text-foreground/60 mb-8 text-lg leading-relaxed">
                  Stop paying for features that should be free. GrabbaTime gives you everything you
                  need to manage your schedule without the premium price tag.
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {benefits.map((benefit, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-3 rounded-lg p-2"
                    >
                      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span className="text-foreground/80 text-sm">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: stylized booking card mockup */}
              <div className="relative">
                <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-violet-500/20 via-fuchsia-500/10 to-pink-500/20 blur-2xl" />
                <div className="relative overflow-hidden rounded-2xl border-x-0 border-t border-t-white/10 border-b border-b-white/5 bg-background/80 p-6 shadow-2xl backdrop-blur-xl">
                  {/* Fake booking UI */}
                  <div className="mb-4 flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500" />
                    <div>
                      <div className="text-foreground text-sm font-medium">30 Minute Meeting</div>
                      <div className="text-foreground/50 text-xs">with Sarah Johnson</div>
                    </div>
                  </div>
                  <div className="mb-4 grid grid-cols-7 gap-1">
                    {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
                      <div key={i} className="text-foreground/40 py-1 text-center text-xs font-medium">
                        {day}
                      </div>
                    ))}
                    {Array.from({ length: 28 }, (_, i) => (
                      <div
                        key={i}
                        className={`rounded-md py-1.5 text-center text-xs ${
                          i === 14
                            ? 'bg-gradient-to-br from-violet-500 to-fuchsia-500 font-semibold text-white'
                            : i === 10 || i === 17 || i === 22
                              ? 'text-foreground/80 bg-violet-500/10'
                              : 'text-foreground/40'
                        }`}
                      >
                        {i + 1}
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2">
                    {['9:00 AM', '10:30 AM', '2:00 PM'].map((time, i) => (
                      <div
                        key={i}
                        className={`rounded-lg border px-3 py-2 text-center text-sm transition-all ${
                          i === 1
                            ? 'border-violet-500/50 bg-violet-500/10 font-medium text-violet-400'
                            : 'border-border/50 text-foreground/60'
                        }`}
                      >
                        {time}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 lg:py-32">
        <div className="container mx-auto px-6">
          <div className="mx-auto max-w-5xl">
            <div className="mx-auto mb-12 max-w-3xl text-center">
              <div>
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border-x-0 border-t border-t-sky-500/20 border-b border-b-sky-500/5 bg-sky-500/10 px-4 py-1.5 text-sm text-sky-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  Product updates
                </div>
                <h2 className="mb-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                  Shipping in public
                </h2>
                <p className="text-foreground/60 max-w-2xl text-lg">
                  Follow the newest fixes, calendar improvements, and product updates as they land.
                </p>
              </div>
            </div>

            <div className="mx-auto max-w-3xl">
              <div className="relative pl-8">
                <div className="absolute left-2 top-2 bottom-2 w-px bg-gradient-to-b from-sky-400/35 via-violet-400/18 to-transparent" />
                <div className="space-y-10">
                  {latestChangelogDays.map((day) => (
                    <div key={day.date} className="relative">
                      <div className="absolute left-[-2.05rem] top-1.5 h-3 w-3 rounded-full border border-sky-300/40 bg-sky-400/70 shadow-[0_0_0_6px_rgba(56,189,248,0.08)]" />
                      <time className="text-foreground/45 mb-4 block text-xs font-medium uppercase tracking-[0.24em]">
                        {new Date(`${day.date}T00:00:00`).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </time>
                      <div className="rounded-2xl bg-gradient-to-br from-sky-500/28 via-violet-500/16 to-fuchsia-500/22 p-px">
                        <div className="overflow-hidden rounded-[calc(1rem-1px)] bg-background/80 backdrop-blur-sm">
                          {day.entries.slice(0, 3).map((entry, index) => {
                            const category = getEntryCategory(entry);
                            return (
                              <div
                                key={`${day.date}-${entry.title}`}
                                className={
                                  index === 0
                                    ? 'relative overflow-hidden px-5 py-4'
                                    : 'relative overflow-hidden border-t border-border/35 px-5 py-4'
                                }
                              >
                                <div
                                  aria-hidden
                                  className="pointer-events-none absolute left-0 top-0 h-24 w-40"
                                  style={{
                                    background: `radial-gradient(ellipse at top left, ${category.glow} 0%, transparent 78%)`,
                                  }}
                                />
                                <div className="relative">
                                  <div className="text-foreground text-sm font-semibold">
                                    {entry.title}
                                  </div>
                                  <div className="text-foreground/58 mt-1.5 text-sm leading-relaxed">
                                    {entry.description}
                                  </div>
                                  <div className="mt-2">
                                    <span
                                      className={`inline-flex rounded-full border px-2 py-[0.22rem] text-[8px] font-semibold uppercase tracking-[0.17em] backdrop-blur-sm ${category.badgeClass}`}
                                    >
                                      {category.label}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-10 flex justify-center">
                <Button
                  variant="outline"
                  asChild
                  className="h-11 rounded-xl border-white/10 bg-white/5 px-5 text-sm hover:bg-white/8"
                >
                  <Link href="/changelog">
                    View full changelog
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Subtle comparison link strip */}
      <section aria-label="GrabbaTime comparisons" className="border-t border-border/25 py-8">
        <div className="container mx-auto px-6">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
            <span className="text-foreground/55">Compare GrabbaTime:</span>
            <Link
              href="/vs/calendly"
              className="text-foreground/70 hover:text-foreground transition-colors"
            >
              vs Calendly
            </Link>
            <span className="text-border">·</span>
            <Link
              href="/vs/cal-com"
              className="text-foreground/70 hover:text-foreground transition-colors"
            >
              vs Cal.com
            </Link>
            <span className="text-border">·</span>
            <Link
              href="/vs/savvycal"
              className="text-foreground/70 hover:text-foreground transition-colors"
            >
              vs SavvyCal
            </Link>
            <span className="text-border">·</span>
            <Link
              href="/vs/acuity"
              className="text-foreground/70 hover:text-foreground transition-colors"
            >
              vs Acuity
            </Link>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 lg:py-32">
        <div className="container mx-auto px-6">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              Simple, honest pricing
            </h2>
            <p className="text-foreground/60 text-lg">
              Get Calendly Pro features free. Upgrade when you want superpowers.
            </p>
          </div>

          <div className="mx-auto grid max-w-3xl items-stretch gap-6 lg:grid-cols-2">
            {/* Free Plan */}
            <div className="group/card relative rounded-2xl bg-gradient-to-b from-violet-500/40 via-violet-500/15 to-transparent p-px transition-shadow duration-300" style={{ boxShadow: '0 -14px 50px 10px rgba(139,92,246,0.18)' }}>
              <div className="relative flex h-full flex-col rounded-2xl bg-background p-6 pt-8">
                <div className="absolute -top-3 left-6">
                  <span className="rounded-full border-x-0 border-t border-t-white/25 border-b border-b-black/20 bg-violet-600 px-3 py-1 text-xs font-medium text-white" style={{ boxShadow: '0 0 12px 4px rgba(139,92,246,0.4)' }}>
                    Most popular
                  </span>
                </div>
                <div className="mb-4">
                  <h3 className="text-foreground text-lg font-semibold">Free</h3>
                  <p className="text-foreground/60 text-sm">Everything you need to schedule</p>
                </div>
                <div className="mb-6">
                  <span className="text-foreground text-4xl font-semibold">$0</span>
                  <span className="text-foreground/50 ml-1 text-sm">forever</span>
                </div>
                <ul className="mb-6 flex-1 space-y-3">
                  {freePlanFeatures.map((feature, i) => (
                    <li key={i} className="text-foreground/70 flex items-start gap-2 text-sm">
                      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button
                  className="w-full rounded-xl border-x-0 border-t border-t-white/20 border-b border-b-black/20 bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:from-violet-600 hover:to-fuchsia-600"
                  asChild
                >
                  <Link href="/sign-up">Get started free</Link>
                </Button>
              </div>
            </div>

            {/* Pro Plan */}
            <div className="group/card relative rounded-2xl bg-gradient-to-b from-fuchsia-500/40 via-fuchsia-500/15 to-transparent p-px transition-shadow duration-300" style={{ boxShadow: '0 -14px 50px 10px rgba(217,70,239,0.18)' }}>
              <div className="relative flex h-full flex-col rounded-2xl bg-background p-6 pt-8">
                <div className="mb-4">
                  <h3 className="text-foreground text-lg font-semibold">Pro</h3>
                  <p className="text-foreground/60 text-sm">For power users who want it all</p>
                </div>
                <div className="mb-6">
                  <span className="text-foreground text-4xl font-semibold">$12</span>
                  <span className="text-foreground/50 text-sm">/month</span>
                </div>
                <ul className="mb-6 flex-1 space-y-3">
                  {proPlanFeatures.map((feature, i) => (
                    <li key={i} className="text-foreground/70 flex items-start gap-2 text-sm">
                      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button className="w-full rounded-xl" variant="outline" asChild>
                  <Link href="/sign-up">Upgrade to Pro</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section — Accordion */}
      <section className="bg-background py-24 lg:py-32">
        <div className="container mx-auto px-6">
          <div className="mx-auto max-w-2xl">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                Questions & answers
              </h2>
              <p className="text-foreground/60 text-lg">Everything you need to know</p>
            </div>

            <Accordion type="single" collapsible className="space-y-3">
              {faqs.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`faq-${index}`}
                  className="border-border/50 bg-background/50 rounded-xl border px-5 data-[state=open]:border-violet-500/30"
                >
                  <AccordionTrigger className="text-foreground py-4 text-left font-medium hover:no-underline">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-foreground/60 pb-4 text-sm leading-relaxed">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative overflow-hidden py-24 lg:py-32">
        <div className="pointer-events-none absolute inset-0 opacity-20">
          <div className="absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,black_20%,black_80%,transparent)] blur-[1px]">
            <HeroBackground />
          </div>
        </div>

        <div className="relative container mx-auto px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              Ready to{' '}
              <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">
                grab some time
              </span>
              ?
            </h2>
            <p className="text-foreground/60 mb-8 text-lg">
              Join hundreds of professionals scheduling smarter — for free.
            </p>

            {/* Benefit pills */}
            <div className="mb-8 flex flex-wrap items-center justify-center gap-2">
              {[
                { label: 'Free forever', border: 'border-t-violet-500/20 border-b-violet-500/5', bg: 'bg-violet-500/10', text: 'text-violet-400' },
                { label: 'No credit card', border: 'border-t-violet-400/20 border-b-violet-400/5', bg: 'bg-violet-400/10', text: 'text-violet-300' },
                { label: '2-min setup', border: 'border-t-fuchsia-500/20 border-b-fuchsia-500/5', bg: 'bg-fuchsia-500/10', text: 'text-fuchsia-400' },
                { label: 'Cancel anytime', border: 'border-t-pink-500/20 border-b-pink-500/5', bg: 'bg-pink-500/10', text: 'text-pink-400' },
              ].map((pill) => (
                <span
                  key={pill.label}
                  className={`rounded-full border-x-0 border-t border-b px-3 py-1 text-xs font-medium ${pill.border} ${pill.bg} ${pill.text}`}
                >
                  {pill.label}
                </span>
              ))}
            </div>

            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <TrackedLink
                href="/sign-up"
                aria-label="Get started free"
                className="group/cta block rounded-xl shadow-lg shadow-violet-500/25 transition-all duration-300 [--cta-arrow-hover-offset:3px] hover:-translate-y-0.5 hover:shadow-violet-500/40"
                eventName="marketing_get_started_clicked"
                eventProperties={{
                  location: 'footer_cta',
                  label: 'Get started free',
                }}
              >
                <MaskedCtaFill
                  label="Get started free"
                  width={206}
                  height={48}
                  radius={12}
                  fontSize={16}
                  textWidth={116}
                  arrowSize={16}
                  gap={6}
                  arrowOffsetX={4}
                />
                <span className="sr-only">Get started free</span>
              </TrackedLink>
              <Button
                size="lg"
                variant="ghost"
                className="h-12 w-full rounded-xl px-8 text-base font-medium sm:w-auto"
                asChild
              >
                <Link href="#features">Learn more</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative overflow-hidden border-t border-border/50 bg-background">
        {/* Large faint angled hand background */}
        <div className="pointer-events-none absolute -right-16 -bottom-12 opacity-[0.04]">
          <div className="rotate-[-15deg]">
            <Logo className="h-[340px] w-[340px]" />
          </div>
        </div>

        <div className="relative container mx-auto max-w-5xl px-6 py-16">
          <div className="mb-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="mb-4 flex items-center gap-2.5">
                <Logo className="h-8 w-8" />
                <span className="bg-gradient-to-r from-pink-500 via-fuchsia-500 to-violet-500 bg-clip-text text-lg font-bold text-transparent">
                  GrabbaTime
                </span>
              </div>
              <p className="text-foreground/50 text-sm">Modern scheduling for modern professionals.</p>
            </div>
            <div>
              <h3 className="mb-4 font-semibold">Product</h3>
              <ul className="text-muted-foreground space-y-2 text-sm">
                <li>
                  <Link href="#features" className="hover:text-foreground transition-colors">
                    Features
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="hover:text-foreground transition-colors">
                    Pricing
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="mb-4 font-semibold">Company</h3>
              <ul className="text-muted-foreground space-y-2 text-sm">
                <li>
                  <Link href="/about" className="hover:text-foreground transition-colors">
                    About
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="mb-4 font-semibold">Support</h3>
              <ul className="text-muted-foreground space-y-2 text-sm">
                <li>
                  <Link href="/help" className="hover:text-foreground transition-colors">
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link href="/status" className="hover:text-foreground transition-colors">
                    Status
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="text-muted-foreground border-t border-border/50 pt-8 text-center text-sm">
            <p>&copy; {new Date().getFullYear()} GrabbaTime. All rights reserved.</p>
            <div className="mt-4 flex justify-center gap-6">
              <Link href="/privacy" className="hover:text-foreground transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:text-foreground transition-colors">
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
