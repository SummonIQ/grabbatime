import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@/generated/prisma/client';
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, subDays, format } from 'date-fns';

import { getApiUser } from '@/lib/api-auth';
import { db } from '@/lib/db';
import { toCsv } from '@/lib/csv';

type DateRange = 'all' | 'upcoming' | 'past' | 'thisWeek' | 'thisMonth' | 'last30';

function buildDateFilter(range: DateRange): Prisma.DateTimeFilter | undefined {
  const now = new Date();
  switch (range) {
    case 'upcoming':
      return { gte: now };
    case 'past':
      return { lt: now };
    case 'thisWeek':
      return {
        gte: startOfWeek(now, { weekStartsOn: 1 }),
        lte: endOfWeek(now, { weekStartsOn: 1 }),
      };
    case 'thisMonth':
      return { gte: startOfMonth(now), lte: endOfMonth(now) };
    case 'last30':
      return { gte: subDays(now, 30) };
    case 'all':
    default:
      return undefined;
  }
}

// GET /api/dashboard/bookings/export?q=...&status=...&range=...&type=...
// Mirrors the filters on the bookings page and returns a CSV of every
// matching booking (no pagination).
export async function GET(req: NextRequest) {
  const user = await getApiUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') || '').trim();
  const statusParam = searchParams.get('status') || 'all';
  const rangeParam = (searchParams.get('range') || 'all') as DateRange;
  const meetingTypeId = searchParams.get('type') || 'all';

  const where: Prisma.BookingWhereInput = {
    meetingType: { userId: user.id },
  };

  if (statusParam !== 'all') {
    where.status = statusParam;
  }
  if (meetingTypeId !== 'all') {
    where.meetingTypeId = meetingTypeId;
  }
  const dateFilter = buildDateFilter(rangeParam);
  if (dateFilter) {
    where.startTime = dateFilter;
  }
  if (q) {
    where.OR = [
      { guestName: { contains: q, mode: 'insensitive' } },
      { guestEmail: { contains: q, mode: 'insensitive' } },
    ];
  }

  const bookings = await db.booking.findMany({
    where,
    include: {
      meetingType: { select: { name: true, duration: true } },
    },
    orderBy: { startTime: 'desc' },
  });

  const rows = bookings.map((b) => ({
    id: b.id,
    meetingType: b.meetingType.name,
    durationMinutes: b.meetingType.duration,
    status: b.status,
    startTime: b.startTime.toISOString(),
    endTime: b.endTime.toISOString(),
    timezone: b.timezone,
    guestName: b.guestName,
    guestEmail: b.guestEmail,
    guestPhone: b.guestPhone ?? '',
    guestNotes: (b.guestNotes ?? '').replace(/\r?\n/g, ' '),
    paymentStatus: b.paymentStatus ?? '',
    createdAt: b.createdAt.toISOString(),
  }));

  const csv = toCsv(rows, [
    { key: 'id', header: 'Booking ID' },
    { key: 'meetingType', header: 'Meeting Type' },
    { key: 'durationMinutes', header: 'Duration (min)' },
    { key: 'status', header: 'Status' },
    { key: 'startTime', header: 'Start Time' },
    { key: 'endTime', header: 'End Time' },
    { key: 'timezone', header: 'Timezone' },
    { key: 'guestName', header: 'Guest Name' },
    { key: 'guestEmail', header: 'Guest Email' },
    { key: 'guestPhone', header: 'Guest Phone' },
    { key: 'guestNotes', header: 'Notes' },
    { key: 'paymentStatus', header: 'Payment Status' },
    { key: 'createdAt', header: 'Created At' },
  ]);

  const filename = `bookings-${format(new Date(), 'yyyy-MM-dd')}.csv`;
  return new NextResponse(csv, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="${filename}"`,
    },
  });
}
