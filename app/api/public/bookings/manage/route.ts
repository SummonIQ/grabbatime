import { NextRequest, NextResponse } from 'next/server';
import { getManageBookingByToken } from '@/lib/booking-manage';
import { buildRateLimitKey, getClientIp, rateLimit, rateLimitHeaders } from '@/lib/rate-limit';

export async function GET(req: NextRequest) {
  try {
    const manageLimit = await rateLimit({
      key: buildRateLimitKey(['api', 'public', 'bookings', 'manage', getClientIp(req)]),
      limit: 60,
      windowMs: 60_000,
    });

    if (!manageLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests' },
        { status: 429, headers: rateLimitHeaders(manageLimit) }
      );
    }

    const token = req.nextUrl.searchParams.get('token');

    if (!token) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const result = await getManageBookingByToken(token);

    if (result.status === 'not_found') {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    if (result.status === 'expired') {
      return NextResponse.json({ error: 'Not found' }, { status: 410 });
    }

    return NextResponse.json(result.data);
  } catch (error) {
    console.error('Error fetching booking manage details:', error);
    return NextResponse.json({ error: 'Failed to fetch booking' }, { status: 500 });
  }
}
