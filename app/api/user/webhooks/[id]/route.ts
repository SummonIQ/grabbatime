import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { formatZodError, webhookEndpointUpdateSchema } from '@/lib/schemas';
import { createWebhookSigningSecret } from '@/lib/webhooks';

async function getOwnedEndpoint(userId: string, id: string) {
  return db.webhookEndpoint.findFirst({
    where: {
      id,
      userId,
    },
    select: {
      id: true,
    },
  });
}

// PATCH /api/user/webhooks/[id] - update a webhook endpoint
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const existing = await getOwnedEndpoint(session.user.id, params.id);
    if (!existing) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const body = await req.json();
    const parsed = webhookEndpointUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }

    const signingSecret = parsed.data.rotateSecret ? createWebhookSigningSecret() : null;

    const endpoint = await db.webhookEndpoint.update({
      where: { id: params.id },
      data: {
        ...(parsed.data.url !== undefined && { url: parsed.data.url }),
        ...(parsed.data.description !== undefined && { description: parsed.data.description }),
        ...(parsed.data.events !== undefined && { events: parsed.data.events }),
        ...(parsed.data.isActive !== undefined && { isActive: parsed.data.isActive }),
        ...(signingSecret && { signingSecret }),
      },
      select: {
        id: true,
        url: true,
        description: true,
        events: true,
        isActive: true,
        lastDeliveredAt: true,
        lastErrorAt: true,
        lastError: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      endpoint,
      ...(signingSecret ? { signingSecret } : {}),
    });
  } catch (error) {
    console.error('Error updating webhook:', error);
    return NextResponse.json({ error: 'Failed to update webhook' }, { status: 500 });
  }
}

// DELETE /api/user/webhooks/[id] - delete a webhook endpoint
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const existing = await getOwnedEndpoint(session.user.id, params.id);
    if (!existing) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    await db.webhookEndpoint.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting webhook:', error);
    return NextResponse.json({ error: 'Failed to delete webhook' }, { status: 500 });
  }
}
