import crypto from 'crypto';

import { db } from '@/lib/db';
import { publish } from '@/lib/event-broker';

export const WEBHOOK_TIMEOUT_MS = 10_000;

export type WebhookEventType = 'booking.created' | 'booking.cancelled' | 'booking.rescheduled';

type WebhookBookingPayload = {
  id: string;
  status: string;
  startTime: string;
  endTime: string;
  timezone: string;
  guestName: string;
  guestEmail: string;
  guestNotes: string | null;
  createdAt: string;
  updatedAt: string;
  meetingType: {
    id: string;
    name: string;
    slug: string;
    duration: number;
  };
};

export type WebhookEventPayload = {
  event: WebhookEventType;
  timestamp: string;
  data: {
    booking: WebhookBookingPayload;
    previousBooking?: Partial<WebhookBookingPayload>;
    source: 'host' | 'guest' | 'system';
  };
};

type SerializableBooking = {
  id: string;
  status: string;
  startTime: Date;
  endTime: Date;
  timezone: string;
  guestName: string;
  guestEmail: string;
  guestNotes: string | null;
  createdAt: Date;
  updatedAt: Date;
  meetingType: {
    id: string;
    name: string;
    slug: string;
    duration: number;
  };
};

function generateSigningSecret() {
  return `gtwhsec_${crypto.randomBytes(24).toString('hex')}`;
}

export function createWebhookSigningSecret() {
  return generateSigningSecret();
}

function signPayload(secret: string, timestamp: string, body: string) {
  return crypto.createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex');
}

export function serializeBookingForWebhook(booking: SerializableBooking): WebhookBookingPayload {
  return {
    id: booking.id,
    status: booking.status,
    startTime: booking.startTime.toISOString(),
    endTime: booking.endTime.toISOString(),
    timezone: booking.timezone,
    guestName: booking.guestName,
    guestEmail: booking.guestEmail,
    guestNotes: booking.guestNotes ?? null,
    createdAt: booking.createdAt.toISOString(),
    updatedAt: booking.updatedAt.toISOString(),
    meetingType: {
      id: booking.meetingType.id,
      name: booking.meetingType.name,
      slug: booking.meetingType.slug,
      duration: booking.meetingType.duration,
    },
  };
}

type EndpointKind = 'json' | 'slack' | 'discord';

function eventHeadline(payload: WebhookEventPayload): string {
  const b = payload.data.booking;
  const verb =
    payload.event === 'booking.created'
      ? 'New booking'
      : payload.event === 'booking.cancelled'
        ? 'Booking cancelled'
        : 'Booking rescheduled';
  const when = new Date(b.startTime).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: b.timezone,
    timeZoneName: 'short',
  });
  return `${verb}: ${b.meetingType.name} with ${b.guestName} — ${when}`;
}

function formatBodyForKind(
  kind: EndpointKind,
  payload: WebhookEventPayload
): string {
  if (kind === 'slack') {
    // Slack incoming webhook: { text, blocks? }
    const b = payload.data.booking;
    const headline = eventHeadline(payload);
    return JSON.stringify({
      text: headline,
      blocks: [
        {
          type: 'section',
          text: { type: 'mrkdwn', text: `*${headline}*` },
        },
        {
          type: 'section',
          fields: [
            { type: 'mrkdwn', text: `*Guest*\n${b.guestName}` },
            { type: 'mrkdwn', text: `*Email*\n${b.guestEmail}` },
            { type: 'mrkdwn', text: `*Duration*\n${b.meetingType.duration} min` },
            { type: 'mrkdwn', text: `*Timezone*\n${b.timezone}` },
          ],
        },
      ],
    });
  }

  if (kind === 'discord') {
    // Discord incoming webhook: { content, embeds[] }
    const b = payload.data.booking;
    const headline = eventHeadline(payload);
    const color =
      payload.event === 'booking.created'
        ? 0x10b981
        : payload.event === 'booking.cancelled'
          ? 0xef4444
          : 0xf59e0b;
    return JSON.stringify({
      content: headline,
      embeds: [
        {
          title: b.meetingType.name,
          description: `Booking with **${b.guestName}**`,
          color,
          fields: [
            { name: 'Email', value: b.guestEmail, inline: true },
            { name: 'Duration', value: `${b.meetingType.duration} min`, inline: true },
            {
              name: 'Start',
              value: new Date(b.startTime).toLocaleString('en-US', {
                timeZone: b.timezone,
              }),
              inline: false,
            },
          ],
        },
      ],
    });
  }

  // Standard JSON webhook — full payload, HMAC-signed.
  return JSON.stringify(payload);
}

/**
 * Deliver a single webhook payload to one endpoint and persist the result.
 * Used by both live event dispatch and manual retries.
 */
export async function deliverWebhook(options: {
  endpoint: { id: string; url: string; signingSecret: string; kind?: string | null };
  eventType: string;
  payload: WebhookEventPayload;
}) {
  const { endpoint, eventType, payload } = options;
  const kind: EndpointKind = (endpoint.kind as EndpointKind) || 'json';
  const body = formatBodyForKind(kind, payload);
  const deliveryId = crypto.randomUUID();
  const timestamp = new Date().toISOString();
  const signature = signPayload(endpoint.signingSecret, timestamp, body);
  const startedAt = Date.now();

  // Slack/Discord don't care about our custom headers — send only what they need.
  const headers: Record<string, string> =
    kind === 'json'
      ? {
          'content-type': 'application/json',
          'user-agent': 'GrabbaTime-Webhooks/1.0',
          'x-grabbatime-delivery-id': deliveryId,
          'x-grabbatime-event': eventType,
          'x-grabbatime-timestamp': timestamp,
          'x-grabbatime-signature': signature,
        }
      : {
          'content-type': 'application/json',
          'user-agent': 'GrabbaTime-Webhooks/1.0',
        };

  try {
    const response = await fetch(endpoint.url, {
      method: 'POST',
      headers,
      body,
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
    });

    const durationMs = Date.now() - startedAt;
    const status = response.ok ? 'success' : 'failed';
    const error = response.ok ? null : `Unexpected status ${response.status}`;

    await Promise.all([
      db.webhookDelivery.create({
        data: {
          endpointId: endpoint.id,
          eventType,
          deliveryId,
          status,
          responseStatus: response.status,
          durationMs,
          error,
          payload: payload as unknown as object,
        },
      }),
      db.webhookEndpoint.update({
        where: { id: endpoint.id },
        data: response.ok
          ? {
              lastDeliveredAt: new Date(),
              lastErrorAt: null,
              lastError: null,
            }
          : {
              lastErrorAt: new Date(),
              lastError: error,
            },
      }),
    ]);

    return { ok: response.ok, status: response.status, deliveryId };
  } catch (error) {
    const durationMs = Date.now() - startedAt;
    const message = error instanceof Error ? error.message : 'Unknown webhook delivery error';

    await Promise.all([
      db.webhookDelivery.create({
        data: {
          endpointId: endpoint.id,
          eventType,
          deliveryId,
          status: 'failed',
          durationMs,
          error: message,
          payload: payload as unknown as object,
        },
      }),
      db.webhookEndpoint.update({
        where: { id: endpoint.id },
        data: {
          lastErrorAt: new Date(),
          lastError: message,
        },
      }),
    ]);

    return { ok: false, status: 0, error: message, deliveryId };
  }
}

export async function sendWebhookEvent(userId: string, payload: WebhookEventPayload) {
  // Publish to the in-process event broker so any SSE clients (the
  // dashboard) get an instant toast. This runs regardless of whether the
  // user has configured webhook endpoints.
  try {
    const b = payload.data.booking;
    publish(userId, {
      type: payload.event,
      bookingId: b.id,
      meetingTypeName: b.meetingType.name,
      guestName: b.guestName,
      startTime: b.startTime,
      timestamp: payload.timestamp,
    });
  } catch (err) {
    console.error('Failed to publish to event broker:', err);
  }

  const endpoints = await db.webhookEndpoint.findMany({
    where: {
      userId,
      isActive: true,
      events: {
        has: payload.event,
      },
    },
    select: {
      id: true,
      url: true,
      signingSecret: true,
      kind: true,
    },
  });

  if (endpoints.length === 0) {
    return;
  }

  await Promise.allSettled(
    endpoints.map((endpoint) =>
      deliverWebhook({ endpoint, eventType: payload.event, payload })
    )
  );
}
