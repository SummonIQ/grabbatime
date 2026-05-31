import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { fetchIcsEvents } from '@/lib/ics-import';

const querySchema = z.object({
  start: z.string().datetime(),
  end: z.string().datetime(),
});

export async function GET(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const parsed = querySchema.safeParse({
    start: req.nextUrl.searchParams.get('start'),
    end: req.nextUrl.searchParams.get('end'),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const start = new Date(parsed.data.start);
  const end = new Date(parsed.data.end);

  const connections = await db.calendarConnection.findMany({
    where: { userId: session.user.id, provider: 'ics' },
    select: { calendarId: true, calendarName: true, accessToken: true },
  });

  if (connections.length === 0) {
    return NextResponse.json({ events: [] });
  }

  const results = await Promise.allSettled(
    connections.map(async (c) => {
      const events = await fetchIcsEvents({ source: c.accessToken, start, end });
      return events.map((e) => ({ ...e, calendarId: c.calendarId, calendarName: c.calendarName }));
    })
  );

  const all: Array<{
    id: string;
    title: string;
    startTime: string;
    endTime: string;
    isAllDay: boolean;
    calendarId: string;
    calendarName: string;
  }> = [];

  for (const r of results) {
    if (r.status === 'fulfilled') all.push(...r.value);
  }

  const dedup = new Map<string, (typeof all)[number]>();
  for (const e of all) {
    const key = `${e.calendarId}:${e.id}:${e.startTime}`;
    if (!dedup.has(key)) dedup.set(key, e);
  }

  const events = Array.from(dedup.values()).sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );

  return NextResponse.json({ events });
}
