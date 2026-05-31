import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { fetchAppleCalendarEvents } from '@/lib/apple-caldav';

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

function appleHintFromError(error: unknown) {
  const err = error as Error & { status?: number };
  const message = err?.message ?? '';

  if (message.includes('Unable to discover iCloud principal URL')) {
    return 'Apple accepted the request, but GrabbaTime could not discover your iCloud CalDAV principal. Make sure iCloud Calendar is enabled on your Apple account and try again.';
  }

  if (message.includes('Unable to discover iCloud calendar home')) {
    return 'Apple responded, but GrabbaTime could not locate your iCloud calendar home. Make sure Calendar is enabled for your Apple ID in iCloud settings.';
  }

  if (message.includes('Unable to locate an iCloud calendar')) {
    return 'Your Apple account did not expose any iCloud calendars. Open Apple Calendar once, make sure iCloud Calendar is enabled, then try again.';
  }

  return appleHintFromUpstreamStatus(typeof err?.status === 'number' ? err.status : undefined);
}

const connectSchema = z.object({
  icloudEmail: z.string().email(),
  appPassword: z.string().min(6),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const parsed = connectSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', fieldErrors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const icloudEmail = parsed.data.icloudEmail.trim().toLowerCase();
    const appPassword = parsed.data.appPassword.trim().replace(/\s+/g, '');

    try {
      const now = new Date();
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      await fetchAppleCalendarEvents({
        icloudEmail,
        appPassword,
        start: now,
        end: tomorrow,
      });
    } catch (error) {
      const err = error as Error & { status?: number };
      const upstreamStatus = typeof err.status === 'number' ? err.status : undefined;
      return NextResponse.json(
        {
          error: appleHintFromError(error),
          upstreamStatus,
        },
        { status: 400 }
      );
    }

    await db.calendarConnection.upsert({
      where: {
        userId_provider_calendarId: {
          userId: session.user.id,
          provider: 'apple',
          calendarId: 'primary',
        },
      },
      create: {
        userId: session.user.id,
        provider: 'apple',
        providerAccountId: icloudEmail,
        accessToken: appPassword,
        refreshToken: null,
        expiresAt: null,
        calendarId: 'primary',
        calendarName: 'Apple Calendar',
        isPrimary: true,
      },
      update: {
        providerAccountId: icloudEmail,
        accessToken: appPassword,
        refreshToken: null,
        expiresAt: null,
        calendarName: 'Apple Calendar',
        isPrimary: true,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error connecting Apple Calendar:', error);
    return NextResponse.json({ error: 'Failed to connect Apple Calendar' }, { status: 500 });
  }
}
