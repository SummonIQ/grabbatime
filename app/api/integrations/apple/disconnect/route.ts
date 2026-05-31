import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';

function getBaseUrl() {
  return process.env.NEXT_PUBLIC_HOST || 'http://localhost:10070';
}

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await db.calendarConnection.deleteMany({
    where: {
      userId: session.user.id,
      provider: 'apple',
    },
  });

  const returnToRaw = req.nextUrl.searchParams.get('returnTo') || '/dashboard/integrations';
  const returnTo = returnToRaw.startsWith('/') ? returnToRaw : '/dashboard/integrations';

  return NextResponse.redirect(new URL(returnTo, getBaseUrl()).toString());
}
