import { NextRequest, NextResponse } from 'next/server';

import { db } from '@/lib/db';
import { requirePublicApiAuth } from '@/lib/public-api-auth';

export async function GET(req: NextRequest) {
  const authResult = await requirePublicApiAuth(req, { scopes: ['availability:read'] });
  if (!authResult.ok) return authResult.response;

  const availability = await db.availability.findFirst({
    where: { userId: authResult.auth.userId },
    include: {
      rules: {
        orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
        select: {
          id: true,
          dayOfWeek: true,
          startTime: true,
          endTime: true,
        },
      },
    },
  });

  if (!availability) {
    return NextResponse.json(
      { data: { timezone: 'America/New_York', rules: [] } },
      { headers: authResult.auth.rateLimitHeaders }
    );
  }

  return NextResponse.json(
    {
      data: {
        timezone: availability.timezone,
        rules: availability.rules,
      },
    },
    { headers: authResult.auth.rateLimitHeaders }
  );
}
