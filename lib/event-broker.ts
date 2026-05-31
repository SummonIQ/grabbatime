/**
 * In-memory pub/sub broker for server-sent events per user.
 *
 * Limitation: this only works within a single serverless instance. With
 * Fluid Compute on Vercel the same instance handles many concurrent
 * requests, so dashboards connected to the same instance will receive
 * events from booking mutations that also land on that instance. Events
 * from a different instance won't reach them. For multi-instance fan-out
 * we'd swap this for Redis pub/sub or Vercel KV. For an MVP the in-
 * memory version is fine and avoids adding infrastructure.
 *
 * The broker stores a Set of per-connection subscribers keyed by userId.
 * Each subscriber is a callback the SSE route registers when a client
 * connects. Publish fires the callback synchronously for every listener.
 */

export type BrokerEvent = {
  type: 'booking.created' | 'booking.cancelled' | 'booking.rescheduled' | 'ping';
  bookingId?: string;
  meetingTypeName?: string;
  guestName?: string;
  startTime?: string;
  timestamp: string;
};

type Subscriber = (event: BrokerEvent) => void;

type Store = Map<string, Set<Subscriber>>;

declare global {
  var __grabbatimeEventBroker: Store | undefined;
}

function getStore(): Store {
  if (!globalThis.__grabbatimeEventBroker) {
    globalThis.__grabbatimeEventBroker = new Map();
  }
  return globalThis.__grabbatimeEventBroker;
}

export function subscribe(userId: string, subscriber: Subscriber): () => void {
  const store = getStore();
  let set = store.get(userId);
  if (!set) {
    set = new Set();
    store.set(userId, set);
  }
  set.add(subscriber);

  // Return an unsubscribe function the SSE route calls when the client closes.
  return () => {
    const current = store.get(userId);
    if (!current) return;
    current.delete(subscriber);
    if (current.size === 0) {
      store.delete(userId);
    }
  };
}

export function publish(userId: string, event: BrokerEvent): void {
  const set = getStore().get(userId);
  if (!set) return;
  for (const subscriber of set) {
    try {
      subscriber(event);
    } catch (err) {
      console.error('Error in event subscriber:', err);
    }
  }
}

export function hasSubscribers(userId: string): boolean {
  const set = getStore().get(userId);
  return !!set && set.size > 0;
}
