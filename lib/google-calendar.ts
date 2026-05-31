import crypto from 'node:crypto';

import { db } from '@/lib/db';

type GoogleCalendarConnection = {
  id: string;
  accessToken: string;
  refreshToken: string | null;
  expiresAt?: Date | null;
  calendarId: string;
  isPrimary?: boolean;
};

type GoogleCalendarEventResponse = {
  id?: string;
  hangoutLink?: string;
  conferenceData?: {
    entryPoints?: Array<{
      entryPointType?: string;
      uri?: string;
    }>;
  };
};

function getCalendarIdentifier(connection: GoogleCalendarConnection) {
  return connection.isPrimary ? 'primary' : encodeURIComponent(connection.calendarId);
}

async function parseGoogleError(response: Response) {
  const json = (await response.json().catch(() => null)) as {
    error?: {
      message?: string;
      status?: string;
    };
  } | null;

  return (
    json?.error?.message ||
    json?.error?.status ||
    (await response.text().catch(() => '')) ||
    `Google Calendar request failed with ${response.status}`
  );
}

export async function refreshGoogleAccessToken(connection: GoogleCalendarConnection) {
  if (!connection.refreshToken) return null;

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID || '',
      client_secret: process.env.GOOGLE_CLIENT_SECRET || '',
      refresh_token: connection.refreshToken,
      grant_type: 'refresh_token',
    }),
  });

  if (!res.ok) {
    console.error('Google token refresh failed:', res.status, await res.text().catch(() => ''));
    return null;
  }

  const data = (await res.json()) as {
    access_token: string;
    expires_in?: number;
  };

  const expiresAt = data.expires_in ? new Date(Date.now() + data.expires_in * 1000) : null;

  await db.calendarConnection.update({
    where: { id: connection.id },
    data: {
      accessToken: data.access_token,
      ...(expiresAt && { expiresAt }),
    },
  });

  return data.access_token;
}

async function makeCalendarRequest(
  connection: GoogleCalendarConnection,
  path: string,
  init: RequestInit
) {
  const call = async (accessToken: string) => {
    const url = new URL(
      `https://www.googleapis.com/calendar/v3/calendars/${getCalendarIdentifier(connection)}${path}`
    );
    return fetch(url.toString(), {
      ...init,
      headers: {
        ...(init.headers ?? {}),
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });
  };

  let response = await call(connection.accessToken);
  if (response.status === 401 && connection.refreshToken) {
    const refreshed = await refreshGoogleAccessToken(connection);
    if (refreshed) {
      response = await call(refreshed);
    }
  }

  return response;
}

function buildConferenceLocation(joinUrl: string | null) {
  return joinUrl ? `Google Meet: ${joinUrl}` : null;
}

function extractConferenceUrl(event: GoogleCalendarEventResponse) {
  const videoEntry = event.conferenceData?.entryPoints?.find(
    (entry) => entry.entryPointType === 'video' && typeof entry.uri === 'string'
  );

  return videoEntry?.uri || event.hangoutLink || null;
}

export async function upsertGoogleMeetEvent(params: {
  connection: GoogleCalendarConnection;
  existingEventId?: string | null;
  meetingName: string;
  guestName: string;
  guestEmail: string;
  guestNotes?: string | null;
  startTime: Date;
  endTime: Date;
  timezone: string;
  manageUrl?: string;
}) {
  const descriptionLines = [
    `Guest: ${params.guestName}`,
    `Email: ${params.guestEmail}`,
    params.guestNotes ? `Notes: ${params.guestNotes}` : null,
    params.manageUrl ? `Manage booking: ${params.manageUrl}` : null,
  ].filter(Boolean);

  const payload = {
    summary: params.meetingName,
    description: descriptionLines.join('\n'),
    start: {
      dateTime: params.startTime.toISOString(),
      timeZone: params.timezone,
    },
    end: {
      dateTime: params.endTime.toISOString(),
      timeZone: params.timezone,
    },
    conferenceData: {
      createRequest: {
        requestId: crypto.randomUUID(),
        conferenceSolutionKey: {
          type: 'hangoutsMeet',
        },
      },
    },
  };

  const eventPath = params.existingEventId
    ? `/events/${encodeURIComponent(params.existingEventId)}?conferenceDataVersion=1`
    : '/events?conferenceDataVersion=1';
  const method = params.existingEventId ? 'PATCH' : 'POST';

  const response = await makeCalendarRequest(params.connection, eventPath, {
    method,
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await parseGoogleError(response));
  }

  const event = (await response.json()) as GoogleCalendarEventResponse;
  const conferenceJoinUrl = extractConferenceUrl(event);

  return {
    eventId: event.id ?? params.existingEventId ?? null,
    conferenceJoinUrl,
    conferenceLocation: buildConferenceLocation(conferenceJoinUrl),
  };
}

export async function cancelGoogleCalendarEvent(params: {
  connection: GoogleCalendarConnection;
  eventId: string;
}) {
  const response = await makeCalendarRequest(
    params.connection,
    `/events/${encodeURIComponent(params.eventId)}`,
    { method: 'DELETE' }
  );

  if (response.status === 404 || response.status === 410) {
    return;
  }

  if (!response.ok) {
    throw new Error(await parseGoogleError(response));
  }
}
