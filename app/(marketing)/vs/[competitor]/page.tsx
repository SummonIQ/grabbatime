import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Check, Minus, Sparkles, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { COMPETITORS, getCompetitor, getCompetitorSlugs } from '@/lib/vs-competitors';

type Props = {
  params: Promise<{ competitor: string }>;
};

export async function generateStaticParams() {
  return getCompetitorSlugs().map((competitor) => ({ competitor }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { competitor: slug } = await params;
  const data = getCompetitor(slug);
  if (!data) return {};
  return {
    title: data.seoTitle,
    description: data.seoDescription,
    alternates: { canonical: `/vs/${slug}` },
    openGraph: {
      title: data.seoTitle,
      description: data.seoDescription,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: data.seoTitle,
      description: data.seoDescription,
    },
  };
}

function FeatureCell({ value }: { value: string | boolean }) {
  if (value === true) {
    return (
      <div className="flex items-center gap-1.5 text-sm text-emerald-400">
        <Check className="h-4 w-4" />
        Yes
      </div>
    );
  }
  if (value === false) {
    return (
      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <X className="h-4 w-4" />
        No
      </div>
    );
  }
  if (value === '—') {
    return (
      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Minus className="h-4 w-4" />
        —
      </div>
    );
  }
  return <div className="text-foreground/80 text-sm">{value}</div>;
}

export default async function VsCompetitorPage({ params }: Props) {
  const { competitor: slug } = await params;
  const data = getCompetitor(slug);
  if (!data) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: data.seoTitle,
        description: data.seoDescription,
        url: `https://grabbatime.com/vs/${data.slug}`,
      },
      {
        '@type': 'SoftwareApplication',
        name: 'GrabbaTime',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        offers: [
          { '@type': 'Offer', name: 'Free', price: '0', priceCurrency: 'USD' },
          { '@type': 'Offer', name: 'Pro', price: '12', priceCurrency: 'USD' },
        ],
      },
    ],
  };

  const otherCompetitors = COMPETITORS.filter((c) => c.slug !== data.slug);

  return (
    <div className="bg-background min-h-screen">
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero */}
      <section className="border-b border-border/40 py-20 lg:py-28">
        <div className="container mx-auto px-6">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border-x-0 border-t border-t-violet-500/20 border-b border-b-violet-500/5 bg-violet-500/10 px-4 py-1.5 text-xs text-violet-400">
              <Sparkles className="h-3.5 w-3.5" />
              Side-by-side comparison
            </div>
            <h1 className="mb-4 text-4xl font-semibold tracking-tight sm:text-5xl">
              {data.headline}
            </h1>
            <p className="text-foreground/60 mx-auto max-w-2xl text-lg">{data.subheadline}</p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button
                size="lg"
                className="h-12 rounded-xl border-x-0 border-t border-t-white/20 border-b border-b-black/20 bg-gradient-to-r from-violet-500 to-fuchsia-500 px-8 text-base font-medium shadow-lg shadow-violet-500/25 transition-all hover:-translate-y-0.5 hover:from-violet-600 hover:to-fuchsia-600 hover:shadow-violet-500/40"
                asChild
              >
                <Link href="/sign-up">
                  Try GrabbaTime free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="ghost" className="h-12 rounded-xl px-8 text-base" asChild>
                <Link href="/features">See all features</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Intro */}
      <section className="py-16 lg:py-20">
        <div className="container mx-auto px-6">
          <div className="mx-auto max-w-3xl">
            <p className="text-foreground/70 text-lg leading-relaxed">{data.intro}</p>
          </div>
        </div>
      </section>

      {/* Feature matrix */}
      <section className="border-t border-border/40 py-16 lg:py-20">
        <div className="container mx-auto px-6">
          <div className="mx-auto max-w-5xl">
            <div className="mb-10 text-center">
              <h2 className="mb-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                Feature-by-feature
              </h2>
              <p className="text-foreground/60 mx-auto max-w-xl">
                The unvarnished comparison. What each tool does, and what it charges for.
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border-x-0 border-t border-t-border/60 border-b border-b-border/20 bg-background/50 backdrop-blur-sm">
              <div className="grid grid-cols-[1.5fr_1fr_1fr] border-b border-border/30 bg-white/[0.02] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <div>Feature</div>
                <div>GrabbaTime</div>
                <div>{data.name}</div>
              </div>
              {data.rows.map((row, i) => (
                <div
                  key={i}
                  className="grid grid-cols-[1.5fr_1fr_1fr] items-center border-t border-border/30 px-5 py-3 first:border-t-0"
                >
                  <div className="text-foreground/90 text-sm font-medium">{row.feature}</div>
                  <FeatureCell value={row.grabbatime} />
                  <FeatureCell value={row.competitor} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="border-t border-border/40 py-16 lg:py-20">
        <div className="container mx-auto px-6">
          <div className="mx-auto max-w-5xl">
            <div className="mb-10 text-center">
              <h2 className="mb-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                Why people switch
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {data.highlights.map((h) => (
                <div
                  key={h.title}
                  className="rounded-2xl border-x-0 border-t border-t-border/60 border-b border-b-border/20 bg-background/50 p-5 backdrop-blur-sm"
                >
                  <h3 className="text-foreground mb-2 font-semibold">{h.title}</h3>
                  <p className="text-foreground/60 text-sm leading-relaxed">{h.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="border-t border-border/40 py-16 lg:py-20">
        <div className="container mx-auto px-6">
          <div className="mx-auto max-w-4xl">
            <div className="mb-10 text-center">
              <h2 className="mb-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                Pricing side-by-side
              </h2>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border-x-0 border-t border-t-violet-500/30 border-b border-b-violet-500/10 bg-background/50 p-6 backdrop-blur-sm">
                <h3 className="mb-4 text-lg font-semibold">GrabbaTime</h3>
                <ul className="space-y-3">
                  {data.pricing.grabbatime.map((p) => (
                    <li key={p.plan} className="flex items-baseline justify-between">
                      <div>
                        <div className="text-sm font-medium">{p.plan}</div>
                        <div className="text-muted-foreground text-xs">{p.note}</div>
                      </div>
                      <div className="text-foreground font-mono text-sm">{p.price}</div>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border-x-0 border-t border-t-border/60 border-b border-b-border/20 bg-background/50 p-6 backdrop-blur-sm">
                <h3 className="mb-4 text-lg font-semibold">{data.name}</h3>
                <ul className="space-y-3">
                  {data.pricing.competitor.map((p) => (
                    <li key={p.plan} className="flex items-baseline justify-between">
                      <div>
                        <div className="text-sm font-medium">{p.plan}</div>
                        <div className="text-muted-foreground text-xs">{p.note}</div>
                      </div>
                      <div className="text-foreground/70 font-mono text-sm">{p.price}</div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why switch + who it's for */}
      <section className="border-t border-border/40 py-16 lg:py-20">
        <div className="container mx-auto px-6">
          <div className="mx-auto max-w-3xl space-y-8">
            <div>
              <h2 className="mb-3 text-2xl font-semibold tracking-tight">Why switch</h2>
              <p className="text-foreground/70 leading-relaxed">{data.whySwitch}</p>
            </div>
            <div>
              <h2 className="mb-3 text-2xl font-semibold tracking-tight">Who it&apos;s for</h2>
              <p className="text-foreground/70 leading-relaxed">{data.whoItsFor}</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border/40 py-16 lg:py-20">
        <div className="container mx-auto px-6 text-center">
          <h2 className="mb-4 text-3xl font-semibold tracking-tight sm:text-4xl">
            Ready to try GrabbaTime?
          </h2>
          <p className="text-foreground/60 mx-auto mb-8 max-w-xl">
            Free forever. No credit card. Upgrade to Pro any time.
          </p>
          <Button
            size="lg"
            className="h-12 rounded-xl border-x-0 border-t border-t-white/20 border-b border-b-black/20 bg-gradient-to-r from-violet-500 to-fuchsia-500 px-8 text-base font-medium shadow-lg shadow-violet-500/25 transition-all hover:-translate-y-0.5 hover:from-violet-600 hover:to-fuchsia-600 hover:shadow-violet-500/40"
            asChild
          >
            <Link href="/sign-up">
              Get started free
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Other comparisons */}
      <section className="border-t border-border/40 py-12">
        <div className="container mx-auto px-6">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Other comparisons
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {otherCompetitors.map((c) => (
                <Button key={c.slug} variant="outline" size="sm" asChild>
                  <Link href={`/vs/${c.slug}`}>GrabbaTime {c.linkLabel}</Link>
                </Button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
