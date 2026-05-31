import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { deliverWebhook, type WebhookEventPayload } from '@/lib/webhooks';
import { buildRateLimitKey, rateLimit, rateLimitHeaders } from '@/lib/rate-limit';

// POST /api/user/webhooks/[id]/test
// Dispatches a synthetic booking.created payload to the endpoint so the
// user can verify their integration is wired up. Works for all kinds
// (json / slack / discord) because deliverWebhook formats per kind.
export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Rate limit: 10 test events per minute per user. Prevents spamming
    // the user's own Slack/Discord channel or any third-party endpoint.
    const limit = await rateLimit({
      key: buildRateLimitKey(['webhook-test', session.user.id]),
      limit: 10,
      windowMs: 60_000,
    });
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Too many test events. Wait a minute and try again.' },
        { status: 429, headers: rateLimitHeaders(limit) }
      );
    }

    const { id } = await context.params;

    const endpoint = await db.webhookEndpoint.findFirst({
      where: { id, userId: session.user.id },
      select: { id: true, url: true, signingSecret: true, isActive: true, kind: true },
    });

    if (!endpoint) {
      return NextResponse.json({ error: 'Endpoint not found' }, { status: 404 });
    }

    if (!endpoint.isActive) {
      return NextResponse.json(
        { error: 'Endpoint is disabled. Enable it before sending a test event.' },
        { status: 400 }
      );
    }

    const now = new Date();
    const start = new Date(now.getTime() + 60 * 60 * 1000);
    const end = new Date(now.getTime() + 90 * 60 * 1000);

    const payload: WebhookEventPayload = {
      event: 'booking.created',
      timestamp: now.toISOString(),
      data: {
        source: 'system',
        booking: {
          id: 'test_booking',
          status: 'confirmed',
          startTime: start.toISOString(),
          endTime: end.toISOString(),
          timezone: 'UTC',
          guestName: 'Test Guest',
          guestEmail: 'test@example.com',
          guestNotes: 'This is a synthetic test event from GrabbaTime.',
          createdAt: now.toISOString(),
          updatedAt: now.toISOString(),
          meetingType: {
            id: 'test_mt',
            name: 'Test meeting type',
            slug: 'test',
            duration: 30,
          },
        },
      },
    };

    const result = await deliverWebhook({
      endpoint,
      eventType: 'booking.created',
      payload,
    });

    return NextResponse.json({
      ok: result.ok,
      status: result.status,
      deliveryId: result.deliveryId,
    });
  } catch (error) {
    console.error('Error sending test webhook:', error);
    return NextResponse.json({ error: 'Failed to send test event' }, { status: 500 });
  }
}
