import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { formatZodError, meetingTypeUpdateSchema } from '@/lib/schemas';
import { getUserPlan } from '@/lib/stripe';

// GET /api/meeting-types/[id] - Get a specific meeting type
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const meetingType = await db.meetingType.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!meetingType) {
      return NextResponse.json({ error: 'Meeting type not found' }, { status: 404 });
    }

    return NextResponse.json(meetingType);
  } catch (error) {
    console.error('Error fetching meeting type:', error);
    return NextResponse.json({ error: 'Failed to fetch meeting type' }, { status: 500 });
  }
}

// PATCH /api/meeting-types/[id] - Update a meeting type
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();

    const normalizeNumber = (value: unknown) => {
      if (value === null || value === undefined) return value;
      const n = typeof value === 'number' ? value : Number(value);
      return Number.isFinite(n) ? n : value;
    };

    const normalizedBody = {
      ...body,
      duration: normalizeNumber(body?.duration),
      bufferBefore: normalizeNumber(body?.bufferBefore),
      bufferAfter: normalizeNumber(body?.bufferAfter),
      minNoticeMinutes: normalizeNumber(body?.minNoticeMinutes),
      maxBookingWindowDays: normalizeNumber(body?.maxBookingWindowDays),
      maxBookingsPerDay: normalizeNumber(body?.maxBookingsPerDay),
      maxBookingsPerWeek: normalizeNumber(body?.maxBookingsPerWeek),
      paymentAmount: normalizeNumber(body?.paymentAmount),
    };

    const parseResult = meetingTypeUpdateSchema.safeParse(normalizedBody);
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
      isActive,
    } = parseResult.data;

    // Check if meeting type exists and belongs to user
    const existing = await db.meetingType.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Meeting type not found' }, { status: 404 });
    }

    if (requirePayment) {
      const { limits } = await getUserPlan(session.user.id);
      if (!limits.canCollectPayments) {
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
    }

    if (conferenceProvider === 'google_meet') {
      const googleConnection = await db.calendarConnection.findFirst({
        where: {
          userId: session.user.id,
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

    // If slug is being changed, check it's not already in use (globally unique)
    if (slug && slug !== existing.slug) {
      const slugExists = await db.meetingType.findFirst({
        where: {
          slug,
          id: { not: params.id },
        },
      });

      if (slugExists) {
        return NextResponse.json(
          { error: 'A meeting type with this slug already exists' },
          { status: 400 }
        );
      }
    }

    const meetingType = await db.meetingType.update({
      where: {
        id: params.id,
      },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(duration !== undefined && { duration }),
        ...(slug && { slug }),
        ...(color && { color }),
        ...(bufferBefore !== undefined && { bufferBefore }),
        ...(bufferAfter !== undefined && { bufferAfter }),
        ...(minNoticeMinutes !== undefined && { minNoticeMinutes }),
        ...(maxBookingWindowDays !== undefined && { maxBookingWindowDays }),
        ...(maxBookingsPerDay !== undefined && { maxBookingsPerDay }),
        ...(maxBookingsPerWeek !== undefined && { maxBookingsPerWeek }),
        ...(conferenceProvider !== undefined && { conferenceProvider }),
        ...(requirePayment !== undefined && { requirePayment }),
        ...(paymentAmount !== undefined && {
          paymentAmount: requirePayment === false ? null : paymentAmount,
        }),
        ...(paymentCurrency !== undefined && { paymentCurrency }),
        ...(requirePayment === false && { paymentAmount: null }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return NextResponse.json(meetingType);
  } catch (error) {
    console.error('Error updating meeting type:', error);
    return NextResponse.json({ error: 'Failed to update meeting type' }, { status: 500 });
  }
}

// DELETE /api/meeting-types/[id]
// Default behavior: soft-delete (archive) to preserve bookings history.
// Pass ?permanent=true to hard-delete — only allowed if the meeting type
// has zero bookings attached, since deleting cascades and wipes them.
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const existing = await db.meetingType.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
      select: { id: true, _count: { select: { bookings: true } } },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Meeting type not found' }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const permanent = searchParams.get('permanent') === 'true';

    if (permanent) {
      if (existing._count.bookings > 0) {
        return NextResponse.json(
          {
            error:
              'This meeting type has bookings. Archive it instead to preserve history.',
            code: 'has_bookings',
            bookingsCount: existing._count.bookings,
          },
          { status: 409 }
        );
      }
      await db.meetingType.delete({ where: { id: params.id } });
      return NextResponse.json({ success: true, deleted: true });
    }

    // Soft delete → archive. Also mark inactive so nothing references it
    // from internal workflows that key on isActive.
    await db.meetingType.update({
      where: { id: params.id },
      data: {
        archivedAt: new Date(),
        isActive: false,
      },
    });

    return NextResponse.json({ success: true, archived: true });
  } catch (error) {
    console.error('Error deleting meeting type:', error);
    return NextResponse.json({ error: 'Failed to delete meeting type' }, { status: 500 });
  }
}

// POST /api/meeting-types/[id] body { action: 'unarchive' } - restore an archived type
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    if (body.action !== 'unarchive') {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    const existing = await db.meetingType.findFirst({
      where: { id: params.id, userId: session.user.id },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Meeting type not found' }, { status: 404 });
    }

    await db.meetingType.update({
      where: { id: params.id },
      data: { archivedAt: null, isActive: true },
    });

    return NextResponse.json({ success: true, archived: false });
  } catch (error) {
    console.error('Error restoring meeting type:', error);
    return NextResponse.json({ error: 'Failed to restore meeting type' }, { status: 500 });
  }
}
