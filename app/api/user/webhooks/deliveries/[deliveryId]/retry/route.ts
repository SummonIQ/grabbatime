import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { deliverWebhook, type WebhookEventPayload } from '@/lib/webhooks';

// POST /api/user/webhooks/deliveries/[deliveryId]/retry
// Re-sends the stored payload for a past delivery to its original endpoint,
// creating a new delivery record regardless of outcome.
export async function POST(
  req: NextRequest,
  context: { params: Promise<{ deliveryId: string }> }
) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { deliveryId } = await context.params;

    const delivery = await db.webhookDelivery.findFirst({
      where: {
        id: deliveryId,
        endpoint: { userId: session.user.id },
      },
      select: {
        eventType: true,
        payload: true,
        endpoint: {
          select: { id: true, url: true, signingSecret: true, isActive: true, kind: true },
        },
      },
    });

    if (!delivery) {
      return NextResponse.json({ error: 'Delivery not found' }, { status: 404 });
    }

    if (!delivery.payload) {
      return NextResponse.json(
        {
          error:
            'This delivery was recorded before payload storage was enabled and cannot be retried.',
        },
        { status: 400 }
      );
    }

    if (!delivery.endpoint.isActive) {
      return NextResponse.json(
        { error: 'Endpoint is disabled. Enable it before retrying.' },
        { status: 400 }
      );
    }

    const result = await deliverWebhook({
      endpoint: {
        id: delivery.endpoint.id,
        url: delivery.endpoint.url,
        signingSecret: delivery.endpoint.signingSecret,
        kind: delivery.endpoint.kind,
      },
      eventType: delivery.eventType,
      payload: delivery.payload as unknown as WebhookEventPayload,
    });

    return NextResponse.json({ ok: result.ok, status: result.status, deliveryId: result.deliveryId });
  } catch (error) {
    console.error('Error retrying webhook delivery:', error);
    return NextResponse.json({ error: 'Failed to retry delivery' }, { status: 500 });
  }
}
