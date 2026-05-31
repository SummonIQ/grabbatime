import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { buildRateLimitKey, getClientIp, rateLimit, rateLimitHeaders } from '@/lib/rate-limit';

// GET /api/bookings/[id]/public - Get booking details (public, for confirmation page)
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const bookingPublicLimit = await rateLimit({
      key: buildRateLimitKey(['api', 'bookings', 'public', getClientIp(req)]),
      limit: 60,
      windowMs: 60_000,
    });

    if (!bookingPublicLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests' },
        { status: 429, headers: rateLimitHeaders(bookingPublicLimit) }
      );
    }

    const booking = await db.booking.findUnique({
      where: {
        id: params.id,
      },
      select: {
        id: true,
        startTime: true,
        endTime: true,
        timezone: true,
        status: true,
        conferenceJoinUrl: true,
        conferenceLocation: true,
        meetingType: {
          select: {
            name: true,
            duration: true,
            color: true,
            user: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    return NextResponse.json(booking);
  } catch (error) {
    console.error('Error fetching booking:', error);
    return NextResponse.json({ error: 'Failed to fetch booking' }, { status: 500 });
  }
}
