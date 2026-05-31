import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { getAppBaseUrl } from '@/lib/app-url';

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await db.calendarConnection.deleteMany({
    where: {
      userId: session.user.id,
      provider: 'google',
    },
  });

  const returnToRaw = req.nextUrl.searchParams.get('returnTo') || '/dashboard/integrations';
  const returnTo = returnToRaw.startsWith('/') ? returnToRaw : '/dashboard/integrations';

  return NextResponse.redirect(new URL(returnTo, getAppBaseUrl(req)).toString());
}
