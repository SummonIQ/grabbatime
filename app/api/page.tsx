import type { Metadata } from 'next';
import Link from 'next/link';
import { Code2, Webhook, Zap } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export const metadata: Metadata = {
  title: 'API | GrabbaTime',
  description: 'Build on top of GrabbaTime with API access and signed booking webhooks.',
};

export default function ApiMarketingPage() {
  const capabilities = [
    {
      icon: <Code2 className="h-5 w-5" />,
      title: 'REST endpoints',
      description: 'Integrate with existing endpoints and build internal workflows.',
      bullets: [
        'Meeting types CRUD (internal)',
        'Bookings create/cancel/reschedule',
        'Availability + slot lookup',
      ],
    },
    {
      icon: <Webhook className="h-5 w-5" />,
      title: 'Webhooks',
      description: 'Signed event delivery for booking lifecycle events.',
      bullets: ['booking.created', 'booking.cancelled', 'booking.rescheduled'],
    },
    {
      icon: <Zap className="h-5 w-5" />,
      title: 'Workflow automation',
      description:
        'Turn booked meetings into actions (today via email + scheduled reminders; more coming soon).',
      bullets: ['Create CRM records', 'Post notifications', 'Kick off onboarding sequences'],
    },
  ];

  const steps = [
    {
      title: '1. Start with the docs',
      description: 'Get the overview and find the endpoints you need.',
    },
    {
      title: '2. Authenticate safely',
      description: 'Use API keys with scopes for public API access.',
    },
    {
      title: '3. Add webhooks',
      description: 'Create signed webhook endpoints from the dashboard developer page.',
    },
    {
      title: '4. Ship your workflow',
      description: 'Automate your scheduling ops and get time back immediately.',
    },
  ];

  return (
    <div>
      <section className="border-b">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-3xl">
            <h1 className="text-4xl font-bold tracking-tight">API & webhooks</h1>
            <p className="text-muted-foreground mt-4 text-lg">
              Build custom scheduling workflows on top of GrabbaTime. Keep your product, CRM, and
              internal tools in sync.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/docs">Read docs</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/contact">Ask a question</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-accent/30">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-3xl">
            <h2 className="text-3xl font-bold tracking-tight">What you can build</h2>
            <p className="text-muted-foreground mt-3">
              A few common patterns teams use to automate scheduling.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {capabilities.map((c) => (
              <Card key={c.title}>
                <CardHeader>
                  <div className="bg-primary/10 text-primary mb-3 flex h-10 w-10 items-center justify-center rounded-lg">
                    {c.icon}
                  </div>
                  <CardTitle>{c.title}</CardTitle>
                  <CardDescription>{c.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="text-muted-foreground space-y-2 text-sm">
                    {c.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="bg-background mt-12 rounded-xl border p-6">
            <div className="text-lg font-semibold">Quick start path</div>
            <div className="text-muted-foreground mt-2 text-sm">
              A simple way to get value fast.
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {steps.map((s) => (
                <Card key={s.title}>
                  <CardHeader>
                    <CardTitle className="text-base">{s.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-muted-foreground text-sm">
                    {s.description}
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/docs">Go to docs</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/integrations">See integrations</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t">
        <div className="container mx-auto px-4 py-16">
          <div className="rounded-2xl bg-linear-to-br from-pink-500 to-purple-600 px-6 py-10 text-white">
            <div className="max-w-3xl">
              <h2 className="text-3xl font-bold tracking-tight">Want help wiring it up?</h2>
              <p className="mt-3 text-white/90">
                Tell us your workflow and we’ll suggest the fastest path.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button variant="secondary" asChild>
                  <Link href="/contact">Contact us</Link>
                </Button>
                <Button className="bg-white/10 text-white hover:bg-white/20" asChild>
                  <Link href="/sign-up">Start building</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
