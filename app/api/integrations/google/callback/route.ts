import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyOAuthState } from '@/lib/oauth-state';
import { getAppBaseUrl } from '@/lib/app-url';

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object';
}

function redirectTo(req: NextRequest, returnTo: string, extra?: Record<string, string>) {
  const url = new URL(
    returnTo.startsWith('/') ? returnTo : '/dashboard/integrations',
    getAppBaseUrl(req)
  );
  if (extra) {
    for (const [k, v] of Object.entries(extra)) url.searchParams.set(k, v);
  }
  return NextResponse.redirect(url.toString());
}

async function exchangeCodeForToken(code: string, redirectUri: string) {
  const body = new URLSearchParams({
    code,
    client_id: process.env.GOOGLE_CLIENT_ID || '',
    client_secret: process.env.GOOGLE_CLIENT_SECRET || '',
    redirect_uri: redirectUri,
    grant_type: 'authorization_code',
  });

  const res = await fetch('https://oauth2.googleapis.com/token', {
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
    throw new Error(message);
  }

  return json as {
    access_token: string;
    refresh_token?: string;
    expires_in?: number;
    id_token?: string;
    scope?: string;
    token_type?: string;
  };
}

async function fetchGoogleUser(accessToken: string) {
  const res = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: { authorization: `Bearer ${accessToken}` },
  });

  const json = (await res.json().catch(() => null)) as unknown;
  if (!res.ok) {
    const message =
      isRecord(json) && isRecord(json.error) && typeof json.error.message === 'string'
        ? json.error.message
        : 'google_userinfo_failed';
    throw new Error(message);
  }

  return json as { id: string; email?: string; name?: string };
}

async function fetchGoogleCalendars(accessToken: string) {
  const url = new URL('https://www.googleapis.com/calendar/v3/users/me/calendarList');
  url.searchParams.set('minAccessRole', 'reader');

  const res = await fetch(url.toString(), {
    headers: { authorization: `Bearer ${accessToken}` },
  });

  const json = (await res.json().catch(() => null)) as unknown;
  if (!res.ok) {
    const message =
      isRecord(json) && isRecord(json.error) && typeof json.error.message === 'string'
        ? json.error.message
        : 'google_calendar_list_failed';
    throw new Error(message);
  }

  const items = (isRecord(json) && Array.isArray(json.items) ? json.items : []) as Array<{
    id: string;
    summary: string;
    primary?: boolean;
    accessRole?: string;
  }>;
  const calendars = items
    .filter((item) => typeof item.id === 'string' && item.id.trim().length > 0)
    .map((item) => ({
      calendarId: item.id,
      calendarName: item.summary || item.id,
      isPrimary: !!item.primary,
    }));

  if (calendars.length === 0) throw new Error('no_calendar_found');
  return calendars;
}

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code');
  const stateParam = req.nextUrl.searchParams.get('state');
  const error = req.nextUrl.searchParams.get('error');

  const parsedState = stateParam ? verifyOAuthState(stateParam) : null;
  const returnTo = parsedState?.returnTo || '/dashboard/integrations';

  if (error) {
    return redirectTo(req, returnTo, { integrationError: error });
  }

  if (!parsedState || parsedState.provider !== 'google') {
    return redirectTo(req, '/dashboard/integrations', { integrationError: 'invalid_state' });
  }

  if (!code) {
    return redirectTo(req, returnTo, { integrationError: 'missing_code' });
  }

  const redirectUri = `${getAppBaseUrl(req)}/api/integrations/google/callback`;

  try {
    const token = await exchangeCodeForToken(code, redirectUri);
    const userInfo = await fetchGoogleUser(token.access_token);
    const calendars = await fetchGoogleCalendars(token.access_token);

    const expiresAt = token.expires_in ? new Date(Date.now() + token.expires_in * 1000) : null;

    await db.$transaction(async (tx) => {
      for (const calendar of calendars) {
        await tx.calendarConnection.upsert({
          where: {
            userId_provider_calendarId: {
              userId: parsedState.userId,
              provider: 'google',
              calendarId: calendar.calendarId,
            },
          },
          create: {
            userId: parsedState.userId,
            provider: 'google',
            providerAccountId: userInfo.email || userInfo.id,
            accessToken: token.access_token,
            refreshToken: token.refresh_token,
            expiresAt: expiresAt ?? undefined,
            calendarId: calendar.calendarId,
            calendarName: calendar.calendarName,
            isPrimary: calendar.isPrimary,
          },
          update: {
            providerAccountId: userInfo.email || userInfo.id,
            accessToken: token.access_token,
            refreshToken: token.refresh_token ?? undefined,
            expiresAt: expiresAt ?? undefined,
            calendarName: calendar.calendarName,
            isPrimary: calendar.isPrimary,
          },
        });
      }

      await tx.calendarConnection.deleteMany({
        where: {
          userId: parsedState.userId,
          provider: 'google',
          calendarId: { notIn: calendars.map((calendar) => calendar.calendarId) },
        },
      });
    });

    return redirectTo(req, returnTo, { integrationConnected: 'google' });
  } catch (e) {
    console.error('Google OAuth callback error:', e);
    const message = e instanceof Error ? e.message : 'google_oauth_failed';
    return redirectTo(req, returnTo, { integrationError: message });
  }
}
