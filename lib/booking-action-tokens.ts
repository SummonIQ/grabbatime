import { createHmac, randomBytes, timingSafeEqual } from 'crypto';

export type BookingActionTokenType = 'manage' | 'cancel' | 'reschedule';

function getTokenSecret() {
  const secret = process.env.BOOKING_ACTION_TOKEN_SECRET || process.env.BETTER_AUTH_SECRET;
  if (secret && secret.trim().length > 0) return secret;

  if (process.env.NODE_ENV !== 'production') {
    console.warn(
      'BOOKING_ACTION_TOKEN_SECRET (or BETTER_AUTH_SECRET) not set; using insecure dev fallback secret'
    );
    return 'insecure-dev-booking-action-token-secret';
  }

  return undefined;
}

export function generateRawToken() {
  return randomBytes(32).toString('base64url');
}

export function hashBookingActionToken(rawToken: string) {
  const secret = getTokenSecret();
  if (!secret) {
    throw new Error('Missing BOOKING_ACTION_TOKEN_SECRET (or BETTER_AUTH_SECRET fallback)');
  }

  return createHmac('sha256', secret).update(rawToken).digest('hex');
}

export function safeEqual(a: string, b: string) {
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  if (aBuf.length !== bBuf.length) return false;
  return timingSafeEqual(aBuf, bBuf);
}

export function getBaseUrl() {
  return process.env.NEXT_PUBLIC_HOST || 'http://localhost:10070';
}
