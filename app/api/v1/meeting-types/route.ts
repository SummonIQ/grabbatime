import { NextRequest, NextResponse } from 'next/server';

import { db } from '@/lib/db';
import { requirePublicApiAuth } from '@/lib/public-api-auth';

type MeetingTypeDelegate = {
  findMany: (args: unknown) => Promise<unknown[]>;
};

const meetingType = (db as unknown as { meetingType: MeetingTypeDelegate }).meetingType;

export async function GET(req: NextRequest) {
  const authResult = await requirePublicApiAuth(req, { scopes: ['meeting-types:read'] });
  if (!authResult.ok) return authResult.response;

  const meetingTypes = await meetingType.findMany({
    where: {
      userId: authResult.auth.userId,
    },
    orderBy: {
      createdAt: 'desc',
    },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      duration: true,
      color: true,
      isActive: true,
      bufferBefore: true,
      bufferAfter: true,
      minNoticeMinutes: true,
      maxBookingWindowDays: true,
      maxBookingsPerDay: true,
      maxBookingsPerWeek: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return NextResponse.json(
    { data: meetingTypes },
    {
      headers: authResult.auth.rateLimitHeaders,
    }
  );
}
