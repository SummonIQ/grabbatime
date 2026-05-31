type SmsPayload = {
  to: string;
  body: string;
};

function getEnv(name: string) {
  const value = process.env[name];
  return value && value.trim().length > 0 ? value : undefined;
}

/** Returns true only when all Sinch env vars are set. */
export function isSmsConfigured(): boolean {
  return !!(getEnv('SINCH_API_TOKEN') && getEnv('SINCH_FROM_NUMBER'));
}

export async function sendSms(
  payload: SmsPayload
): Promise<{ success: boolean; error?: string }> {
  const apiToken = getEnv('SINCH_API_TOKEN');
  const fromNumber = getEnv('SINCH_FROM_NUMBER');

  if (!apiToken || !fromNumber) {
    return { success: false, error: 'SMS not configured (missing Sinch credentials)' };
  }

  try {
    const url = 'https://api.sinch.com/sms/v1/messages';

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to: [payload.to],
        from: fromNumber,
        body: payload.body,
      }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      console.error('Failed to send SMS via Sinch', {
        status: res.status,
        response: text.slice(0, 2000),
      });
      return { success: false, error: `Sinch API error: ${res.status}` };
    }

    const json = (await res.json().catch(() => null)) as { id?: string } | null;
    if (json?.id) {
      console.info('[sms-sent]', { id: json.id, to: payload.to });
    }

    return { success: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Failed to send SMS via Sinch', error);
    return { success: false, error: message };
  }
}
