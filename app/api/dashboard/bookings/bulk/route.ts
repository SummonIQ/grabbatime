import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@/generated/prisma/client';
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, subDays } from 'date-fns';

import { getApiUser } from '@/lib/api-auth';
import { db } from '@/lib/db';

type BulkAction = 'cancel' | 'mark_no_show';
type DateRange = 'all' | 'upcoming' | 'past' | 'thisWeek' | 'thisMonth' | 'last30';

const ALLOWED_ACTIONS: Set<BulkAction> = new Set(['cancel', 'mark_no_show']);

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

// POST /api/dashboard/bookings/bulk
// Body: { action: 'cancel' | 'mark_no_show', filter: { q, status, range, type } }
// Applies the action to every booking matching the filter set.
export async function POST(req: NextRequest) {
  try {
    const user = await getApiUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const action = body.action as BulkAction;
    if (!ALLOWED_ACTIONS.has(action)) {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    const filter = body.filter || {};
    const q = (filter.q || '').trim();
    const statusParam = filter.status || 'all';
    const rangeParam = (filter.range || 'all') as DateRange;
    const meetingTypeId = filter.type || 'all';

    // Only these states are eligible for bulk cancel/no_show — prevents
    // re-processing already-cancelled or already-no-show rows.
    const eligibleStatuses = ['confirmed', 'rescheduled'];
    const statusFilter: Prisma.StringFilter =
      statusParam !== 'all' && eligibleStatuses.includes(statusParam)
        ? { equals: statusParam }
        : { in: eligibleStatuses };

    const where: Prisma.BookingWhereInput = {
      meetingType: { userId: user.id },
      status: statusFilter,
    };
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

    const newStatus = action === 'cancel' ? 'cancelled' : 'no_show';
    const result = await db.booking.updateMany({
      where,
      data: { status: newStatus },
    });

    return NextResponse.json({ success: true, updated: result.count });
  } catch (error) {
    console.error('Error running bulk booking action:', error);
    return NextResponse.json({ error: 'Failed to run bulk action' }, { status: 500 });
  }
}
