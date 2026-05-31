import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const form = await req.formData();
  const file = form.get('file');
  const name = form.get('name');

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Missing file' }, { status: 400 });
  }

  const text = await file.text();
  if (!text.trim()) {
    return NextResponse.json({ error: 'Empty file' }, { status: 400 });
  }

  const calendarId = crypto.randomUUID();
  const calendarName =
    typeof name === 'string' && name.trim() ? name.trim() : file.name || 'ICS File';

  await db.calendarConnection.create({
    data: {
      userId: session.user.id,
      provider: 'ics',
      providerAccountId: file.name || 'file',
      accessToken: text,
      refreshToken: null,
      expiresAt: null,
      calendarId,
      calendarName,
      isPrimary: false,
    },
  });

  return NextResponse.json({ success: true });
}
