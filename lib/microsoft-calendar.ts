import 'server-only';

import { db } from '@/lib/db';

const MICROSOFT_TOKEN_URL = 'https://login.microsoftonline.com/common/oauth2/v2.0/token';
const GRAPH_BASE_URL = 'https://graph.microsoft.com/v1.0';
const TOKEN_REFRESH_SKEW_MS = 60 * 1000;

export type MicrosoftCalendarConnection = {
  id: string;
  userId: string;
  calendarId: string;
  calendarName: string;
  accessToken: string;
  refreshToken: string | null;
  expiresAt: Date | null;
};

export type MicrosoftCalendarEvent = {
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
  webLink?: string;
};

type GraphEventDateTime = {
  dateTime?: string;
  timeZone?: string;
};

type GraphCalendarViewPage = {
  value?: Array<{
    id?: string;
    subject?: string;
    isAllDay?: boolean;
    start?: GraphEventDateTime;
    end?: GraphEventDateTime;
    bodyPreview?: string;
    webLink?: string;
    organizer?: {
      emailAddress?: {
        name?: string;
        address?: string;
      };
    };
    location?: {
      displayName?: string;
    };
    attendees?: Array<{
      emailAddress?: {
        name?: string;
        address?: string;
      };
    }>;
  }>;
  '@odata.nextLink'?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object';
}

function parseGraphDateTime(value: GraphEventDateTime | null | undefined) {
  const raw = value?.dateTime?.trim();
  if (!raw) return null;

  if (/([zZ]|[+-]\d{2}:\d{2})$/.test(raw)) {
    const parsed = new Date(raw);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  if ((value?.timeZone ?? '').toUpperCase() === 'UTC') {
    const parsed = new Date(`${raw}Z`);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

async function refreshMicrosoftAccessToken(connection: MicrosoftCalendarConnection) {
  if (!connection.refreshToken) {
    throw new Error('Microsoft calendar token expired and no refresh token is available');
  }

  const clientId = process.env.MICROSOFT_CLIENT_ID;
  const clientSecret = process.env.MICROSOFT_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error('Missing Microsoft OAuth client credentials');
  }

  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: 'refresh_token',
    refresh_token: connection.refreshToken,
  });

  const res = await fetch(MICROSOFT_TOKEN_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body,
    cache: 'no-store',
  });

  const json = (await res.json().catch(() => null)) as unknown;
  if (!res.ok) {
    const message =
      isRecord(json) && typeof json.error_description === 'string'
        ? json.error_description
        : isRecord(json) && typeof json.error === 'string'
          ? json.error
          : 'microsoft_token_refresh_failed';
    throw new Error(message);
  }

  const token = json as {
    access_token: string;
    refresh_token?: string;
    expires_in?: number;
  };

  const expiresAt = token.expires_in ? new Date(Date.now() + token.expires_in * 1000) : null;

  const updated = await db.calendarConnection.update({
    where: { id: connection.id },
    data: {
      accessToken: token.access_token,
      refreshToken: token.refresh_token ?? connection.refreshToken,
      expiresAt: expiresAt ?? undefined,
    },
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

  return updated satisfies MicrosoftCalendarConnection;
}

async function ensureActiveMicrosoftConnection(connection: MicrosoftCalendarConnection) {
  if (
    !connection.expiresAt ||
    connection.expiresAt.getTime() - Date.now() > TOKEN_REFRESH_SKEW_MS
  ) {
    return connection;
  }

  return refreshMicrosoftAccessToken(connection);
}

async function graphRequest<T>(
  accessToken: string,
  url: string,
  init?: {
    headers?: Record<string, string>;
  }
) {
  const res = await fetch(url, {
    headers: {
      authorization: `Bearer ${accessToken}`,
      ...init?.headers,
    },
    cache: 'no-store',
  });

  const json = (await res.json().catch(() => null)) as unknown;
  if (!res.ok) {
    const message =
      isRecord(json) && isRecord(json.error) && typeof json.error.message === 'string'
        ? json.error.message
        : isRecord(json) && typeof json.error_description === 'string'
          ? json.error_description
          : 'microsoft_graph_failed';
    throw new Error(message);
  }

  return json as T;
}

export async function fetchMicrosoftCalendarEvents(params: {
  connection: MicrosoftCalendarConnection;
  start: Date;
  end: Date;
}): Promise<MicrosoftCalendarEvent[]> {
  const connection = await ensureActiveMicrosoftConnection(params.connection);

  let nextUrl: URL | null = new URL(
    `${GRAPH_BASE_URL}/me/calendars/${encodeURIComponent(connection.calendarId)}/calendarView`
  );
  nextUrl.searchParams.set('startDateTime', params.start.toISOString());
  nextUrl.searchParams.set('endDateTime', params.end.toISOString());
  nextUrl.searchParams.set(
    '$select',
    'id,subject,start,end,isAllDay,bodyPreview,location,attendees,organizer,webLink'
  );
  nextUrl.searchParams.set('$top', '200');

  const events: MicrosoftCalendarEvent[] = [];

  while (nextUrl) {
    const page: GraphCalendarViewPage = await graphRequest(
      connection.accessToken,
      nextUrl.toString(),
      {
      headers: {
        Prefer: 'outlook.timezone="UTC"',
      },
    });

    for (const event of page.value ?? []) {
      const startDate = parseGraphDateTime(event.start);
      const endDate = parseGraphDateTime(event.end);
      if (!startDate || !endDate) continue;
      if (endDate <= params.start || startDate >= params.end) continue;

      events.push({
        id: event.id || `${startDate.toISOString()}-${endDate.toISOString()}`,
        title: event.subject || '(No title)',
        startTime: startDate.toISOString(),
        endTime: endDate.toISOString(),
        isAllDay: !!event.isAllDay,
        calendarId: connection.calendarId,
        calendarName: connection.calendarName,
        description: event.bodyPreview || undefined,
        location: event.location?.displayName || undefined,
        attendees: (event.attendees ?? [])
          .map((attendee) => attendee.emailAddress?.name || attendee.emailAddress?.address || '')
          .filter((value) => value.trim().length > 0),
        organizer:
          event.organizer?.emailAddress?.name || event.organizer?.emailAddress?.address || undefined,
        webLink: event.webLink || undefined,
      });
    }

    nextUrl = page['@odata.nextLink'] ? new URL(page['@odata.nextLink']) : null;
  }

  events.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  return events;
}
