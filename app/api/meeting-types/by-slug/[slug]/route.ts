import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { buildRateLimitKey, getClientIp, rateLimit, rateLimitHeaders } from '@/lib/rate-limit';

// GET /api/meeting-types/by-slug/[slug] - Public endpoint to get meeting type by slug
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const meetingTypeLimit = await rateLimit({
      key: buildRateLimitKey(['api', 'meeting-types', 'by-slug', getClientIp(req)]),
      limit: 120,
      windowMs: 60_000,
    });

    if (!meetingTypeLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests' },
        { status: 429, headers: rateLimitHeaders(meetingTypeLimit) }
      );
    }

    const meetingType = await db.meetingType.findFirst({
      where: {
        slug,
        isActive: true,
        archivedAt: null,
      },
      include: {
        user: {
          select: {
            name: true,
            image: true,
          },
        },
      },
    });

    if (!meetingType) {
      return NextResponse.json({ error: 'Meeting type not found' }, { status: 404 });
    }

    const pageCustomization = await db.pageCustomization.findUnique({
      where: { userId: meetingType.userId },
      select: {
        brandColor: true,
        accentColor: true,
        backgroundStyle: true,
        showPoweredBy: true,
        logoUrl: true,
        headline: true,
        subheadline: true,
      },
    });

    // Return public-safe meeting type data
    return NextResponse.json({
      id: meetingType.id,
      name: meetingType.name,
      description: meetingType.description,
      duration: meetingType.duration,
      slug: meetingType.slug,
      color: meetingType.color,
      bufferBefore: meetingType.bufferBefore,
      bufferAfter: meetingType.bufferAfter,
      minNoticeMinutes: meetingType.minNoticeMinutes,
      maxBookingWindowDays: meetingType.maxBookingWindowDays,
      maxBookingsPerDay: meetingType.maxBookingsPerDay,
      maxBookingsPerWeek: meetingType.maxBookingsPerWeek,
      user: {
        name: meetingType.user.name,
        image: meetingType.user.image,
      },
      pageCustomization: pageCustomization ?? null,
    });
  } catch (error) {
    console.error('Error fetching meeting type:', error);
    return NextResponse.json({ error: 'Failed to fetch meeting type' }, { status: 500 });
  }
}
