import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getApiUser } from '@/lib/api-auth';
import { meetingTypeCreateSchema, formatZodError } from '@/lib/schemas';
import { getUserPlan } from '@/lib/stripe';

// GET /api/meeting-types - Get all meeting types for the authenticated user
// By default hides archived types. Pass ?includeArchived=true to see them too.
export async function GET(req: NextRequest) {
  try {
    const user = await getApiUser(req);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const includeArchived =
      new URL(req.url).searchParams.get('includeArchived') === 'true';

    const meetingTypes = await db.meetingType.findMany({
      where: {
        userId: user.id,
        ...(includeArchived ? {} : { archivedAt: null }),
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(meetingTypes);
  } catch (error) {
    console.error('Error fetching meeting types:', error);
    return NextResponse.json({ error: 'Failed to fetch meeting types' }, { status: 500 });
  }
}

// POST /api/meeting-types - Create a new meeting type
export async function POST(req: NextRequest) {
  try {
    const user = await getApiUser(req);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();

    // Validate with Zod schema
    const parseResult = meetingTypeCreateSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json(formatZodError(parseResult.error), { status: 400 });
    }

    const {
      name,
      description,
      duration,
      slug,
      color,
      bufferBefore,
      bufferAfter,
      minNoticeMinutes,
      maxBookingWindowDays,
      maxBookingsPerDay,
      maxBookingsPerWeek,
      conferenceProvider,
      requirePayment,
      paymentAmount,
      paymentCurrency,
    } = parseResult.data;

    if (conferenceProvider === 'google_meet') {
      const googleConnection = await db.calendarConnection.findFirst({
        where: {
          userId: user.id,
          provider: 'google',
        },
        select: { id: true },
      });

      if (!googleConnection) {
        return NextResponse.json(
          {
            error: 'Connect Google Calendar before enabling Google Meet links',
            fieldErrors: {
              conferenceProvider: ['Connect Google Calendar before enabling Google Meet links'],
            },
          },
          { status: 400 }
        );
      }
    }

    // Check plan limits
    const { limits } = await getUserPlan(user.id);
    // Archived types don't count against the plan limit
    const meetingTypeCount = await db.meetingType.count({
      where: { userId: user.id, archivedAt: null },
    });

    if (meetingTypeCount >= limits.meetingTypes) {
      return NextResponse.json(
        {
          error: 'Plan limit reached',
          message: 'Upgrade to Pro to create more meeting types',
          upgrade: true,
        },
        { status: 403 }
      );
    }

    if (requirePayment && !limits.canCollectPayments) {
      return NextResponse.json(
        {
          error: 'Upgrade to Pro to collect payments',
          fieldErrors: {
            requirePayment: ['Upgrade to Pro to collect payments'],
          },
          upgrade: true,
        },
        { status: 403 }
      );
    }

    // Check if slug already exists (globally unique for public booking URLs)
    const existing = await db.meetingType.findUnique({
      where: { slug },
    });

    if (existing) {
      return NextResponse.json(
        {
          error: 'A meeting type with this slug already exists',
          fieldErrors: { slug: ['This slug is already in use'] },
        },
        { status: 400 }
      );
    }

    const meetingType = await db.meetingType.create({
      data: {
        userId: user.id,
        name,
        description,
        duration,
        slug,
        color,
        bufferBefore,
        bufferAfter,
        minNoticeMinutes,
        maxBookingWindowDays,
        maxBookingsPerDay,
        maxBookingsPerWeek,
        conferenceProvider,
        requirePayment,
        paymentAmount: requirePayment ? paymentAmount : null,
        paymentCurrency,
        isActive: true,
      },
    });

    return NextResponse.json(meetingType, { status: 201 });
  } catch (error) {
    console.error('Error creating meeting type:', error);
    return NextResponse.json({ error: 'Failed to create meeting type' }, { status: 500 });
  }
}
