import { NextRequest, NextResponse } from 'next/server';

import { db } from '@/lib/db';
import { requirePublicApiAuth } from '@/lib/public-api-auth';

export async function GET(req: NextRequest) {
  const authResult = await requirePublicApiAuth(req, { scopes: ['bookings:read'] });
  if (!authResult.ok) return authResult.response;

  const { searchParams } = req.nextUrl;
  const status = searchParams.get('status') || undefined;
  const limit = Math.min(Number(searchParams.get('limit')) || 50, 100);
  const offset = Number(searchParams.get('offset')) || 0;

  const where: Record<string, unknown> = {
    userId: authResult.auth.userId,
  };
  if (status) {
    where.status = status;
  }

  const [bookings, total] = await Promise.all([
    db.booking.findMany({
      where,
      orderBy: { startTime: 'desc' },
      take: limit,
      skip: offset,
      select: {
        id: true,
        startTime: true,
        endTime: true,
        guestName: true,
        guestEmail: true,
        guestNotes: true,
        status: true,
        timezone: true,
        createdAt: true,
        updatedAt: true,
        meetingType: {
          select: {
            id: true,
            name: true,
            slug: true,
            duration: true,
          },
        },
      },
    }),
    db.booking.count({ where }),
  ]);

  return NextResponse.json(
    { data: bookings, total, limit, offset },
    { headers: authResult.auth.rateLimitHeaders }
  );
}
