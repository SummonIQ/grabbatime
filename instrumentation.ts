/**
 * Next.js instrumentation entry point. Runs once per runtime (Node.js +
 * Edge) when the server starts. The sentry config modules themselves
 * no-op internally when NEXT_PUBLIC_SENTRY_DSN is missing, so local dev
 * and unconfigured deploys pay zero runtime cost. We keep the imports
 * unconditional so Turbopack includes them in the module graph.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./sentry.server.config');
  }
  if (process.env.NEXT_RUNTIME === 'edge') {
    await import('./sentry.edge.config');
  }
}

export async function onRequestError(
  err: unknown,
  request: {
    path: string;
    method: string;
    headers: Record<string, string | string[] | undefined>;
  },
  context: {
    routerKind: 'Pages Router' | 'App Router';
    routePath: string;
    routeType: 'render' | 'route' | 'action' | 'middleware';
  }
) {
  if (!process.env.NEXT_PUBLIC_SENTRY_DSN) return;
  const { captureRequestError } = await import('@sentry/nextjs');
  captureRequestError(err, request, context);
}
