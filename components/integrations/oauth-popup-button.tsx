'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';

import { Button, type ButtonProps } from '@/components/ui/button';

type OAuthPopupButtonProps = Omit<ButtonProps, 'asChild' | 'onClick'> & {
  href: string;
  popupWidth?: number;
  popupHeight?: number;
  popupName?: string;
};

export function OAuthPopupButton({
  href,
  popupWidth = 520,
  popupHeight = 720,
  popupName = 'oauth',
  children,
  ...buttonProps
}: OAuthPopupButtonProps) {
  const router = useRouter();
  const intervalRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
  const popupRef = React.useRef<Window | null>(null);
  const didCompleteRef = React.useRef(false);

  const refreshParent = React.useCallback(() => {
    router.refresh();
  }, [router]);

  React.useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (!event.data || typeof event.data !== 'object') return;
      if ((event.data as { type?: string }).type !== 'oauth:complete') return;

      didCompleteRef.current = true;

      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }

      if (popupRef.current && !popupRef.current.closed) {
        popupRef.current.close();
      }

      popupRef.current = null;
      didCompleteRef.current = false;
      refreshParent();
    };

    window.addEventListener('message', handleMessage);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      window.removeEventListener('message', handleMessage);
    };
  }, [refreshParent]);

  return (
    <Button
      {...buttonProps}
      onClick={() => {
        const left = Math.floor((screen.width - popupWidth) / 2);
        const top = Math.floor((screen.height - popupHeight) / 2);

        const w = window.open(
          href,
          popupName,
          `width=${popupWidth},height=${popupHeight},left=${left},top=${top}`
        );

        if (!w) {
          window.location.href = href;
          return;
        }

        popupRef.current = w;
        w.focus();

        if (intervalRef.current) clearInterval(intervalRef.current);
        intervalRef.current = setInterval(() => {
          if (w.closed) {
            if (intervalRef.current) clearInterval(intervalRef.current);
            intervalRef.current = null;
            popupRef.current = null;
            didCompleteRef.current = false;
          }
        }, 500);
      }}
    >
      {children}
    </Button>
  );
}
