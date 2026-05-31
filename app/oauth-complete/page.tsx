'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, XCircle } from 'lucide-react';

export default function OAuthCompletePage() {
  const searchParams = useSearchParams();
  const hasError = searchParams.has('integrationError');
  const rawError = searchParams.get('integrationError');
  const error = hasError ? rawError || 'Integration failed. Check the server logs for details.' : null;
  const connected = searchParams.get('integrationConnected');
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    if (error) return;

    if (connected && window.opener && !window.opener.closed) {
      window.opener.postMessage(
        { type: 'oauth:complete', integration: connected },
        window.location.origin
      );

      const timeout = window.setTimeout(() => {
        window.close();
      }, 150);

      return () => window.clearTimeout(timeout);
    }

    const interval = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(interval);
          window.close();
          return 0;
        }
        return c - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [connected, error]);

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background p-6">
        <XCircle className="h-10 w-10 text-destructive" />
        <p className="text-sm font-medium">Connection failed</p>
        <p className="text-muted-foreground max-w-sm text-center text-xs">{error}</p>
        <button
          type="button"
          onClick={() => window.close()}
          className="mt-2 text-xs text-violet-400 hover:underline"
        >
          Close window
        </button>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background p-6">
      <CheckCircle2 className="h-10 w-10 text-emerald-500" />
      <p className="text-sm font-medium">
        {connected ? 'Connected!' : 'Processing...'}
      </p>
      <p className="text-muted-foreground text-xs">
        This window will close in {countdown}s
      </p>
    </div>
  );
}
