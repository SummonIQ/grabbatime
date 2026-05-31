import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { fetchAppleCalendarEvents } from '@/lib/apple-caldav';
import { upsertUserNotification } from '@/lib/notifications';

function appleHintFromUpstreamStatus(status?: number) {
  if (status === 401 || status === 403) {
    return 'Apple rejected the credentials. Make sure you are using an app-specific password (not your Apple ID password), and that iCloud Calendar is enabled for your Apple ID.';
  }
  if (status === 429) {
    return 'Apple rate-limited the request. Please try again in a minute.';
  }
  if (status && status >= 500) {
    return 'Apple calendar service returned an error. Please try again shortly.';
  }
  return 'Unable to fetch events from Apple. Please re-connect and try again.';
}

const querySchema = z.object({
  start: z.string().datetime(),
  end: z.string().datetime(),
});

export async function GET(req: NextRequest) {
  try {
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

    const connection = await db.calendarConnection.findFirst({
      where: { userId: session.user.id, provider: 'apple' },
      select: { providerAccountId: true, accessToken: true },
    });

    if (!connection) {
      return NextResponse.json({ events: [] });
    }

    const start = new Date(parsed.data.start);
    const end = new Date(parsed.data.end);

    const events = await fetchAppleCalendarEvents({
      icloudEmail: connection.providerAccountId,
      appPassword: connection.accessToken,
      start,
      end,
    });

    return NextResponse.json({
      events: events.map((event) => ({
        ...event,
        calendarId: 'primary',
        calendarName: connection.providerAccountId || 'Apple Calendar',
      })),
    });
  } catch (error) {
    const err = error as Error & { status?: number; body?: string };
    const upstreamStatus = typeof err.status === 'number' ? err.status : undefined;

    const session = await auth.api.getSession({ headers: req.headers });
    const userId = session?.user?.id;

    const hint = appleHintFromUpstreamStatus(upstreamStatus);

    let notificationId: string | null = null;
    if (userId) {
      try {
        notificationId = await upsertUserNotification({
          userId,
          type: 'integration.apple.events_fetch_failed',
          severity: 'error',
          title: 'Apple Calendar needs attention',
          message: hint,
          actionUrl: '/dashboard/integrations/apple',
          fingerprint: `integration.apple.events_fetch_failed:${upstreamStatus ?? 'unknown'}`,
        });
      } catch (e) {
        console.error('Failed to create notification for Apple events fetch error:', e);
      }
    }

    console.error('Error fetching Apple Calendar events:', {
      upstreamStatus,
      message: err?.message,
      bodyPreview: typeof err.body === 'string' ? err.body.slice(0, 300) : undefined,
    });

    return NextResponse.json(
      {
        error: 'Failed to fetch Apple Calendar events',
        upstreamStatus,
        hint,
        notificationId,
      },
      { status: 502 }
    );
  }
}
