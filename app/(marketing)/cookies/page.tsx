import type { Metadata } from 'next';
import { MarketingProse, MarketingSection } from '@/components/marketing/shell';

export const metadata: Metadata = {
  title: 'Cookie Policy | GrabbaTime',
  description:
    'How GrabbaTime uses cookies and local storage. What we set, why, and how to control them.',
  alternates: { canonical: '/cookies' },
};

export default function CookiesPage() {
  return (
    <MarketingSection>
      <MarketingProse>
        <h1>Cookie Policy</h1>
        <p>
          This page explains exactly what GrabbaTime stores in your browser, why, and how you can
          control it. We try to keep this list short and concrete instead of a generic boilerplate.
        </p>
        <p>
          <strong>Last updated:</strong> April 10, 2026.
        </p>

        <h2>The short version</h2>
        <ul>
          <li>
            We use a small number of cookies and a tiny amount of local storage to keep you signed
            in, remember your theme, and track basic anonymous product usage.
          </li>
          <li>
            We do <strong>not</strong> use advertising cookies, tracking pixels, or third-party
            marketing trackers.
          </li>
          <li>
            We do <strong>not</strong> sell or share your data with advertisers.
          </li>
          <li>
            You can disable analytics from the cookie banner that appears on your first visit.
          </li>
        </ul>

        <h2>What we set</h2>

        <h3>Strictly necessary</h3>
        <p>
          These are required for GrabbaTime to function. Disabling them will break sign-in, billing,
          and the booking flow.
        </p>
        <ul>
          <li>
            <strong>Session cookies</strong> — set by our authentication library (better-auth) when
            you sign in. They keep you logged into the dashboard until you sign out or the session
            expires.
          </li>
          <li>
            <strong>CSRF tokens</strong> — short-lived security tokens that protect your account
            against cross-site request forgery on form submissions.
          </li>
          <li>
            <strong>Stripe checkout & billing portal cookies</strong> — set by Stripe when you go
            through checkout or open the billing portal. Required for fraud prevention and PCI
            compliance. Stripe&apos;s own{' '}
            <a
              href="https://stripe.com/cookie-settings"
              target="_blank"
              rel="noopener noreferrer"
            >
              cookie policy
            </a>{' '}
            applies to those.
          </li>
        </ul>

        <h3>Preferences (local storage, not cookies)</h3>
        <p>
          These are stored as <code>localStorage</code> entries on your device. They never leave
          your browser.
        </p>
        <ul>
          <li>
            <strong>Theme</strong> — light or dark mode preference.
          </li>
          <li>
            <strong>Timezone override</strong> — if you pick a non-detected timezone on a booking
            page, we remember your choice for next time.
          </li>
          <li>
            <strong>Cookie consent decision</strong> — so we don&apos;t ask again on every page
            load.
          </li>
        </ul>

        <h3>Analytics (only with consent)</h3>
        <p>
          We use PostHog and Vercel Analytics to understand which features people use and which
          pages are slow. Both are loaded only after you accept analytics in the cookie banner.
        </p>
        <ul>
          <li>
            <strong>PostHog</strong> — sets a single anonymous distinct-id cookie used to
            de-duplicate page views. We do not feed it any personal data unless you sign in, in
            which case the user id is sent so we can correlate sessions to dashboard usage. Drop a
            note to <a href="mailto:support@grabbatime.com">support@grabbatime.com</a> to request
            deletion of your analytics data. PostHog&apos;s{' '}
            <a
              href="https://posthog.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
            >
              privacy policy
            </a>{' '}
            applies.
          </li>
          <li>
            <strong>Vercel Analytics &amp; Speed Insights</strong> — first-party, cookieless
            performance monitoring. No personal data is collected.
          </li>
        </ul>

        <h2>Managing your preferences</h2>
        <p>
          The cookie banner that appeared on your first visit lets you accept or decline analytics.
          You can change your mind at any time by clearing your browser cookies for grabbatime.com
          and reloading — the banner will re-appear.
        </p>
        <p>
          You can also block all third-party cookies in your browser settings. GrabbaTime will
          continue to work with strictly-necessary cookies only.
        </p>

        <h2>Third-party services</h2>
        <p>
          Beyond the analytics tools above, the only third-party services that can set cookies on
          our domain are payment providers (Stripe), calendar OAuth providers (Google, Microsoft,
          Apple) when you initiate a connection, and email/SMS providers (Resend, Twilio) — none of
          which set tracking cookies in the GrabbaTime app itself.
        </p>

        <h2>Updates</h2>
        <p>
          We&apos;ll update this page whenever we add or remove a cookie or storage entry. The{' '}
          <em>Last updated</em> date at the top reflects the most recent change.
        </p>

        <h2>Questions</h2>
        <p>
          Email <a href="mailto:support@grabbatime.com">support@grabbatime.com</a> and we&apos;ll
          get back to you.
        </p>
      </MarketingProse>
    </MarketingSection>
  );
}
