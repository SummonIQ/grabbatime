import { NextRequest, NextResponse } from 'next/server';
import { getApiUser } from '@/lib/api-auth';
import { db } from '@/lib/db';
import { createWebhookSigningSecret } from '@/lib/webhooks';
import { getUserPlan } from '@/lib/stripe';
import { buildRateLimitKey, rateLimit, rateLimitHeaders } from '@/lib/rate-limit';

type Kind = 'slack' | 'discord';

const ALL_EVENTS = ['booking.created', 'booking.cancelled', 'booking.rescheduled'];

function validateUrl(kind: Kind, url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return 'Webhook URL must use https.';
    if (kind === 'slack' && !parsed.host.endsWith('slack.com')) {
      return 'Slack webhook URL must come from slack.com.';
    }
    if (kind === 'discord' && !parsed.host.endsWith('discord.com') && !parsed.host.endsWith('discordapp.com')) {
      return 'Discord webhook URL must come from discord.com.';
    }
    return null;
  } catch {
    return 'Invalid URL.';
  }
}

// GET /api/integrations/chat?kind=slack|discord — list this user's chat integrations
export async function GET(req: NextRequest) {
  const user = await getApiUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const kindParam = new URL(req.url).searchParams.get('kind') as Kind | null;
  if (!kindParam || (kindParam !== 'slack' && kindParam !== 'discord')) {
    return NextResponse.json({ error: 'kind must be slack or discord' }, { status: 400 });
  }

  const endpoints = await db.webhookEndpoint.findMany({
    where: { userId: user.id, kind: kindParam },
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
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ data: endpoints });
}

// POST /api/integrations/chat — create a new chat integration
// Body: { kind: 'slack'|'discord', url: string, events?: string[], description?: string }
export async function POST(req: NextRequest) {
  const user = await getApiUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // Rate limit: 20 integration creations per hour per user. Normal use
  // adds one or two endpoints; this is purely anti-abuse.
  const limit = await rateLimit({
    key: buildRateLimitKey(['chat-integration-create', user.id]),
    limit: 20,
    windowMs: 60 * 60_000,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many integration requests.' },
      { status: 429, headers: rateLimitHeaders(limit) }
    );
  }

  // Gated behind Pro (same gate as developer webhooks, since these run on
  // the same delivery infrastructure).
  const { limits } = await getUserPlan(user.id);
  if (!limits.canUseWorkflows) {
    return NextResponse.json(
      { error: 'Upgrade to Pro to connect Slack or Discord', upgrade: true },
      { status: 403 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const kind = body.kind as Kind;
  const url = typeof body.url === 'string' ? body.url.trim() : '';
  const events: string[] =
    Array.isArray(body.events) && body.events.length > 0 ? body.events : ALL_EVENTS;
  const description = typeof body.description === 'string' ? body.description : null;

  if (kind !== 'slack' && kind !== 'discord') {
    return NextResponse.json({ error: 'kind must be slack or discord' }, { status: 400 });
  }

  const urlError = validateUrl(kind, url);
  if (urlError) {
    return NextResponse.json({ error: urlError }, { status: 400 });
  }

  // Reject obviously invalid events
  const validEvents = events.filter((e) => ALL_EVENTS.includes(e));
  if (validEvents.length === 0) {
    return NextResponse.json({ error: 'No valid events selected' }, { status: 400 });
  }

  const endpoint = await db.webhookEndpoint.create({
    data: {
      userId: user.id,
      url,
      description: description || (kind === 'slack' ? 'Slack' : 'Discord'),
      events: validEvents,
      signingSecret: createWebhookSigningSecret(), // unused for chat kinds but column is not-null
      isActive: true,
      kind,
    },
    select: { id: true, url: true, events: true, kind: true, isActive: true },
  });

  return NextResponse.json({ data: endpoint });
}

// DELETE /api/integrations/chat?id=... — remove a chat integration
export async function DELETE(req: NextRequest) {
  const user = await getApiUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const id = new URL(req.url).searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });

  const existing = await db.webhookEndpoint.findFirst({
    where: { id, userId: user.id, kind: { in: ['slack', 'discord'] } },
    select: { id: true },
  });
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  await db.webhookEndpoint.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
