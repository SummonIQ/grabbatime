const VERCEL_API_TOKEN = process.env.VERCEL_API_TOKEN;
const VERCEL_PROJECT_ID = process.env.VERCEL_PROJECT_ID;
const VERCEL_TEAM_ID = process.env.VERCEL_TEAM_ID;

function teamQuery() {
  return VERCEL_TEAM_ID ? `?teamId=${VERCEL_TEAM_ID}` : '';
}

export async function addDomainToVercel(domain: string) {
  if (!VERCEL_API_TOKEN || !VERCEL_PROJECT_ID) {
    console.warn('[custom-domains] Missing VERCEL_API_TOKEN or VERCEL_PROJECT_ID');
    return { ok: false, error: 'Vercel API not configured' };
  }

  const res = await fetch(
    `https://api.vercel.com/v10/projects/${VERCEL_PROJECT_ID}/domains${teamQuery()}`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${VERCEL_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name: domain }),
    }
  );

  const data = await res.json();
  if (!res.ok) {
    return { ok: false, error: data.error?.message || 'Failed to add domain' };
  }
  return { ok: true, data };
}

export async function removeDomainFromVercel(domain: string) {
  if (!VERCEL_API_TOKEN || !VERCEL_PROJECT_ID) {
    return { ok: false, error: 'Vercel API not configured' };
  }

  const res = await fetch(
    `https://api.vercel.com/v9/projects/${VERCEL_PROJECT_ID}/domains/${domain}${teamQuery()}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${VERCEL_API_TOKEN}` },
    }
  );

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return { ok: false, error: (data as { error?: { message?: string } }).error?.message || 'Failed to remove domain' };
  }
  return { ok: true };
}

export async function getDomainConfig(domain: string): Promise<{
  ok: boolean;
  configured: boolean;
  error?: string;
  cnames?: Array<{ type: string; value: string }>;
}> {
  if (!VERCEL_API_TOKEN) {
    return { ok: false, configured: false, error: 'Vercel API not configured' };
  }

  const res = await fetch(
    `https://api.vercel.com/v6/domains/${domain}/config${teamQuery()}`,
    {
      headers: { Authorization: `Bearer ${VERCEL_API_TOKEN}` },
    }
  );

  if (!res.ok) {
    return { ok: false, configured: false, error: 'Failed to check domain' };
  }

  const data = await res.json();
  return {
    ok: true,
    configured: !data.misconfigured,
    cnames: data.cnames || [],
  };
}
