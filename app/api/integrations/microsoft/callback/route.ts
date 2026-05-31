import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyOAuthState } from '@/lib/oauth-state';

function getBaseUrl() {
  return process.env.NEXT_PUBLIC_HOST || 'http://localhost:10070';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object';
}

function redirectTo(returnTo: string, extra?: Record<string, string>) {
  const url = new URL(
    returnTo.startsWith('/') ? returnTo : '/dashboard/integrations',
    getBaseUrl()
  );
  if (extra) {
    for (const [k, v] of Object.entries(extra)) url.searchParams.set(k, v);
  }
  return NextResponse.redirect(url.toString());
}

async function exchangeCodeForToken(code: string, redirectUri: string) {
  const scope = [
    'openid',
    'profile',
    'email',
    'offline_access',
    'https://graph.microsoft.com/User.Read',
    'https://graph.microsoft.com/Calendars.Read',
  ].join(' ');

  const body = new URLSearchParams({
    client_id: process.env.MICROSOFT_CLIENT_ID || '',
    client_secret: process.env.MICROSOFT_CLIENT_SECRET || '',
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri,
    scope,
  });

  const res = await fetch('https://login.microsoftonline.com/common/oauth2/v2.0/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body,
  });

  const json = (await res.json().catch(() => null)) as unknown;
  if (!res.ok) {
    const message =
      isRecord(json) && typeof json.error_description === 'string'
        ? json.error_description
        : isRecord(json) && typeof json.error === 'string'
          ? json.error
          : 'token_exchange_failed';
    throw new Error(message || 'token_exchange_failed');
  }

  return json as {
    access_token: string;
    refresh_token?: string;
    expires_in?: number;
    token_type?: string;
    scope?: string;
  };
}

async function graphGet<T>(accessToken: string, path: string): Promise<T> {
  const res = await fetch(`https://graph.microsoft.com/v1.0${path}`, {
    headers: { authorization: `Bearer ${accessToken}` },
  });

  const json = (await res.json().catch(() => null)) as unknown;
  if (!res.ok) {
    const message =
      isRecord(json) && isRecord(json.error) && typeof json.error.message === 'string'
        ? json.error.message
        : 'microsoft_graph_failed';
    throw new Error(message || 'microsoft_graph_failed');
  }

  return json as T;
}

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code');
  const stateParam = req.nextUrl.searchParams.get('state');
  const error = req.nextUrl.searchParams.get('error');

  const parsedState = stateParam ? verifyOAuthState(stateParam) : null;
  const returnTo = parsedState?.returnTo || '/dashboard/integrations';

  if (error) {
    return redirectTo(returnTo, { integrationError: error });
  }

  if (!parsedState || parsedState.provider !== 'microsoft') {
    return redirectTo('/dashboard/integrations', { integrationError: 'invalid_state' });
  }

  if (!code) {
    return redirectTo(returnTo, { integrationError: 'missing_code' });
  }

  const redirectUri = `${getBaseUrl()}/api/integrations/microsoft/callback`;

  try {
    const token = await exchangeCodeForToken(code, redirectUri);

    const me = await graphGet<{ id: string; displayName?: string; userPrincipalName?: string }>(
      token.access_token,
      '/me'
    );

    const calendar = await graphGet<{ id: string; name?: string }>(
      token.access_token,
      '/me/calendar'
    );

    const expiresAt = token.expires_in ? new Date(Date.now() + token.expires_in * 1000) : null;

    await db.$transaction(async (tx) => {
      await tx.calendarConnection.upsert({
        where: {
          userId_provider_calendarId: {
            userId: parsedState.userId,
            provider: 'microsoft',
            calendarId: calendar.id,
          },
        },
        create: {
          userId: parsedState.userId,
          provider: 'microsoft',
          providerAccountId: me.id,
          accessToken: token.access_token,
          refreshToken: token.refresh_token,
          expiresAt: expiresAt ?? undefined,
          calendarId: calendar.id,
          calendarName: calendar.name || 'Calendar',
          isPrimary: true,
        },
        update: {
          providerAccountId: me.id,
          accessToken: token.access_token,
          refreshToken: token.refresh_token,
          expiresAt: expiresAt ?? undefined,
          calendarName: calendar.name || 'Calendar',
          isPrimary: true,
        },
      });

      await tx.calendarConnection.deleteMany({
        where: {
          userId: parsedState.userId,
          provider: 'microsoft',
          calendarId: { not: calendar.id },
        },
      });
    });

    return redirectTo(returnTo, { integrationConnected: 'microsoft' });
  } catch (e) {
    console.error('Microsoft OAuth callback error:', e);
    const message = e instanceof Error ? e.message || 'microsoft_oauth_failed' : 'microsoft_oauth_failed';
    return redirectTo(returnTo, { integrationError: message });
  }
}
