import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Heart, Rocket, Shield, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'About | GrabbaTime',
  description: 'Why we built GrabbaTime and what we believe about scheduling.',
};

export default function AboutPage() {
  const values = [
    {
      icon: Sparkles,
      title: 'Make it effortless',
      description:
        'Scheduling should feel like a single step, not another project to manage.',
      iconColor: 'text-violet-400',
      iconBg: 'from-violet-500/20 to-violet-600/20',
      glow: 'bg-violet-500/10',
    },
    {
      icon: Heart,
      title: 'Be human',
      description:
        'The best defaults are clear, friendly, and respectful of the day around the meeting.',
      iconColor: 'text-fuchsia-400',
      iconBg: 'from-fuchsia-500/20 to-fuchsia-600/20',
      glow: 'bg-fuchsia-500/10',
    },
    {
      icon: Shield,
      title: 'Earn trust',
      description:
        "Calendars are personal. Privacy, reliability, and control have to be built in from the start.",
      iconColor: 'text-pink-400',
      iconBg: 'from-pink-500/20 to-pink-600/20',
      glow: 'bg-pink-500/10',
    },
    {
      icon: Rocket,
      title: 'Improve steadily',
      description:
        'We ship useful improvements without making the product heavier than it needs to be.',
      iconColor: 'text-purple-400',
      iconBg: 'from-purple-500/20 to-purple-600/20',
      glow: 'bg-purple-500/10',
    },
  ];

  const story = [
    {
      title: 'The drag',
      description:
        'Booking a meeting should be simple, but it often turns into tab-hopping, timezone checks, and polite follow-up loops.',
      iconColor: 'text-violet-400',
      iconBg: 'from-violet-500/20 to-violet-600/20',
      glow: 'bg-violet-500/10',
    },
    {
      title: 'The reset',
      description:
        'We started GrabbaTime to make the whole flow feel calmer: one clear link, useful guardrails, and fewer decisions for everyone.',
      iconColor: 'text-fuchsia-400',
      iconBg: 'from-fuchsia-500/20 to-fuchsia-600/20',
      glow: 'bg-fuchsia-500/10',
    },
    {
      title: 'The promise',
      description:
        'Every feature has to earn its place by giving time back, reducing mistakes, or making the next handoff cleaner.',
      iconColor: 'text-pink-400',
      iconBg: 'from-pink-500/20 to-pink-600/20',
      glow: 'bg-pink-500/10',
    },
  ];

  const optimizations = [
    {
      title: 'Fewer clicks',
      description: 'Shorter paths from invite to booked, with defaults that already know what most people need.',
    },
    {
      title: 'Cleaner handoffs',
      description: 'Meeting details, reminders, and links should arrive where people expect them.',
    },
    {
      title: 'Less uncertainty',
      description: 'Availability, buffers, and timezone context should make the right time obvious.',
    },
    {
      title: 'Room to grow',
      description: 'Solo scheduling should stay simple, and team scheduling should add structure without clutter.',
    },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-border/40 py-24 lg:py-32">
        <div className="container mx-auto max-w-6xl px-6 text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border-x-0 border-t border-t-violet-500/20 border-b border-b-violet-500/5 bg-violet-500/10 px-4 py-1.5 text-sm text-violet-400">
            <Sparkles className="h-3.5 w-3.5" />
            About GrabbaTime
          </div>
          <h1 className="mb-4 text-4xl font-semibold tracking-tight sm:text-5xl">
            We&apos;re building scheduling that{' '}
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text pb-1 text-transparent">
              feels good.
            </span>
          </h1>
          <p className="text-foreground/60 mx-auto max-w-2xl text-lg">
            GrabbaTime helps people book the right meeting without turning scheduling into the work.
            It is built for fast invites, clear availability, and fewer loose ends.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button
              size="lg"
              className="h-12 rounded-xl border-x-0 border-t border-t-white/20 border-b border-b-black/20 bg-gradient-to-r from-violet-500 to-fuchsia-500 px-8 text-base font-medium shadow-lg shadow-violet-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:from-violet-600 hover:to-fuchsia-600 hover:shadow-violet-500/40"
              asChild
            >
              <Link href="/sign-up" className="inline-flex items-center gap-1.5">
                Start free
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="ghost" className="h-12 rounded-xl px-8 text-base font-medium" asChild>
              <Link href="/features">See features</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-24 lg:py-32">
        <div className="container mx-auto max-w-6xl px-6">
          <div className="mb-10 text-center">
            <h2 className="mb-3 text-3xl font-semibold tracking-tight sm:text-4xl">Our story (short and sweet)</h2>
            <p className="text-foreground/60 mx-auto max-w-2xl text-lg">
              GrabbaTime exists because scheduling should help work move forward, not become a second inbox.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {story.map((s, i) => (
              <div
                key={s.title}
                className="group relative overflow-hidden rounded-2xl border-x-0 border-t border-t-border/60 border-b border-b-border/20 bg-background/50 p-6 backdrop-blur-sm transition-all duration-300 hover:border-t-violet-500/30 hover:shadow-lg hover:shadow-violet-500/5"
              >
                <div className={`pointer-events-none absolute -top-8 -right-8 h-20 w-20 rounded-full ${s.glow} blur-2xl transition-opacity duration-300 group-hover:opacity-150`} />
                <div className="relative">
                  <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${s.iconBg}`}>
                    <span className={`text-lg font-semibold ${s.iconColor}`}>{i + 1}</span>
                  </div>
                  <h3 className="text-foreground mb-1 font-semibold">{s.title}</h3>
                  <p className="text-foreground/60 text-sm leading-relaxed">{s.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* What we're optimizing for */}
          <div className="relative mt-12 overflow-hidden rounded-2xl border-x-0 border-t border-t-border/60 border-b border-b-border/20 bg-background/50 p-6 backdrop-blur-sm">
            <div className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-violet-500/10 blur-2xl" />
            <div className="relative">
              <h3 className="text-foreground text-lg font-semibold">What we&apos;re optimizing for</h3>
              <p className="text-foreground/60 mt-2 text-sm leading-relaxed">
                The product is judged by whether it makes scheduling feel lighter for both sides of the invite.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {optimizations.map((item) => (
                  <div key={item.title} className="rounded-xl border border-border/40 bg-background/60 p-4">
                    <h4 className="text-foreground text-sm font-semibold">{item.title}</h4>
                    <p className="text-foreground/60 mt-1.5 text-sm leading-relaxed">{item.description}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button variant="outline" className="rounded-xl" asChild>
                  <Link href="/pricing">View pricing</Link>
                </Button>
                <Button
                  className="rounded-xl border-x-0 border-t border-t-white/20 border-b border-b-black/20 bg-gradient-to-r from-violet-500 to-fuchsia-500 font-medium shadow-lg shadow-violet-500/25 hover:from-violet-600 hover:to-fuchsia-600"
                  asChild
                >
                  <Link href="/contact">Contact us</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What We Believe */}
      <section className="border-t border-border/40 py-24 lg:py-32">
        <div className="container mx-auto max-w-6xl px-6">
          <div className="mb-10 text-center">
            <h2 className="mb-3 text-3xl font-semibold tracking-tight sm:text-4xl">What we believe</h2>
            <p className="text-foreground/60 mx-auto max-w-2xl text-lg">
              Our product decisions follow a few simple principles.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            {values.map((v) => (
              <div
                key={v.title}
                className="group relative overflow-hidden rounded-2xl border-x-0 border-t border-t-border/60 border-b border-b-border/20 bg-background/50 p-5 backdrop-blur-sm transition-all duration-300 hover:border-t-violet-500/30 hover:shadow-lg hover:shadow-violet-500/5"
              >
                <div className={`pointer-events-none absolute -top-8 -right-8 h-20 w-20 rounded-full ${v.glow} blur-2xl transition-opacity duration-300 group-hover:opacity-150`} />
                <div className={`pointer-events-none absolute -bottom-8 -left-8 h-16 w-16 rounded-full ${v.glow} opacity-50 blur-2xl`} />
                <div className="relative">
                  <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${v.iconBg}`}>
                    <v.icon className={`h-5 w-5 ${v.iconColor}`} />
                  </div>
                  <h3 className="text-foreground mb-1 font-semibold">{v.title}</h3>
                  <p className="text-foreground/60 text-sm leading-relaxed">{v.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden border-t border-border/40 py-24 lg:py-32">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2">
            <div className="h-64 w-64 rounded-full bg-violet-500/15 blur-3xl" />
          </div>
          <div className="absolute top-1/2 right-1/4 -translate-y-1/2 translate-x-1/2">
            <div className="h-48 w-48 rounded-full bg-fuchsia-500/10 blur-3xl" />
          </div>
        </div>

        <div className="relative container mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              Ready to{' '}
              <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">
                get started
              </span>
              ?
            </h2>
            <p className="text-foreground/60 mb-8 text-lg">
              Join hundreds of professionals scheduling smarter.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button
                size="lg"
                className="h-12 w-full rounded-xl border-x-0 border-t border-t-white/20 border-b border-b-black/20 bg-gradient-to-r from-violet-500 to-fuchsia-500 px-8 text-base font-medium shadow-lg shadow-violet-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:from-violet-600 hover:to-fuchsia-600 hover:shadow-violet-500/40 sm:w-auto"
                asChild
              >
                <Link href="/sign-up" className="inline-flex items-center gap-1.5">
                  Start free
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="ghost" className="h-12 w-full rounded-xl px-8 text-base font-medium sm:w-auto" asChild>
                <Link href="/features">Explore features</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
