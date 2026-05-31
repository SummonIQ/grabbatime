import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { db } from '@/lib/db';
import { auth } from '@/lib/auth';

const createApiKeySchema = z.object({
  name: z.string().min(1).max(100),
  scopes: z.array(z.string().min(1)).min(1),
});

function generateRawApiKey(): string {
  // 32 bytes => 64 hex chars
  return crypto.randomBytes(32).toString('hex');
}

function hashApiKey(rawKey: string): string {
  const pepper = process.env.API_KEY_PEPPER ?? '';
  return crypto.createHash('sha256').update(`${pepper}:${rawKey}`).digest('hex');
}

// GET /api/user/api-keys - list API keys for current user
export async function GET(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const keys = await db.apiKey.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        scopes: true,
        createdAt: true,
        lastUsedAt: true,
        revokedAt: true,
      },
    });

    return NextResponse.json({ data: keys });
  } catch (error) {
    console.error('Error listing API keys:', error);
    return NextResponse.json({ error: 'Failed to list API keys' }, { status: 500 });
  }
}

// POST /api/user/api-keys - create an API key (returns the raw key ONCE)
export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const parsed = createApiKeySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', fieldErrors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const rawKey = generateRawApiKey();
    const keyHash = hashApiKey(rawKey);

    const created = await db.apiKey.create({
      data: {
        userId: session.user.id,
        name: parsed.data.name,
        scopes: parsed.data.scopes,
        keyHash,
      },
      select: {
        id: true,
        name: true,
        scopes: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        apiKey: created,
        // IMPORTANT: only return once; the DB stores only the hash.
        token: rawKey,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating API key:', error);
    return NextResponse.json({ error: 'Failed to create API key' }, { status: 500 });
  }
}
