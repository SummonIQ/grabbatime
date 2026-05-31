'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle2, Circle } from 'lucide-react';

interface Task {
  id: string;
  title: string;
  steps: string[];
}

const tasks: Task[] = [
  {
    id: 'google-search-console',
    title: 'Google Search Console',
    steps: [
      'Go to https://search.google.com/search-console and sign in with Google.',
      'Click "Add property" and choose "URL prefix". Enter the production URL (e.g. https://grabbatime.com).',
      'Choose the "HTML tag" verification method. Copy the meta tag content value.',
      'Add the verification content as the GOOGLE_SITE_VERIFICATION env var in Vercel.',
      'Add <meta name="google-site-verification" content={env} /> in the root layout or via metadata.',
      'Deploy, then click "Verify" in Search Console.',
      'Submit the sitemap URL: https://grabbatime.com/sitemap.xml',
    ],
  },
  {
    id: 'slack',
    title: 'Slack workspace & notifications',
    steps: [
      'Go to https://api.slack.com/apps and click "Create New App" > "From scratch".',
      'Name it "GrabbaTime" and select your workspace.',
      'Under "OAuth & Permissions", add scopes: chat:write, incoming-webhook.',
      'Install the app to your workspace and copy the Bot User OAuth Token.',
      'Under "Incoming Webhooks", activate and create a webhook for your #notifications channel.',
      'Add SLACK_BOT_TOKEN and SLACK_WEBHOOK_URL as env vars in Vercel.',
      'Test with a curl POST to the webhook URL with {"text": "Hello from GrabbaTime!"}.',
    ],
  },
  {
    id: 'discord',
    title: 'Discord server & webhook',
    steps: [
      'Open Discord and create a server (or use an existing one).',
      'Go to Server Settings > Integrations > Webhooks > New Webhook.',
      'Name it "GrabbaTime", assign it to a channel (e.g. #notifications), and copy the webhook URL.',
      'Add DISCORD_WEBHOOK_URL as an env var in Vercel.',
      'Test with a curl POST: {"content": "Hello from GrabbaTime!"}.',
      'Optionally create a Discord bot at https://discord.com/developers/applications for richer integrations.',
    ],
  },
  {
    id: 'sentry',
    title: 'Sentry error monitoring',
    steps: [
      'Go to https://sentry.io and create a new Next.js project.',
      'Copy the DSN from the project settings.',
      'Add NEXT_PUBLIC_SENTRY_DSN as an env var in Vercel.',
      'Uncomment the withSentryConfig wrapper in next.config.ts.',
      'Set SENTRY_ORG, SENTRY_PROJECT, and SENTRY_AUTH_TOKEN env vars for source map uploads.',
      'Deploy and trigger a test error to confirm events appear in Sentry.',
    ],
  },
  {
    id: 'upstash-redis',
    title: 'Upstash Redis (rate limiting)',
    steps: [
      'Go to https://console.upstash.com and create a new Redis database.',
      'Select the region closest to your Vercel deployment.',
      'Copy the UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.',
      'Add both as env vars in Vercel.',
      'Verify the rate limiter works by hitting a rate-limited API route multiple times.',
    ],
  },
  {
    id: 'custom-domain',
    title: 'Custom domain',
    steps: [
      'In the Vercel dashboard, go to your project > Settings > Domains.',
      'Add your domain (e.g. grabbatime.com).',
      'Update DNS records at your registrar: add the CNAME or A records Vercel provides.',
      'Wait for DNS propagation and SSL certificate provisioning (usually minutes).',
      'Verify the site loads at the custom domain.',
      'Set up a redirect from www to apex (or vice versa) in Vercel domain settings.',
    ],
  },
];

export default function SetupTasksPage() {
  const [completed, setCompleted] = useState<Set<string>>(() => {
    if (typeof window === 'undefined') return new Set();
    try {
      const saved = localStorage.getItem('admin-setup-tasks');
      return saved ? new Set(JSON.parse(saved) as string[]) : new Set();
    } catch {
      return new Set();
    }
  });

  function toggle(id: string) {
    setCompleted((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      localStorage.setItem('admin-setup-tasks', JSON.stringify([...next]));
      return next;
    });
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
        Setup Tasks
      </h1>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Step-by-step instructions for setting up third-party services. Progress is saved locally.
      </p>
      <p className="mt-2 text-xs text-gray-400 dark:text-gray-500">
        {completed.size} of {tasks.length} complete
      </p>

      <div className="mt-6 space-y-4">
        {tasks.map((task) => {
          const done = completed.has(task.id);
          return (
            <div
              key={task.id}
              className={cn(
                'rounded-xl border bg-white p-5 transition-colors dark:bg-card',
                done
                  ? 'border-green-200 dark:border-green-900/40'
                  : 'border-gray-200 dark:border-border/40'
              )}
            >
              <button
                type="button"
                onClick={() => toggle(task.id)}
                className="flex w-full items-center gap-3 text-left"
              >
                {done ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600 dark:text-green-500" />
                ) : (
                  <Circle className="h-5 w-5 shrink-0 text-gray-300 dark:text-gray-600" />
                )}
                <span
                  className={cn(
                    'text-sm font-semibold',
                    done
                      ? 'text-green-700 line-through dark:text-green-500'
                      : 'text-gray-900 dark:text-gray-100'
                  )}
                >
                  {task.title}
                </span>
              </button>

              {!done && (
                <ol className="mt-3 ml-8 list-decimal space-y-1.5 text-sm text-gray-600 dark:text-gray-400">
                  {task.steps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
