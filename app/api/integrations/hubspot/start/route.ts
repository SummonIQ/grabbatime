import { NextRequest, NextResponse } from 'next/server';
import { getApiUser } from '@/lib/api-auth';
import { createOAuthState } from '@/lib/oauth-state';

export async function GET(req: NextRequest) {
  try {
    const user = await getApiUser(req);

    if (!user) {
      return NextResponse.redirect(new URL('/login', req.url));
    }

    const returnToRaw = req.nextUrl.searchParams.get('returnTo') || '/dashboard/integrations/hubspot';
    const returnTo = returnToRaw.startsWith('/') ? returnToRaw : '/dashboard/integrations/hubspot';
    const clientId = process.env.HUBSPOT_CLIENT_ID!;
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin;
    const redirectUri = `${baseUrl}/api/integrations/hubspot/callback`;
    const scopes = ['crm.objects.contacts.read', 'crm.objects.contacts.write', 'crm.objects.deals.read'].join(' ');
    const state = createOAuthState({ userId: user.id, provider: 'hubspot', returnTo });

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      scope: scopes,
      response_type: 'code',
      state,
    });

    return NextResponse.redirect(`https://app.hubspot.com/oauth/authorize?${params}`);
  } catch (error) {
    console.error('HubSpot OAuth start error:', error);
    return NextResponse.redirect(new URL('/dashboard/integrations', req.url));
  }
}
