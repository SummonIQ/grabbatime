const HUBSPOT_API = 'https://api.hubapi.com';

interface ContactResult {
  id: string;
}

export async function createOrUpdateContact(
  accessToken: string,
  guest: { email: string; name: string }
): Promise<ContactResult> {
  // Search for existing contact by email
  const searchRes = await fetch(`${HUBSPOT_API}/crm/v3/objects/contacts/search`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      filterGroups: [
        {
          filters: [
            { propertyName: 'email', operator: 'EQ', value: guest.email },
          ],
        },
      ],
    }),
  });

  if (!searchRes.ok) {
    throw new Error(`HubSpot search failed: ${searchRes.status}`);
  }

  const searchData = await searchRes.json();
  const [firstName, ...lastParts] = guest.name.split(' ');
  const lastName = lastParts.join(' ') || '';

  if (searchData.total > 0) {
    // Update existing contact
    const contactId = searchData.results[0].id;
    const updateRes = await fetch(`${HUBSPOT_API}/crm/v3/objects/contacts/${contactId}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        properties: { firstname: firstName, lastname: lastName },
      }),
    });

    if (!updateRes.ok) {
      throw new Error(`HubSpot update failed: ${updateRes.status}`);
    }

    return { id: contactId };
  }

  // Create new contact
  const createRes = await fetch(`${HUBSPOT_API}/crm/v3/objects/contacts`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        email: guest.email,
        firstname: firstName,
        lastname: lastName,
      },
    }),
  });

  if (!createRes.ok) {
    throw new Error(`HubSpot create contact failed: ${createRes.status}`);
  }

  const created = await createRes.json();
  return { id: created.id };
}

export async function logMeetingActivity(
  accessToken: string,
  contactId: string,
  booking: { title: string; startTime: string; endTime: string }
): Promise<void> {
  const startMs = new Date(booking.startTime).getTime();
  const endMs = new Date(booking.endTime).getTime();

  const res = await fetch(`${HUBSPOT_API}/crm/v3/objects/meetings`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        hs_meeting_title: booking.title,
        hs_meeting_start_time: new Date(booking.startTime).toISOString(),
        hs_meeting_end_time: new Date(booking.endTime).toISOString(),
        hs_timestamp: startMs,
        hs_meeting_outcome: 'SCHEDULED',
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`HubSpot create meeting failed: ${res.status}`);
  }

  const meeting = await res.json();

  // Associate meeting with contact
  await fetch(
    `${HUBSPOT_API}/crm/v3/objects/meetings/${meeting.id}/associations/contacts/${contactId}/meeting_event_to_contact`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    }
  );
}

export async function refreshAccessToken(
  refreshToken: string
): Promise<{ accessToken: string; refreshToken: string; expiresAt: Date }> {
  const res = await fetch('https://api.hubapi.com/oauth/v1/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: process.env.HUBSPOT_CLIENT_ID!,
      client_secret: process.env.HUBSPOT_CLIENT_SECRET!,
      refresh_token: refreshToken,
    }),
  });

  if (!res.ok) {
    throw new Error(`HubSpot token refresh failed: ${res.status}`);
  }

  const data = await res.json();

  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: new Date(Date.now() + data.expires_in * 1000),
  };
}
