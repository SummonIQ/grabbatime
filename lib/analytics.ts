'use client';

import posthog from 'posthog-js';
import type { EventPropertyValue } from '@summoniq/signalsplash-client-sdk';

type Properties = Record<string, EventPropertyValue>;
type SignalSplashAnalytics = {
  track: (event: string, properties?: Properties) => void;
  identify: (userId: string, properties?: Properties) => void;
  reset: () => void;
};

let initialized = false;
let signalSplashAnalytics: SignalSplashAnalytics | null = null;

function isPostHogEnabled() {
  return process.env.NEXT_PUBLIC_ENABLE_POSTHOG === 'true' && Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY);
}

export function bindSignalSplashAnalytics(analytics: SignalSplashAnalytics) {
  signalSplashAnalytics = analytics;
}

export function unbindSignalSplashAnalytics() {
  signalSplashAnalytics = null;
}

export function initAnalytics() {
  if (!isPostHogEnabled()) return;
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return;

  if (initialized) return;

  if (typeof window !== 'undefined' && !window.location.hash.includes('__posthog=')) {
    window.localStorage.removeItem('_postHogToolbarParams');
  }

  posthog.init(key, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://app.posthog.com',
    capture_pageview: false,
    autocapture: true,
  });

  initialized = true;
}

export function track(event: string, properties?: Properties) {
  signalSplashAnalytics?.track(event, properties);
  if (!isPostHogEnabled()) return;
  posthog.capture(event, properties);
}

export function identify(userId: string, properties?: Properties) {
  signalSplashAnalytics?.identify(userId, properties);
  if (!isPostHogEnabled()) return;
  posthog.identify(userId, properties);
}

export function reset() {
  signalSplashAnalytics?.reset();
  if (!isPostHogEnabled()) return;
  posthog.reset();
}

export function capturePageview(url: string) {
  if (!isPostHogEnabled()) return;
  posthog.capture('$pageview', { $current_url: url });
}
