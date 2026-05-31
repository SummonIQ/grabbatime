'use client';

import { Analytics } from '@vercel/analytics/next';
import { useAnalyticsConsent } from '@/components/cookie-consent';

export function ConditionalAnalytics() {
  const consented = useAnalyticsConsent();
  if (!consented) return null;
  return <Analytics />;
}
