import * as Sentry from '@sentry/nextjs';

// Gate the init call inside the module so instrumentation.ts can import
// this unconditionally (which Turbopack requires) without paying any
// runtime cost when the DSN is missing.
if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    environment: process.env.VERCEL_ENV || process.env.NODE_ENV || 'development',
    // Tracing is opt-in via env — keep it 0 by default so new deployments
    // don't accidentally burn through a Sentry quota.
    tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE || '0'),
    sendDefaultPii: false,
    // Drop noisy expected errors before they ship to Sentry.
    ignoreErrors: [
      'Unauthorized',
      'Not Found',
      /^Failed to fetch$/,
      /^Load failed$/,
      /NEXT_NOT_FOUND/,
      /NEXT_REDIRECT/,
    ],
  });
}
