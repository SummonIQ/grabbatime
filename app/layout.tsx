import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import { Suspense } from 'react';
import './globals.css';
import { Providers } from '@/components/providers';
import { CookieConsent } from '@/components/cookie-consent';
import { ConditionalAnalytics } from '@/components/conditional-analytics';
import { AnalyticsSetup } from '@/components/providers/analytics-setup';

const googleSiteVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  title: {
    default: 'GrabbaTime — Free Calendly Alternative with Scheduling That Just Works',
    template: '%s | GrabbaTime',
  },
  description:
    'GrabbaTime is the best free Calendly alternative. Unlimited bookings, calendar sync (Google, Outlook, Apple), email reminders, buffer times, and team scheduling — no credit card required. Open scheduling software for meetings, consultations, interviews, and sales calls.',
  keywords: [
    'calendly alternative',
    'free calendly alternative',
    'scheduling software',
    'meeting scheduler',
    'appointment booking software',
    'online appointment scheduler',
    'free scheduling app',
    'calendar booking',
    'google calendar scheduling',
    'outlook scheduling',
    'team scheduling software',
    'sales call scheduler',
    'interview scheduling',
    'consultation booking',
    'round robin scheduling',
    'cal.com alternative',
    'acuity alternative',
    'savvycal alternative',
    'squarespace scheduling alternative',
    'book a meeting link',
  ],
  authors: [{ name: 'GrabbaTime' }],
  creator: 'GrabbaTime',
  publisher: 'GrabbaTime',
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || 'https://grabbatime.com'
  ),
  alternates: {
    canonical: '/',
  },
  icons: {
    icon: '/icon.svg',
    apple: '/icon.svg',
  },
  openGraph: {
    title: 'GrabbaTime — Free Calendly Alternative with Scheduling That Just Works',
    description:
      'The best free Calendly alternative. Unlimited bookings, calendar sync, email reminders, team scheduling, and more — without the Calendly price tag.',
    type: 'website',
    siteName: 'GrabbaTime',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GrabbaTime — Free Calendly Alternative',
    description:
      'Calendly Pro features, free. Unlimited bookings, calendar sync, team scheduling, and more.',
  },
  verification: googleSiteVerification
    ? {
        google: googleSiteVerification,
      }
    : undefined,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable}`}
    >
      <body>
        <AnalyticsSetup>
          <Suspense>
            <Providers>{children}</Providers>
          </Suspense>
        </AnalyticsSetup>
        <ConditionalAnalytics />
        <CookieConsent />
      </body>
    </html>
  );
}
