import { NextRequest, NextResponse } from 'next/server';
import { subDays, format } from 'date-fns';

import { getApiUser } from '@/lib/api-auth';
import { db } from '@/lib/db';
import { getUserPlan } from '@/lib/stripe';
import { toCsv } from '@/lib/csv';

// GET /api/dashboard/analytics/export
// Returns a CSV of every booking in the last 30 days for Pro+ users.
export async function GET(req: NextRequest) {
  const user = await getApiUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { limits } = await getUserPlan(user.id);
  if (!limits.canViewAnalytics) {
    return NextResponse.json(
      { error: 'Analytics requires a Pro or Team plan' },
      { status: 403 }
    );
  }

  const now = new Date();
  const thirtyDaysAgo = subDays(now, 30);
  const meetingTypeIdParam = new URL(req.url).searchParams.get('meetingTypeId');

  const bookings = await db.booking.findMany({
    where: {
      userId: user.id,
      createdAt: { gte: thirtyDaysAgo },
      ...(meetingTypeIdParam && meetingTypeIdParam !== 'all'
        ? { meetingTypeId: meetingTypeIdParam }
        : {}),
    },
    include: {
      meetingType: { select: { name: true, duration: true, paymentAmount: true, paymentCurrency: true } },
    },
    orderBy: { createdAt: 'desc' },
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
    paymentStatus: b.paymentStatus ?? '',
    paymentAmountCents:
      b.paymentStatus === 'paid' ? (b.meetingType.paymentAmount ?? 0) : 0,
    paymentCurrency: b.meetingType.paymentCurrency ?? '',
    leadTimeDays: (
      (b.startTime.getTime() - b.createdAt.getTime()) /
      (1000 * 60 * 60 * 24)
    ).toFixed(2),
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
    { key: 'paymentStatus', header: 'Payment Status' },
    { key: 'paymentAmountCents', header: 'Payment Amount (cents)' },
    { key: 'paymentCurrency', header: 'Currency' },
    { key: 'leadTimeDays', header: 'Lead Time (days)' },
    { key: 'createdAt', header: 'Created At' },
  ]);

  const filename = `analytics-${format(new Date(), 'yyyy-MM-dd')}.csv`;
  return new NextResponse(csv, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="${filename}"`,
    },
  });
}
