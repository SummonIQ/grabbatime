import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { fetchMicrosoftCalendarEvents } from '@/lib/microsoft-calendar';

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

  const connections = await db.calendarConnection.findMany({
    where: { userId: session.user.id, provider: 'microsoft' },
    select: {
      id: true,
      userId: true,
      calendarId: true,
      calendarName: true,
      accessToken: true,
      refreshToken: true,
      expiresAt: true,
    },
  });

  if (connections.length === 0) {
    return NextResponse.json({ events: [] });
  }

  try {
    const start = new Date(parsed.data.start);
    const end = new Date(parsed.data.end);

    const results = await Promise.all(
      connections.map((connection) =>
        fetchMicrosoftCalendarEvents({
          connection,
          start,
          end,
        })
      )
    );

    const dedup = new Map<string, (typeof results)[number][number]>();
    for (const calendarEvents of results) {
      for (const event of calendarEvents) {
        const key = `${event.calendarId}:${event.id}:${event.startTime}`;
        if (!dedup.has(key)) dedup.set(key, event);
      }
    }

    const events = Array.from(dedup.values()).sort(
      (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    );

    return NextResponse.json({ events });
  } catch (error) {
    console.error('Error fetching Microsoft Calendar events:', error);
    return NextResponse.json(
      { error: 'Failed to fetch Outlook Calendar events' },
      { status: 502 }
    );
  }
}
