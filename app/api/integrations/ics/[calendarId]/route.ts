import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';

export async function DELETE(req: NextRequest, { params }: { params: { calendarId: string } }) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await db.calendarConnection.deleteMany({
    where: {
      userId: session.user.id,
      provider: 'ics',
      calendarId: params.calendarId,
    },
  });

  return NextResponse.json({ success: true });
}
