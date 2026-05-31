'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) setVisible(true);
  }, []);

  const accept = () => {
    localStorage.setItem('cookie-consent', 'accepted');
    setVisible(false);
  };

  const decline = () => {
    localStorage.setItem('cookie-consent', 'declined');
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-lg animate-in slide-in-from-bottom-4 fade-in duration-300">
      <div className="rounded-xl border border-border/50 bg-card p-4 shadow-lg backdrop-blur-sm">
        <p className="text-sm text-muted-foreground">
          We use cookies for analytics to improve your experience.{' '}
          <Link href="/cookies" className="text-violet-400 hover:underline">
            Learn more
          </Link>
        </p>
        <div className="mt-3 flex gap-2">
          <Button size="sm" onClick={accept}>
            Accept
          </Button>
          <Button size="sm" variant="ghost" onClick={decline}>
            Decline
          </Button>
        </div>
      </div>
    </div>
  );
}

export function useAnalyticsConsent() {
  const [consented, setConsented] = useState(false);

  useEffect(() => {
    setConsented(localStorage.getItem('cookie-consent') === 'accepted');
  }, []);

  return consented;
}
