import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';

const bodySchema = z.object({
  url: z.string().url(),
  name: z.string().min(1).max(120).optional(),
});

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const json = (await req.json().catch(() => null)) as unknown;
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const calendarId = crypto.randomUUID();
  const calendarName = parsed.data.name || 'ICS Feed';

  await db.calendarConnection.create({
    data: {
      userId: session.user.id,
      provider: 'ics',
      providerAccountId: parsed.data.url,
      accessToken: parsed.data.url,
      refreshToken: null,
      expiresAt: null,
      calendarId,
      calendarName,
      isPrimary: false,
    },
  });

  return NextResponse.json({ success: true });
}
