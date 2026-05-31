import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Archive,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Image as ImageIcon,
  Layers,
  Link2,
  MessageSquare,
  Search,
  Settings,
  Shield,
  UserX,
  Webhook,
  Zap,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MarketingSection } from '@/components/marketing/shell';

export const metadata: Metadata = {
  title: 'Help Center | GrabbaTime',
  description:
    'How to use GrabbaTime — booking links, calendar sync, analytics, integrations, archiving, bulk actions, webhooks, Slack and Discord.',
  alternates: { canonical: '/help' },
};

type Topic = {
  icon: React.ReactNode;
  title: string;
  description: string;
};

export default function HelpPage() {
  const gettingStarted: Topic[] = [
    {
      icon: <Link2 className="h-5 w-5" />,
      title: 'Share your booking link',
      description:
        'Reserve a username, create a meeting type, and share the public link. Guests can pick a time and book themselves in seconds.',
    },
    {
      icon: <Clock className="h-5 w-5" />,
      title: 'Set availability',
      description:
        'Working hours per day, multiple slots, buffers before/after, minimum notice, and per-day or per-week booking limits.',
    },
    {
      icon: <Calendar className="h-5 w-5" />,
      title: 'Connect calendars',
      description:
        'Two-way sync with Google Calendar, Outlook / Microsoft 365, Apple iCloud, and any ICS feed. Conflicts block your slots automatically.',
    },
    {
      icon: <Settings className="h-5 w-5" />,
      title: 'Customize meeting types',
      description:
        'Different durations, slugs, colors, custom questions, conferencing provider (Zoom or Google Meet), and payment requirements.',
    },
  ];

  const newFeatures: Topic[] = [
    {
      icon: <BarChart3 className="h-5 w-5" />,
      title: 'Analytics dashboard',
      description:
        'Pro: peak-times heatmap, day-of-week patterns, cancellation rate, lead time distribution, status breakdown, revenue, and per-meeting-type drilldown.',
    },
    {
      icon: <Search className="h-5 w-5" />,
      title: 'Search & filter bookings',
      description:
        'Find any booking by guest name or email, filter by status, date range (upcoming, past, this week, this month, last 30), or meeting type, then page through with 20 per page.',
    },
    {
      icon: <Download className="h-5 w-5" />,
      title: 'Export bookings to CSV',
      description:
        'One-click CSV export from the bookings filter bar honors your active filters. Analytics has a CSV export for the last 30 days too.',
    },
    {
      icon: <Layers className="h-5 w-5" />,
      title: 'Bulk actions',
      description:
        'Cancel or mark-no-show every booking matching your current filters in one click. Already-cancelled rows are skipped automatically.',
    },
    {
      icon: <UserX className="h-5 w-5" />,
      title: 'No-show tracking',
      description:
        'Mark a guest as no-show from the booking actions menu. Filter and analyze them separately so they don\'t skew your cancellation stats.',
    },
    {
      icon: <Archive className="h-5 w-5" />,
      title: 'Archive meeting types',
      description:
        'Stop offering a meeting type without losing its history. Archived types are hidden from the public booking page but every existing booking and analytic stays intact. Restorable any time.',
    },
    {
      icon: <ImageIcon className="h-5 w-5" />,
      title: 'Upload your logo',
      description:
        'Pro: upload your own logo from the Customize tab. It appears at the top of your public booking page next to your headline.',
    },
    {
      icon: <MessageSquare className="h-5 w-5" />,
      title: 'Slack & Discord notifications',
      description:
        'Pro: paste an incoming webhook URL from Slack or Discord and get formatted alerts whenever a booking is created, cancelled, or rescheduled.',
    },
    {
      icon: <Webhook className="h-5 w-5" />,
      title: 'Webhooks with retry',
      description:
        'Pro: signed JSON webhooks for booking events, full delivery history, and one-click retry from the developer page when an endpoint had a transient outage.',
    },
    {
      icon: <CheckCircle2 className="h-5 w-5" />,
      title: 'Guest self-serve',
      description:
        'Confirmation emails include a manage link so guests can cancel or reschedule themselves without going through you.',
    },
    {
      icon: <Shield className="h-5 w-5" />,
      title: 'Two-factor authentication',
      description:
        'Enable 2FA from settings to require a TOTP code on every sign-in. We support any authenticator app.',
    },
    {
      icon: <Zap className="h-5 w-5" />,
      title: 'Workflows & automations',
      description:
        'Pro: trigger emails, SMS, or webhook actions when a booking is created, cancelled, or rescheduled. The email editor has variable chips and a live preview.',
    },
  ];

  const faqs = [
    {
      q: 'Why can\'t my guest book a time?',
      a: 'It\'s usually one of: (1) you have no working hours set on that day, (2) your minimum-notice setting blocks the requested slot, (3) a connected calendar has a conflict you forgot about, or (4) the meeting type is archived or inactive. Check the Availability page first, then the Calendar view.',
    },
    {
      q: 'How do I avoid back-to-back meetings?',
      a: 'Open the meeting type and set Buffer Before / Buffer After. You can also cap bookings per day or per week so a slow drip from a public link can\'t blow up your calendar.',
    },
    {
      q: 'Does GrabbaTime have a free plan?',
      a: 'Yes. Free includes 2 meeting types, unlimited bookings, calendar sync (Google, Outlook, Apple, ICS), email reminders, buffers, booking limits, team scheduling, guest self-serve, and your own booking page URL. Pro at $12/mo unlocks analytics, AI suggestions, workflows, custom branding, payments, Slack/Discord, webhooks, and the API.',
    },
    {
      q: 'How do I collect payment for a meeting?',
      a: 'On Pro: connect your Stripe account from the Billing page, then turn on Require Payment for any meeting type and set an amount. Guests pay through Stripe Checkout before the booking is confirmed.',
    },
    {
      q: 'What happens to my bookings if I delete a meeting type?',
      a: 'Deleting was destructive — it cascaded and wiped every booking attached. As of April 2026 the default action is "Archive" instead, which hides the meeting type from your public page but keeps every existing booking and analytic intact. You can permanently delete only if it has zero bookings.',
    },
    {
      q: 'How do I retry a failed webhook?',
      a: 'Open the Developer page, expand the endpoint that failed, and click the retry icon next to any delivery in the history. It re-sends the original payload and creates a new delivery row regardless of outcome.',
    },
    {
      q: 'Can I send a test event to my Slack channel?',
      a: 'Yes. On the Developer page, each endpoint (including Slack and Discord) has a Test button that fires a synthetic booking.created payload. Use it to verify your setup before going live.',
    },
    {
      q: 'How do I get support?',
      a: 'Email support@grabbatime.com or use the Contact page. We typically respond within one business day.',
    },
  ];

  return (
    <div>
      <MarketingSection className="border-b">
        <h1 className="text-4xl font-bold tracking-tight">Help Center</h1>
        <p className="text-muted-foreground mt-4 text-lg">
          Quick answers, practical guidance, and links to the docs.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/docs">Read docs</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/contact">Contact support</Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/changelog">What&apos;s new</Link>
          </Button>
        </div>
      </MarketingSection>

      <MarketingSection className="bg-accent/30">
        <h2 className="text-3xl font-bold tracking-tight">Getting started</h2>
        <p className="text-muted-foreground mt-3">
          The four things to set up before sharing your first link.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {gettingStarted.map((t) => (
            <Card key={t.title}>
              <CardHeader>
                <div className="bg-primary/10 text-primary mb-3 flex h-10 w-10 items-center justify-center rounded-lg">
                  {t.icon}
                </div>
                <CardTitle className="text-base">{t.title}</CardTitle>
                <CardDescription>{t.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </MarketingSection>

      <MarketingSection>
        <h2 className="text-3xl font-bold tracking-tight">Features</h2>
        <p className="text-muted-foreground mt-3">
          Everything you can do with GrabbaTime today. Items marked Pro are part of the $12/mo
          plan.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {newFeatures.map((t) => (
            <Card key={t.title}>
              <CardHeader>
                <div className="bg-primary/10 text-primary mb-3 flex h-10 w-10 items-center justify-center rounded-lg">
                  {t.icon}
                </div>
                <CardTitle className="text-base">{t.title}</CardTitle>
                <CardDescription>{t.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>

        <div className="bg-background mt-12 rounded-xl border p-6">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-pink-500 to-purple-600 text-white">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <div className="text-lg font-semibold">Want the step-by-step?</div>
              <div className="text-muted-foreground mt-1 text-sm">
                The docs cover product setup, design guidelines, and developer reference.
              </div>
              <div className="mt-4">
                <Button asChild>
                  <Link href="/docs">Go to docs</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </MarketingSection>

      <MarketingSection>
        <h2 className="text-3xl font-bold tracking-tight">FAQs</h2>
        <p className="text-muted-foreground mt-3">
          Eight quick answers to the most common questions.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {faqs.map((faq) => (
            <Card key={faq.q}>
              <CardHeader>
                <CardTitle className="text-base">{faq.q}</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground text-sm leading-relaxed">
                {faq.a}
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="bg-accent/30 mt-12 flex flex-wrap items-center justify-between gap-4 rounded-xl border p-6">
          <div>
            <div className="text-lg font-semibold">Still stuck?</div>
            <div className="text-muted-foreground mt-1 text-sm">
              Send a message and we&apos;ll help you out.
            </div>
          </div>
          <Button asChild>
            <Link href="/contact">Contact support</Link>
          </Button>
        </div>
      </MarketingSection>
    </div>
  );
}
