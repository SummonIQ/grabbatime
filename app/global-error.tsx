'use client';

import './globals.css';

export default function GlobalError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  return (
    <html lang="en">
      <body className="bg-background text-foreground flex min-h-screen items-center justify-center p-6">
        <main className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-sm">
          <p className="text-muted-foreground text-sm">Application Error</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">Something went wrong</h1>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            An unexpected error interrupted this page. Try rendering the route again. If it keeps
            happening, check the server logs and the error digest.
          </p>
          {error.digest ? (
            <p className="text-muted-foreground mt-3 text-xs">Digest: {error.digest}</p>
          ) : null}
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() => unstable_retry()}
              className="bg-primary text-primary-foreground inline-flex h-10 items-center justify-center rounded-md px-4 text-sm font-medium"
            >
              Try again
            </button>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="border-input bg-background inline-flex h-10 items-center justify-center rounded-md border px-4 text-sm font-medium"
            >
              Go home
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
