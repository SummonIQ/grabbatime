'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useSession } from '@/lib/auth-client';

type BrokerEvent = {
  type: 'booking.created' | 'booking.cancelled' | 'booking.rescheduled' | 'ping';
  bookingId?: string;
  meetingTypeName?: string;
  guestName?: string;
  startTime?: string;
  timestamp: string;
};

/**
 * Subscribes to /api/dashboard/events/stream (SSE) for the duration of
 * the dashboard layout and shows toasts when new booking events come in.
 * Also refreshes the current page data so counts stay accurate. Works
 * even when the user has no webhook endpoints configured.
 */
export function LiveEventsListener() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const authReady = !isPending;
  const isAuthenticated = !!session?.user;

  useEffect(() => {
    if (!authReady) return;
    if (isAuthenticated) return;
    router.replace(`/sign-in?callbackUrl=${encodeURIComponent(pathname || '/dashboard')}`);
  }, [authReady, isAuthenticated, pathname, router]);

  useEffect(() => {
    if (!authReady || !isAuthenticated) {
      return;
    }

    let es: EventSource | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    const connect = () => {
      if (cancelled) return;
      try {
        es = new EventSource('/api/dashboard/events/stream');
      } catch {
        scheduleReconnect();
        return;
      }

      const handleBookingEvent = (raw: MessageEvent, kind: BrokerEvent['type']) => {
        let payload: BrokerEvent | null = null;
        try {
          payload = JSON.parse(raw.data) as BrokerEvent;
        } catch {
          return;
        }
        if (!payload) return;

        const guest = payload.guestName ?? 'A guest';
        const mt = payload.meetingTypeName ?? 'a meeting';

        if (kind === 'booking.created') {
          toast.success(`New booking: ${mt}`, {
            description: `with ${guest}`,
          });
        } else if (kind === 'booking.cancelled') {
          toast.info(`Booking cancelled: ${mt}`, {
            description: `by ${guest}`,
          });
        } else if (kind === 'booking.rescheduled') {
          toast.info(`Booking rescheduled: ${mt}`, {
            description: `${guest}`,
          });
        }

        // Refresh server components so new counts + lists show up.
        router.refresh();
      };

      es.addEventListener('booking.created', (e) => handleBookingEvent(e as MessageEvent, 'booking.created'));
      es.addEventListener('booking.cancelled', (e) => handleBookingEvent(e as MessageEvent, 'booking.cancelled'));
      es.addEventListener('booking.rescheduled', (e) => handleBookingEvent(e as MessageEvent, 'booking.rescheduled'));
      es.addEventListener('ping', () => {
        // Initial handshake, nothing to do.
      });

      es.onerror = () => {
        // Browser will also attempt native reconnect on transient errors,
        // but if it gives up (readyState CLOSED) we restart manually.
        if (es && es.readyState === EventSource.CLOSED) {
          es.close();
          es = null;
          scheduleReconnect();
        }
      };
    };

    const scheduleReconnect = () => {
      if (cancelled || reconnectTimer) return;
      reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        connect();
      }, 5_000);
    };

    connect();

    return () => {
      cancelled = true;
      if (es) es.close();
      if (reconnectTimer) clearTimeout(reconnectTimer);
    };
  }, [authReady, isAuthenticated, router]);

  return null;
}
