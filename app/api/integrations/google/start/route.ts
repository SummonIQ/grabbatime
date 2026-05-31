import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { createOAuthState } from '@/lib/oauth-state';
import { getAppBaseUrl } from '@/lib/app-url';

export async function GET(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const returnToRaw = req.nextUrl.searchParams.get('returnTo') || '/dashboard/integrations';
  const returnTo = returnToRaw.startsWith('/') ? returnToRaw : '/dashboard/integrations';

  const redirectUri = `${getAppBaseUrl(req)}/api/integrations/google/callback`;

  const scope = [
    'openid',
    'email',
    'profile',
    'https://www.googleapis.com/auth/calendar.events',
    'https://www.googleapis.com/auth/calendar.readonly',
  ].join(' ');

  const state = createOAuthState({ userId: session.user.id, provider: 'google', returnTo });

  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.searchParams.set('client_id', process.env.GOOGLE_CLIENT_ID || '');
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', scope);
  url.searchParams.set('access_type', 'offline');
  url.searchParams.set('prompt', 'consent');
  url.searchParams.set('include_granted_scopes', 'true');
  url.searchParams.set('state', state);

  return NextResponse.redirect(url.toString());
}
