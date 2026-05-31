import { NextRequest, NextResponse } from 'next/server';

import { db } from '@/lib/db';
import { requirePublicApiAuth } from '@/lib/public-api-auth';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requirePublicApiAuth(req, { scopes: ['bookings:read'] });
  if (!authResult.ok) return authResult.response;

  const { id } = await params;

  const booking = await db.booking.findFirst({
    where: { id, userId: authResult.auth.userId },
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
  });

  if (!booking) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return NextResponse.json(
    { data: booking },
    { headers: authResult.auth.rateLimitHeaders }
  );
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requirePublicApiAuth(req, { scopes: ['bookings:write'] });
  if (!authResult.ok) return authResult.response;

  const { id } = await params;

  const booking = await db.booking.findFirst({
    where: { id, userId: authResult.auth.userId },
  });

  if (!booking) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const body = await req.json();
  const { status } = body;

  if (status && !['cancelled'].includes(status)) {
    return NextResponse.json(
      { error: 'Only cancellation is supported via API' },
      { status: 400 }
    );
  }

  const updated = await db.booking.update({
    where: { id },
    data: { ...(status && { status }) },
    select: {
      id: true,
      startTime: true,
      endTime: true,
      guestName: true,
      guestEmail: true,
      status: true,
      timezone: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return NextResponse.json(
    { data: updated },
    { headers: authResult.auth.rateLimitHeaders }
  );
}
