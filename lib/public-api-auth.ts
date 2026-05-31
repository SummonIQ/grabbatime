import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';

import { db } from '@/lib/db';
import { buildRateLimitKey, getClientIp, rateLimit, rateLimitHeaders } from '@/lib/rate-limit';

type ApiKeyRow = {
  id: string;
  userId: string;
  scopes: string[];
  revokedAt: Date | null;
};

type ApiKeyDelegate = {
  findFirst: (args: unknown) => Promise<ApiKeyRow | null>;
  update: (args: unknown) => Promise<unknown>;
};

const apiKey = (db as unknown as { apiKey: ApiKeyDelegate }).apiKey;

function getBearerToken(req: NextRequest): string | null {
  const header = req.headers.get('authorization');
  if (!header) return null;

  const [type, token] = header.split(' ');
  if (type?.toLowerCase() !== 'bearer') return null;
  if (!token || token.trim().length === 0) return null;

  return token.trim();
}

function hashApiKey(rawKey: string): string {
  const pepper = process.env.API_KEY_PEPPER ?? '';
  return crypto.createHash('sha256').update(`${pepper}:${rawKey}`).digest('hex');
}

export type PublicApiAuth = {
  apiKeyId: string;
  userId: string;
  scopes: string[];
  rateLimitHeaders: Record<string, string>;
};

type PublicApiAuthOptions = {
  scopes?: string[];
  rateLimit?: {
    limit: number;
    windowMs: number;
  };
};

export async function requirePublicApiAuth(
  req: NextRequest,
  options: PublicApiAuthOptions = {}
): Promise<{ ok: true; auth: PublicApiAuth } | { ok: false; response: NextResponse }> {
  const token = getBearerToken(req);
  if (!token) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  const keyHash = hashApiKey(token);
  const key = await apiKey.findFirst({
    where: {
      keyHash,
      revokedAt: null,
    },
  });

  if (!key) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  const requiredScopes = options.scopes ?? [];
  if (requiredScopes.length > 0) {
    const hasAllScopes = requiredScopes.every((scope) => key.scopes.includes(scope));
    if (!hasAllScopes) {
      return {
        ok: false,
        response: NextResponse.json({ error: 'Forbidden' }, { status: 403 }),
      };
    }
  }

  const limitOptions = options.rateLimit ?? { limit: 120, windowMs: 60_000 };
  const rate = await rateLimit({
    key: buildRateLimitKey(['public_api', key.id, req.nextUrl.pathname, getClientIp(req)]),
    limit: limitOptions.limit,
    windowMs: limitOptions.windowMs,
  });

  if (!rate.allowed) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Too many requests' },
        { status: 429, headers: rateLimitHeaders(rate) }
      ),
    };
  }

  try {
    await apiKey.update({
      where: { id: key.id },
      data: { lastUsedAt: new Date() },
    });
  } catch {
    // Best-effort only
  }

  return {
    ok: true,
    auth: {
      apiKeyId: key.id,
      userId: key.userId,
      scopes: key.scopes,
      rateLimitHeaders: rateLimitHeaders(rate),
    },
  };
}
