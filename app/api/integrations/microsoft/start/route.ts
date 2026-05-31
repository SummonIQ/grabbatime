import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { createOAuthState } from '@/lib/oauth-state';

function getBaseUrl() {
  return process.env.NEXT_PUBLIC_HOST || 'http://localhost:10070';
}

export async function GET(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const returnToRaw = req.nextUrl.searchParams.get('returnTo') || '/dashboard/integrations';
  const returnTo = returnToRaw.startsWith('/') ? returnToRaw : '/dashboard/integrations';

  const redirectUri = `${getBaseUrl()}/api/integrations/microsoft/callback`;

  const scope = [
    'openid',
    'profile',
    'email',
    'offline_access',
    'https://graph.microsoft.com/User.Read',
    'https://graph.microsoft.com/Calendars.Read',
  ].join(' ');

  const state = createOAuthState({ userId: session.user.id, provider: 'microsoft', returnTo });

  const url = new URL('https://login.microsoftonline.com/common/oauth2/v2.0/authorize');
  url.searchParams.set('client_id', process.env.MICROSOFT_CLIENT_ID || '');
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('response_mode', 'query');
  url.searchParams.set('scope', scope);
  url.searchParams.set('state', state);
  url.searchParams.set('prompt', 'consent');

  return NextResponse.redirect(url.toString());
}
