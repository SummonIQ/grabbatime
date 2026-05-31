import { createHmac, randomBytes, timingSafeEqual } from 'crypto';

type OAuthStatePayload = {
  userId: string;
  provider: 'google' | 'microsoft' | 'hubspot';
  returnTo: string;
  nonce: string;
  issuedAt: number;
};

function getStateSecret() {
  const secret = process.env.OAUTH_STATE_SECRET || process.env.BETTER_AUTH_SECRET;
  if (secret && secret.trim().length > 0) return secret;

  if (process.env.NODE_ENV !== 'production') {
    console.warn(
      'OAUTH_STATE_SECRET (or BETTER_AUTH_SECRET fallback) not set; using insecure dev fallback'
    );
    return 'insecure-dev-oauth-state-secret';
  }

  return undefined;
}

function safeEqual(a: string, b: string) {
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  if (aBuf.length !== bBuf.length) return false;
  return timingSafeEqual(aBuf, bBuf);
}

function base64UrlEncode(input: string) {
  return Buffer.from(input).toString('base64url');
}

function base64UrlDecode(input: string) {
  return Buffer.from(input, 'base64url').toString('utf8');
}

function sign(data: string) {
  const secret = getStateSecret();
  if (!secret) throw new Error('Missing OAUTH_STATE_SECRET (or BETTER_AUTH_SECRET fallback)');
  return createHmac('sha256', secret).update(data).digest('base64url');
}

export function createOAuthState(params: {
  userId: string;
  provider: OAuthStatePayload['provider'];
  returnTo: string;
}) {
  const payload: OAuthStatePayload = {
    userId: params.userId,
    provider: params.provider,
    returnTo: params.returnTo,
    nonce: randomBytes(16).toString('base64url'),
    issuedAt: Date.now(),
  };

  const encoded = base64UrlEncode(JSON.stringify(payload));
  const sig = sign(encoded);
  return `${encoded}.${sig}`;
}

export function verifyOAuthState(state: string, opts?: { maxAgeMs?: number }) {
  const [encoded, sig] = state.split('.');
  if (!encoded || !sig) return null;

  const expectedSig = sign(encoded);
  if (!safeEqual(sig, expectedSig)) return null;

  let payload: OAuthStatePayload;
  try {
    payload = JSON.parse(base64UrlDecode(encoded)) as OAuthStatePayload;
  } catch {
    return null;
  }

  const maxAgeMs = opts?.maxAgeMs ?? 10 * 60 * 1000;
  if (Date.now() - payload.issuedAt > maxAgeMs) return null;

  return payload;
}
