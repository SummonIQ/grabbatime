import Link from 'next/link';
import {
  ListTodo,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Database,
  Shield,
  CreditCard,
  Mail,
  Plug,
  Globe,
  BarChart3,
  Bug,
  Lock,
  Zap,
} from 'lucide-react';

interface EnvGroup {
  name: string;
  icon: React.ElementType;
  vars: { key: string; label: string; required?: boolean }[];
}

const envGroups: EnvGroup[] = [
  {
    name: 'Core',
    icon: Database,
    vars: [
      { key: 'DATABASE_URL', label: 'Database', required: true },
      { key: 'BETTER_AUTH_SECRET', label: 'Auth secret', required: true },
      { key: 'NEXT_PUBLIC_APP_URL', label: 'App URL' },
    ],
  },
  {
    name: 'OAuth providers',
    icon: Shield,
    vars: [
      { key: 'GOOGLE_CLIENT_ID', label: 'Google OAuth' },
      { key: 'GITHUB_CLIENT_ID', label: 'GitHub OAuth' },
      { key: 'MICROSOFT_CLIENT_ID', label: 'Microsoft OAuth' },
    ],
  },
  {
    name: 'Payments',
    icon: CreditCard,
    vars: [
      { key: 'STRIPE_SECRET_KEY', label: 'Stripe secret key' },
      { key: 'NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY', label: 'Stripe publishable key' },
      { key: 'STRIPE_WEBHOOK_SECRET', label: 'Webhook secret' },
      { key: 'STRIPE_PRO_PRICE_ID', label: 'Pro price ID' },
      { key: 'STRIPE_TEAM_PRICE_ID', label: 'Team price ID' },
    ],
  },
  {
    name: 'Email',
    icon: Mail,
    vars: [
      { key: 'RESEND_API_KEY', label: 'Resend API key' },
      { key: 'RESEND_FROM_EMAIL', label: 'Resend from address' },
    ],
  },
  {
    name: 'Integrations',
    icon: Plug,
    vars: [
      { key: 'HUBSPOT_CLIENT_ID', label: 'HubSpot' },
    ],
  },
  {
    name: 'Monitoring',
    icon: Bug,
    vars: [
      { key: 'NEXT_PUBLIC_SENTRY_DSN', label: 'Sentry DSN' },
      { key: 'SENTRY_ORG', label: 'Sentry org' },
      { key: 'SENTRY_PROJECT', label: 'Sentry project' },
      { key: 'SENTRY_AUTH_TOKEN', label: 'Sentry auth token' },
      { key: 'NEXT_PUBLIC_POSTHOG_KEY', label: 'PostHog' },
      { key: 'NEXT_PUBLIC_POSTHOG_HOST', label: 'PostHog host' },
    ],
  },
  {
    name: 'Infrastructure',
    icon: Zap,
    vars: [
      { key: 'UPSTASH_REDIS_REST_URL', label: 'Upstash Redis URL' },
      { key: 'UPSTASH_REDIS_REST_TOKEN', label: 'Upstash Redis token' },
      { key: 'VERCEL_API_TOKEN', label: 'Vercel API token' },
      { key: 'VERCEL_PROJECT_ID', label: 'Vercel project ID' },
    ],
  },
  {
    name: 'Security',
    icon: Lock,
    vars: [
      { key: 'OAUTH_STATE_SECRET', label: 'OAuth state secret' },
      { key: 'BOOKING_ACTION_TOKEN_SECRET', label: 'Booking token secret' },
      { key: 'API_KEY_PEPPER', label: 'API key pepper' },
      { key: 'CRON_SECRET', label: 'Cron secret' },
    ],
  },
  {
    name: 'Domain',
    icon: Globe,
    vars: [
      { key: 'NEXT_PUBLIC_HOST', label: 'Public host' },
      { key: 'VERCEL_URL', label: 'Vercel URL' },
    ],
  },
];

function EnvStatus({ configured, label, required }: { configured: boolean; label: string; required?: boolean }) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-sm text-gray-600 dark:text-gray-400">
        {label}
        {required && <span className="ml-1 text-xs text-red-400">*</span>}
      </span>
      {configured ? (
        <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-500" />
      ) : (
        <XCircle className="h-4 w-4 text-gray-300 dark:text-gray-600" />
      )}
    </div>
  );
}

const quickLinks = [
  { name: 'Vercel Dashboard', href: 'https://vercel.com/dashboard' },
  { name: 'Sentry', href: 'https://sentry.io' },
  { name: 'Upstash Console', href: 'https://console.upstash.com' },
  { name: 'Stripe Dashboard', href: 'https://dashboard.stripe.com' },
  { name: 'Resend', href: 'https://app.resend.com' },
  { name: 'HubSpot', href: 'https://app.hubspot.com' },
  { name: 'Google Search Console', href: 'https://search.google.com/search-console' },
  { name: 'PostHog', href: 'https://app.posthog.com' },
];

// NEXT_PUBLIC_ vars must be read statically — process.env[dynamicKey] won't work
// because Next.js inlines them at build time via string replacement.
const publicEnvSnapshot: Record<string, boolean> = {
  NEXT_PUBLIC_SENTRY_DSN: !!process.env.NEXT_PUBLIC_SENTRY_DSN,
  NEXT_PUBLIC_POSTHOG_KEY: !!process.env.NEXT_PUBLIC_POSTHOG_KEY,
  NEXT_PUBLIC_POSTHOG_HOST: !!process.env.NEXT_PUBLIC_POSTHOG_HOST,
  NEXT_PUBLIC_APP_URL: !!process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_HOST: !!process.env.NEXT_PUBLIC_HOST,
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: !!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
  NEXT_PUBLIC_BETA_FEATURES_ENABLED: !!process.env.NEXT_PUBLIC_BETA_FEATURES_ENABLED,
  NEXT_PUBLIC_BETA_TEAMS_ENABLED: !!process.env.NEXT_PUBLIC_BETA_TEAMS_ENABLED,
};

export default function AdminPage() {
  const envStatus = envGroups.map((group) => ({
    ...group,
    vars: group.vars.map((v) => ({
      ...v,
      configured: v.key in publicEnvSnapshot
        ? publicEnvSnapshot[v.key]
        : !!process.env[v.key],
    })),
  }));

  const totalVars = envStatus.flatMap((g) => g.vars);
  const configuredCount = totalVars.filter((v) => v.configured).length;

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
        Admin
      </h1>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Site administration and setup overview.
      </p>

      {/* Env var status */}
      <div className="mt-6">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            Environment variables
          </h2>
          <span className="text-xs text-gray-400 dark:text-gray-500">
            {configuredCount}/{totalVars.length} configured
          </span>
        </div>

        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {envStatus.map((group) => {
            const groupConfigured = group.vars.filter((v) => v.configured).length;
            const allDone = groupConfigured === group.vars.length;
            return (
              <div
                key={group.name}
                className="rounded-xl border border-gray-200 bg-white p-4 dark:border-border/40 dark:bg-card"
              >
                <div className="flex items-center gap-2">
                  <group.icon className="h-4 w-4 text-gray-400" />
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    {group.name}
                  </h3>
                  {allDone && (
                    <CheckCircle2 className="ml-auto h-3.5 w-3.5 text-green-600 dark:text-green-500" />
                  )}
                </div>
                <div className="mt-2 space-y-0.5">
                  {group.vars.map((v) => (
                    <EnvStatus
                      key={v.key}
                      configured={v.configured}
                      label={v.label}
                      required={v.required}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick links + setup tasks */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-border/40 dark:bg-card">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-100 text-violet-600 dark:bg-violet-900/30 dark:text-violet-400">
              <ListTodo className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                Setup Tasks
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Step-by-step service setup instructions
              </p>
            </div>
          </div>
          <Link
            href="/admin/tasks"
            className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-violet-600 hover:text-violet-700 dark:text-violet-400 dark:hover:text-violet-300"
          >
            View tasks
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-border/40 dark:bg-card">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-600 dark:bg-white/5 dark:text-gray-400">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                Quick Links
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                External dashboards and services
              </p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {quickLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2.5 py-1 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:border-border/40 dark:text-gray-400 dark:hover:bg-white/5"
              >
                {link.name}
                <ExternalLink className="h-2.5 w-2.5" />
              </a>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-6 text-xs text-gray-400 dark:text-gray-500">
        Node {process.version} &middot; {process.env.NODE_ENV} &middot; {process.env.VERCEL_ENV || 'local'}
      </p>
    </div>
  );
}
