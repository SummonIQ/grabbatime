'use client';

import { useEffect } from 'react';
import { AnalyticsProvider, WebVitals, useAnalytics } from '@summoniq/signalsplash-client-sdk/react';
import type { AnalyticsConfig } from '@summoniq/signalsplash-client-sdk';
import { useSession } from '@/lib/auth-client';
import { bindSignalSplashAnalytics, unbindSignalSplashAnalytics } from '@/lib/analytics';

const envEndpoint = process.env.NEXT_PUBLIC_ANALYTICS_ENDPOINT?.trim();
const defaultEndpoint =
  process.env.NODE_ENV === 'production' ? 'https://api.signalsplash.com/api/events' : '';
const resolvedEndpoint = envEndpoint || defaultEndpoint;
const isEnabled =
  process.env.NEXT_PUBLIC_ANALYTICS_ENABLED !== 'false' && Boolean(resolvedEndpoint);

const config: AnalyticsConfig = {
  appId: 'grabbatime',
  endpoint: resolvedEndpoint || undefined,
  enabled: isEnabled,
  debug: process.env.NODE_ENV === 'development',
  trackPageViews: true,
  trackWebVitals: true,
  sessionTimeout: 30,
  respectDoNotTrack: true,
};

function AnalyticsIdentify() {
  const { data: session } = useSession();
  const { identify, reset, track } = useAnalytics();

  useEffect(() => {
    bindSignalSplashAnalytics({ identify, reset, track });
    return () => unbindSignalSplashAnalytics();
  }, [identify, reset, track]);

  useEffect(() => {
    if (!session?.user) return;
    const { id, email, name } = session.user;
    identify(id, { email: email ?? undefined, name: name ?? undefined });
  }, [session?.user?.id, session?.user?.email, session?.user?.name, identify]);

  return null;
}

export function AnalyticsSetup({ children }: { children: React.ReactNode }) {
  return (
    <AnalyticsProvider config={config}>
      <WebVitals />
      <AnalyticsIdentify />
      {children}
    </AnalyticsProvider>
  );
}
