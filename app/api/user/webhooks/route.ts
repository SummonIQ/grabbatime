import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { formatZodError, webhookEndpointCreateSchema } from '@/lib/schemas';
import { getUserPlan } from '@/lib/stripe';
import { createWebhookSigningSecret } from '@/lib/webhooks';

// GET /api/user/webhooks - list webhook endpoints for current user
export async function GET(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const endpoints = await db.webhookEndpoint.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        deliveries: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    return NextResponse.json({
      data: endpoints.map(({ signingSecret: _signingSecret, ...endpoint }) => endpoint),
    });
  } catch (error) {
    console.error('Error listing webhooks:', error);
    return NextResponse.json({ error: 'Failed to list webhooks' }, { status: 500 });
  }
}

// POST /api/user/webhooks - create a webhook endpoint
export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { limits } = await getUserPlan(session.user.id);
    if (!limits.canUseWorkflows) {
      return NextResponse.json(
        { error: 'Upgrade to Pro to use webhooks', upgrade: true },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = webhookEndpointCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }

    const signingSecret = createWebhookSigningSecret();

    const endpoint = await db.webhookEndpoint.create({
      data: {
        userId: session.user.id,
        url: parsed.data.url,
        description: parsed.data.description ?? null,
        events: parsed.data.events,
        signingSecret,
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

    return NextResponse.json({ endpoint, signingSecret }, { status: 201 });
  } catch (error) {
    console.error('Error creating webhook:', error);
    return NextResponse.json({ error: 'Failed to create webhook' }, { status: 500 });
  }
}
