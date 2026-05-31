import { NextRequest, NextResponse } from 'next/server';
import { getApiUser } from '@/lib/api-auth';
import { db } from '@/lib/db';
import { startOfWeek, endOfWeek } from 'date-fns';

// GET /api/dashboard/stats - Get dashboard statistics for the authenticated user
export async function GET(req: NextRequest) {
  try {
    const user = await getApiUser(req);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = user.id;
    const now = new Date();
    const weekStart = startOfWeek(now, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(now, { weekStartsOn: 1 });

    // Run all queries in parallel
    const [totalBookings, thisWeekBookings, activeMeetingTypes, avgDurationResult] =
      await Promise.all([
        // Total confirmed bookings
        db.booking.count({
          where: {
            userId,
            status: 'confirmed',
          },
        }),

        // This week's upcoming bookings
        db.booking.count({
          where: {
            userId,
            status: 'confirmed',
            startTime: {
              gte: weekStart,
              lte: weekEnd,
            },
          },
        }),

        // Active meeting types
        db.meetingType.count({
          where: {
            userId,
            isActive: true,
          },
        }),

        // Average meeting duration from meeting types
        db.meetingType.aggregate({
          where: {
            userId,
            isActive: true,
          },
          _avg: {
            duration: true,
          },
        }),
      ]);

    const avgDuration = Math.round(avgDurationResult._avg.duration || 0);

    return NextResponse.json({
      totalBookings,
      thisWeekBookings,
      activeMeetingTypes,
      avgDuration,
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json({ error: 'Failed to fetch dashboard stats' }, { status: 500 });
  }
}
