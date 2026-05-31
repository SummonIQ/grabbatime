import { Redis } from '@upstash/redis';

type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
};

type RateLimitOptions = {
  key: string;
  limit: number;
  windowMs: number;
};

type StoreEntry = {
  count: number;
  resetAt: number;
};

type Store = Map<string, StoreEntry>;

declare global {
  var __grabbatimeRateLimitStore: Store | undefined;
  var __grabbatimeUpstashClient: Redis | null | undefined;
}

function getStore(): Store {
  if (!globalThis.__grabbatimeRateLimitStore) {
    globalThis.__grabbatimeRateLimitStore = new Map();
  }
  return globalThis.__grabbatimeRateLimitStore;
}

/**
 * Returns a cached Upstash Redis client if UPSTASH_REDIS_REST_URL and
 * UPSTASH_REDIS_REST_TOKEN are configured, otherwise null. We cache on
 * globalThis so warm Fluid Compute invocations reuse the same client.
 * Any config problem short-circuits to null so the in-memory fallback
 * takes over — rate limiting keeps working even if Upstash is down.
 */
function getUpstash(): Redis | null {
  if (globalThis.__grabbatimeUpstashClient !== undefined) {
    return globalThis.__grabbatimeUpstashClient;
  }
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    globalThis.__grabbatimeUpstashClient = null;
    return null;
  }
  try {
    globalThis.__grabbatimeUpstashClient = new Redis({ url, token });
    return globalThis.__grabbatimeUpstashClient;
  } catch (err) {
    console.error('Failed to initialize Upstash Redis client:', err);
    globalThis.__grabbatimeUpstashClient = null;
    return null;
  }
}

export function isRateLimitingDisabled() {
  return process.env.NODE_ENV === 'test' || process.env.RATE_LIMIT_DISABLED === '1';
}

/**
 * Token-bucket style rate limit with a fixed window. Uses Upstash Redis
 * when configured (scales across Fluid Compute instances), otherwise
 * falls back to an in-memory Map (single-instance only).
 */
export async function rateLimit(options: RateLimitOptions): Promise<RateLimitResult> {
  const { key, limit, windowMs } = options;

  if (isRateLimitingDisabled()) {
    return {
      allowed: true,
      limit,
      remaining: limit,
      resetAt: Date.now() + windowMs,
    };
  }

  const upstash = getUpstash();
  if (upstash) {
    // Redis path: INCR + EXPIRE (only on the first hit of a window).
    // We derive the window from the key + window size so a request
    // at t=0 and another at t=windowMs land in different buckets.
    const bucket = Math.floor(Date.now() / windowMs);
    const redisKey = `rl:${key}:${bucket}`;
    const windowSeconds = Math.ceil(windowMs / 1000);

    try {
      const count = (await upstash.incr(redisKey)) as number;
      if (count === 1) {
        // First hit in this bucket — set expiry so the key eventually
        // evicts. Fire-and-forget; if it fails the bucket still works.
        await upstash.expire(redisKey, windowSeconds).catch(() => {});
      }
      const resetAt = (bucket + 1) * windowMs;
      const allowed = count <= limit;
      return {
        allowed,
        limit,
        remaining: Math.max(0, limit - count),
        resetAt,
      };
    } catch (err) {
      // Upstash outage or misconfiguration — fail open and let the
      // in-memory fallback take over for this invocation rather than
      // 500ing the user.
      console.error('Upstash rate limit error, falling back to in-memory:', err);
    }
  }

  // In-memory fallback.
  const now = Date.now();
  const store = getStore();
  const entry = store.get(key);

  if (!entry || entry.resetAt <= now) {
    const resetAt = now + windowMs;
    store.set(key, { count: 1, resetAt });
    return {
      allowed: true,
      limit,
      remaining: Math.max(0, limit - 1),
      resetAt,
    };
  }

  const nextCount = entry.count + 1;
  entry.count = nextCount;
  store.set(key, entry);

  const allowed = nextCount <= limit;
  return {
    allowed,
    limit,
    remaining: Math.max(0, limit - nextCount),
    resetAt: entry.resetAt,
  };
}

export function rateLimitHeaders(result: RateLimitResult): Record<string, string> {
  const retryAfterSeconds = Math.max(0, Math.ceil((result.resetAt - Date.now()) / 1000));

  return {
    'Retry-After': String(retryAfterSeconds),
    'X-RateLimit-Limit': String(result.limit),
    'X-RateLimit-Remaining': String(result.remaining),
    'X-RateLimit-Reset': String(Math.floor(result.resetAt / 1000)),
  };
}

export function buildRateLimitKey(parts: Array<string | undefined | null>) {
  return parts.filter((p) => p && p.trim().length > 0).join(':');
}

type ClientIpRequest = {
  headers?: Headers | Record<string, string | string[] | undefined>;
  ip?: string;
};

export function getClientIp(req: ClientIpRequest): string {
  const headers = req?.headers;

  const getHeader = (name: string): string | undefined => {
    if (!headers) return undefined;
    if (typeof headers.get === 'function') {
      const v = headers.get(name);
      return v && v.trim().length > 0 ? v : undefined;
    }
    const record = headers as Record<string, string | string[] | undefined>;
    const v = record[name] ?? record[name.toLowerCase()];
    if (Array.isArray(v)) {
      const first = v[0];
      return typeof first === 'string' && first.trim().length > 0 ? first : undefined;
    }
    return typeof v === 'string' && v.trim().length > 0 ? v : undefined;
  };

  const forwardedFor = getHeader('x-forwarded-for');
  if (forwardedFor) return forwardedFor.split(',')[0].trim();

  const realIp = getHeader('x-real-ip');
  if (realIp) return realIp;

  if (typeof req?.ip === 'string' && req.ip.trim().length > 0) return req.ip;

  const remoteAddr = getHeader('x-vercel-forwarded-for');
  if (remoteAddr) return remoteAddr.split(',')[0].trim();

  return 'unknown';
}
