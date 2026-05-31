import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { buildIcsInvite } from '@/lib/ics';
import { buildRateLimitKey, getClientIp, rateLimit, rateLimitHeaders } from '@/lib/rate-limit';

// GET /api/bookings/[id]/ics/public - Download booking .ics (public, for confirmation page)
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const bookingIcsLimit = await rateLimit({
      key: buildRateLimitKey(['api', 'bookings', 'ics', 'public', getClientIp(req)]),
      limit: 60,
      windowMs: 60_000,
    });

    if (!bookingIcsLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests' },
        { status: 429, headers: rateLimitHeaders(bookingIcsLimit) }
      );
    }

    const booking = await db.booking.findUnique({
      where: { id: params.id },
      select: {
        id: true,
        startTime: true,
        endTime: true,
        conferenceJoinUrl: true,
        conferenceLocation: true,
        meetingType: {
          select: {
            name: true,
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

    const title = booking.meetingType.name;
    const organizerName = booking.meetingType.user?.name ?? undefined;

    const ics = buildIcsInvite({
      uid: `${booking.id}@grabbatime.com`,
      title,
      description: booking.conferenceJoinUrl
        ? `Booking confirmed\nJoin meeting: ${booking.conferenceJoinUrl}`
        : 'Booking confirmed',
      startTime: booking.startTime,
      endTime: booking.endTime,
      organizerName,
      location: booking.conferenceLocation || undefined,
      url: booking.conferenceJoinUrl || undefined,
    });

    return new NextResponse(ics, {
      status: 200,
      headers: {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition': 'attachment; filename="booking.ics"',
      },
    });
  } catch (error) {
    console.error('Error generating booking .ics:', error);
    return NextResponse.json({ error: 'Failed to generate calendar invite' }, { status: 500 });
  }
}
