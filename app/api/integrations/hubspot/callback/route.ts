import { NextRequest, NextResponse } from 'next/server';
import { getApiUser } from '@/lib/api-auth';
import { db } from '@/lib/db';
import { verifyOAuthState } from '@/lib/oauth-state';

function redirectTo(req: NextRequest, returnTo: string, extra?: Record<string, string>) {
  const url = new URL(
    returnTo.startsWith('/') ? returnTo : '/dashboard/integrations',
    req.nextUrl.origin
  );

  if (extra) {
    for (const [key, value] of Object.entries(extra)) {
      url.searchParams.set(key, value);
    }
  }

  return NextResponse.redirect(url);
}

export async function GET(req: NextRequest) {
  try {
    const user = await getApiUser(req);

    if (!user) {
      return NextResponse.redirect(new URL('/login', req.url));
    }

    const { searchParams } = new URL(req.url);
    const code = searchParams.get('code');
    const stateParam = searchParams.get('state');
    const parsedState = stateParam ? verifyOAuthState(stateParam) : null;
    const returnTo = parsedState?.returnTo || '/dashboard/integrations/hubspot';

    if (!parsedState || parsedState.provider !== 'hubspot' || parsedState.userId !== user.id) {
      return redirectTo(req, '/dashboard/integrations', { integrationError: 'invalid_state' });
    }

    if (!code) {
      return redirectTo(req, returnTo, { integrationError: 'missing_code' });
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin;
    const redirectUri = `${baseUrl}/api/integrations/hubspot/callback`;

    const tokenRes = await fetch('https://api.hubapi.com/oauth/v1/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: process.env.HUBSPOT_CLIENT_ID!,
        client_secret: process.env.HUBSPOT_CLIENT_SECRET!,
        redirect_uri: redirectUri,
        code,
      }),
    });

    if (!tokenRes.ok) {
      console.error('HubSpot token exchange failed:', await tokenRes.text());
      return redirectTo(req, returnTo, { integrationError: 'token_exchange_failed' });
    }

    const tokens = await tokenRes.json();

    await db.crmIntegration.upsert({
      where: {
        userId_provider: {
          userId: user.id,
          provider: 'hubspot',
        },
      },
      create: {
        userId: user.id,
        provider: 'hubspot',
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        expiresAt: new Date(Date.now() + tokens.expires_in * 1000),
        isActive: true,
      },
      update: {
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        expiresAt: new Date(Date.now() + tokens.expires_in * 1000),
        isActive: true,
      },
    });

    return redirectTo(req, returnTo, { integrationConnected: 'hubspot' });
  } catch (error) {
    console.error('HubSpot OAuth callback error:', error);
    return redirectTo(req, '/dashboard/integrations', { integrationError: 'callback_failed' });
  }
}
