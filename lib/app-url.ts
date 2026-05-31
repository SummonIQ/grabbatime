import type { NextRequest } from 'next/server';

export function getAppBaseUrl(req?: NextRequest) {
  const explicitUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (explicitUrl) {
    return explicitUrl.replace(/\/$/, '');
  }

  const host = process.env.NEXT_PUBLIC_HOST?.trim();
  if (host) {
    return host.replace(/\/$/, '');
  }

  const requestOrigin = req?.nextUrl?.origin?.trim();
  if (requestOrigin) {
    return requestOrigin.replace(/\/$/, '');
  }

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/\/$/, '')}`;
  }

  return 'http://localhost:10070';
}
