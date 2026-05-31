import { NextRequest } from 'next/server';
import { getApiUser } from '@/lib/api-auth';
import { subscribe, type BrokerEvent } from '@/lib/event-broker';

// Keep the connection alive forever from the client's perspective. Fluid
// Compute lets us hold a long-lived response without the old 60s cap. We
// still emit a heartbeat comment every 25s so intermediate proxies don't
// close the stream.
export const dynamic = 'force-dynamic';

// GET /api/dashboard/events/stream — SSE stream of booking events for the
// authenticated user. The dashboard subscribes on mount and shows toasts.
export async function GET(req: NextRequest) {
  const user = await getApiUser(req);
  if (!user) {
    return new Response('Unauthorized', { status: 401 });
  }

  const encoder = new TextEncoder();
  let unsubscribe: (() => void) | null = null;
  let heartbeat: ReturnType<typeof setInterval> | null = null;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (event: BrokerEvent) => {
        try {
          const data = `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`;
          controller.enqueue(encoder.encode(data));
        } catch {
          // Connection closed; cleanup handled by cancel()
        }
      };

      // Kick off with a hello so the client knows the stream is live.
      send({
        type: 'ping',
        timestamp: new Date().toISOString(),
      });

      unsubscribe = subscribe(user.id, send);

      // Heartbeat every 25s keeps proxies from closing idle connections.
      heartbeat = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(`: heartbeat\n\n`));
        } catch {
          // ignore — cancel() will clean up
        }
      }, 25_000);
    },

    cancel() {
      if (unsubscribe) unsubscribe();
      if (heartbeat) clearInterval(heartbeat);
    },
  });

  return new Response(stream, {
    headers: {
      'content-type': 'text/event-stream',
      'cache-control': 'no-cache, no-transform',
      connection: 'keep-alive',
      'x-accel-buffering': 'no',
    },
  });
}
