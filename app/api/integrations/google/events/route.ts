import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { refreshGoogleAccessToken } from '@/lib/google-calendar';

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
      return NextResponse.json({ error: 'Invalid query parameters' }, { status: 400 });
    }

    const { start, end } = parsed.data;

    const connections = await db.calendarConnection.findMany({
      where: { userId: session.user.id, provider: 'google' },
    });

    if (connections.length === 0) {
      return NextResponse.json({ events: [] });
    }

    const allEvents: Array<{
      id: string;
      title: string;
      startTime: string;
      endTime: string;
      isAllDay: boolean;
      calendarId: string;
      calendarName: string;
      description?: string;
      location?: string;
      attendees?: string[];
      organizer?: string;
      htmlLink?: string;
    }> = [];

    for (const connection of connections) {
      let accessToken = connection.accessToken;

      // Always try to refresh if we have a refresh token — Google tokens expire after 1 hour
      if (connection.refreshToken) {
        const refreshed = await refreshGoogleAccessToken(connection);
        if (refreshed) accessToken = refreshed;
      }

      // Use 'primary' alias — works regardless of the stored calendarId format
      const calId = connection.isPrimary ? 'primary' : encodeURIComponent(connection.calendarId);
      const url = new URL(`https://www.googleapis.com/calendar/v3/calendars/${calId}/events`);
      url.searchParams.set('timeMin', start);
      url.searchParams.set('timeMax', end);
      url.searchParams.set('singleEvents', 'true');
      url.searchParams.set('orderBy', 'startTime');
      url.searchParams.set('maxResults', '250');

      const res = await fetch(url.toString(), {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (!res.ok) {
        console.error(
          `Google Calendar API error for ${connection.calendarId}:`,
          res.status,
          await res.text().catch(() => '')
        );
        // Try refreshing token once more
        if (res.status === 401) {
          const refreshed = await refreshGoogleAccessToken(connection);
          if (refreshed) {
            const retryRes = await fetch(url.toString(), {
              headers: { Authorization: `Bearer ${refreshed}` },
            });
            if (retryRes.ok) {
              const retryData = await retryRes.json();
              for (const item of retryData.items || []) {
                if (item.status === 'cancelled') continue;
                allEvents.push({
                  id: item.id,
                  title: item.summary || '(No title)',
                  startTime: item.start?.dateTime || item.start?.date || '',
                  endTime: item.end?.dateTime || item.end?.date || '',
                  isAllDay: !item.start?.dateTime,
                  calendarId: connection.calendarId,
                  calendarName: connection.calendarName,
                  description: item.description || undefined,
                  location: item.location || undefined,
                  attendees: Array.isArray(item.attendees)
                    ? item.attendees
                        .map(
                          (attendee: { displayName?: string; email?: string }) =>
                            attendee.displayName || attendee.email || ''
                        )
                        .filter((value: string) => value.trim().length > 0)
                    : undefined,
                  organizer: item.organizer?.displayName || item.organizer?.email || undefined,
                  htmlLink: item.htmlLink || undefined,
                });
              }
            }
          }
        }
        continue;
      }

      const data = await res.json();
      for (const item of data.items || []) {
        if (item.status === 'cancelled') continue;
        allEvents.push({
          id: item.id,
          title: item.summary || '(No title)',
          startTime: item.start?.dateTime || item.start?.date || '',
          endTime: item.end?.dateTime || item.end?.date || '',
          isAllDay: !item.start?.dateTime,
          calendarId: connection.calendarId,
          calendarName: connection.calendarName,
          description: item.description || undefined,
          location: item.location || undefined,
          attendees: Array.isArray(item.attendees)
            ? item.attendees
                .map(
                  (attendee: { displayName?: string; email?: string }) =>
                    attendee.displayName || attendee.email || ''
                )
                .filter((value: string) => value.trim().length > 0)
            : undefined,
          organizer: item.organizer?.displayName || item.organizer?.email || undefined,
          htmlLink: item.htmlLink || undefined,
        });
      }
    }

    return NextResponse.json({ events: allEvents });
  } catch (error) {
    console.error('Error fetching Google Calendar events:', error);
    return NextResponse.json({ error: 'Failed to fetch events' }, { status: 500 });
  }
}
