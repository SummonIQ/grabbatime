import { NextRequest, NextResponse } from 'next/server';
import { getApiUser } from '@/lib/api-auth';
import { db } from '@/lib/db';
import {
  addMinutesToDate,
  applyBuffersToSlot,
  doSlotsOverlap,
  parseTimeToMinutes,
} from '@/lib/booking-utils';
import { getUtcDayRange, getUtcWeekRange } from '@/lib/booking-limits';
import { buildRateLimitKey, getClientIp, rateLimit, rateLimitHeaders } from '@/lib/rate-limit';
import { fetchAppleCalendarEvents } from '@/lib/apple-caldav';
import { fetchIcsEvents } from '@/lib/ics-import';
import { fetchMicrosoftCalendarEvents } from '@/lib/microsoft-calendar';
import { getBaseUrl } from '@/lib/booking-action-tokens';
import { runBookingConfirmationWorkflow } from '@/lib/booking-confirmation';
import { buildBlockingBookingStatusWhere, getPendingPaymentHoldExpiresAt } from '@/lib/booking-holds';
import { buildBookingUrl } from '@/lib/booking-links';
import { getStripe, getUserPlan } from '@/lib/stripe';
import { getConnectAccountStatus } from '@/lib/stripe-connect';

const OUTSIDE_AVAILABILITY_ERROR = 'Requested time is outside availability';

// GET /api/bookings - Get all bookings for the authenticated user
export async function GET(req: NextRequest) {
  try {
    const user = await getApiUser(req);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(req.url);
    const take = Math.min(parseInt(url.searchParams.get('limit') || '50', 10), 100);
    const cursor = url.searchParams.get('cursor') || undefined;
    const status = url.searchParams.get('status') || undefined;

    const bookings = await db.booking.findMany({
      where: {
        userId: user.id,
        ...(status && { status }),
      },
      include: {
        meetingType: true,
      },
      orderBy: {
        startTime: 'desc',
      },
      take: take + 1,
      ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    });

    const hasMore = bookings.length > take;
    if (hasMore) bookings.pop();

    const nextCursor = hasMore ? bookings[bookings.length - 1]?.id : undefined;

    return NextResponse.json({ bookings, nextCursor });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 });
  }
}

// POST /api/bookings - Create a new booking (public endpoint for guests)
export async function POST(req: NextRequest) {
  try {
    const bookingCreateLimit = await rateLimit({
      key: buildRateLimitKey(['api', 'bookings', 'create', getClientIp(req)]),
      limit: 20,
      windowMs: 60_000,
    });

    if (!bookingCreateLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests' },
        { status: 429, headers: rateLimitHeaders(bookingCreateLimit) }
      );
    }

    const body = await req.json();
    const {
      meetingTypeId,
      startTime,
      endTime,
      guestName,
      guestEmail,
      guestPhone,
      guestNotes,
      timezone,
    } = body;

    // Validate required fields
    if (!meetingTypeId || !startTime || !endTime || !guestName || !guestEmail || !timezone) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Get meeting type to verify it exists and get userId
    const meetingType = await db.meetingType.findUnique({
      where: {
        id: meetingTypeId,
      },
    });

    if (!meetingType) {
      return NextResponse.json({ error: 'Meeting type not found' }, { status: 404 });
    }

    if (!meetingType.isActive) {
      return NextResponse.json(
        { error: 'This meeting type is not available for booking' },
        { status: 400 }
      );
    }

    // Ensure the host has set up their booking URL
    const meetingHost = await db.user.findUnique({
      where: { id: meetingType.userId },
      select: {
        username: true,
        stripeConnectAccountId: true,
      },
    });
    if (!meetingHost?.username) {
      return NextResponse.json(
        { error: 'This meeting type is not yet available for booking' },
        { status: 400 }
      );
    }

    // Check for conflicting bookings
    const startDate = new Date(startTime);
    const endDate = new Date(endTime);

    const now = new Date();

    if (meetingType.minNoticeMinutes && meetingType.minNoticeMinutes > 0) {
      const cutoff = new Date(now.getTime() + meetingType.minNoticeMinutes * 60 * 1000);
      if (startDate < cutoff) {
        return NextResponse.json(
          { error: 'This time slot is no longer available' },
          { status: 409 }
        );
      }
    }

    if (
      meetingType.maxBookingWindowDays !== null &&
      meetingType.maxBookingWindowDays !== undefined
    ) {
      const maxWindowEnd = new Date(
        now.getTime() + meetingType.maxBookingWindowDays * 24 * 60 * 60 * 1000
      );
      if (startDate > maxWindowEnd) {
        return NextResponse.json(
          { error: 'This time slot is no longer available' },
          { status: 409 }
        );
      }
    }

    if (meetingType.maxBookingsPerDay || meetingType.maxBookingsPerWeek) {
      const [{ start: dayStart, end: dayEnd }, { start: weekStart, end: weekEnd }] = [
        getUtcDayRange(startDate),
        getUtcWeekRange(startDate),
      ];

      const [dayCount, weekCount] = await Promise.all([
        meetingType.maxBookingsPerDay
          ? db.booking.count({
              where: {
                meetingTypeId: meetingType.id,
                ...buildBlockingBookingStatusWhere(now),
                startTime: { gte: dayStart, lte: dayEnd },
              },
            })
          : Promise.resolve(0),
        meetingType.maxBookingsPerWeek
          ? db.booking.count({
              where: {
                meetingTypeId: meetingType.id,
                ...buildBlockingBookingStatusWhere(now),
                startTime: { gte: weekStart, lte: weekEnd },
              },
            })
          : Promise.resolve(0),
      ]);

      if (meetingType.maxBookingsPerDay && dayCount >= meetingType.maxBookingsPerDay) {
        return NextResponse.json(
          { error: 'This time slot is no longer available' },
          { status: 409 }
        );
      }

      if (meetingType.maxBookingsPerWeek && weekCount >= meetingType.maxBookingsPerWeek) {
        return NextResponse.json(
          { error: 'This time slot is no longer available' },
          { status: 409 }
        );
      }
    }

    const newBlockedSlot = applyBuffersToSlot(
      { startTime: startDate, endTime: endDate },
      meetingType.bufferBefore ?? 0,
      meetingType.bufferAfter ?? 0
    );

    // Validate against availability rules + exceptions
    const [defaultAvailability, fallbackAvailability] = await Promise.all([
      db.availability.findFirst({
        where: { userId: meetingType.userId, isDefault: true },
        include: { rules: true },
      }),
      db.availability.findFirst({
        where: { userId: meetingType.userId },
        include: { rules: true },
      }),
    ]);

    const availability = defaultAvailability || fallbackAvailability;
    if (!availability) {
      return NextResponse.json({ error: OUTSIDE_AVAILABILITY_ERROR }, { status: 400 });
    }

    const startOfDay = new Date(startDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(startDate);
    endOfDay.setHours(23, 59, 59, 999);

    if (newBlockedSlot.startTime < startOfDay || newBlockedSlot.endTime > endOfDay) {
      return NextResponse.json({ error: OUTSIDE_AVAILABILITY_ERROR }, { status: 400 });
    }

    const dayOfWeek = startDate.getDay();
    const dayRules = availability.rules.filter((rule) => rule.dayOfWeek === dayOfWeek);
    if (dayRules.length === 0) {
      return NextResponse.json({ error: OUTSIDE_AVAILABILITY_ERROR }, { status: 400 });
    }

    const blockedStartMinutes =
      newBlockedSlot.startTime.getHours() * 60 + newBlockedSlot.startTime.getMinutes();
    const blockedEndMinutes =
      newBlockedSlot.endTime.getHours() * 60 + newBlockedSlot.endTime.getMinutes();

    const fitsAvailability = dayRules.some((rule) => {
      const ruleStart = parseTimeToMinutes(rule.startTime);
      const ruleEnd = parseTimeToMinutes(rule.endTime);
      return blockedStartMinutes >= ruleStart && blockedEndMinutes <= ruleEnd;
    });

    if (!fitsAvailability) {
      return NextResponse.json({ error: OUTSIDE_AVAILABILITY_ERROR }, { status: 400 });
    }

    const exceptions = await db.availabilityException.findMany({
      where: {
        userId: meetingType.userId,
        OR: [
          { startTime: { gte: startOfDay, lte: endOfDay } },
          { endTime: { gte: startOfDay, lte: endOfDay } },
          { AND: [{ startTime: { lte: startOfDay } }, { endTime: { gte: endOfDay } }] },
        ],
      },
      select: {
        startTime: true,
        endTime: true,
      },
    });

    const hasExceptionConflict = exceptions.some((exception) => {
      return doSlotsOverlap(newBlockedSlot, {
        startTime: exception.startTime,
        endTime: exception.endTime,
      });
    });

    if (hasExceptionConflict) {
      return NextResponse.json({ error: 'This time slot is no longer available' }, { status: 409 });
    }

    const appleConnection = await db.calendarConnection.findFirst({
      where: {
        userId: meetingType.userId,
        provider: 'apple',
      },
      select: {
        providerAccountId: true,
        accessToken: true,
      },
    });

    if (appleConnection) {
      try {
        const events = await fetchAppleCalendarEvents({
          icloudEmail: appleConnection.providerAccountId,
          appPassword: appleConnection.accessToken,
          start: startOfDay,
          end: endOfDay,
        });

        const hasAppleConflict = events.some((e) =>
          doSlotsOverlap(newBlockedSlot, {
            startTime: new Date(e.startTime),
            endTime: new Date(e.endTime),
          })
        );

        if (hasAppleConflict) {
          return NextResponse.json(
            { error: 'This time slot is no longer available' },
            { status: 409 }
          );
        }
      } catch (error) {
        console.error('Error fetching Apple Calendar events for booking conflict check:', error);
        return NextResponse.json(
          { error: 'Unable to validate calendar conflicts. Please try again.' },
          { status: 503 }
        );
      }
    }

    const microsoftConnections = await db.calendarConnection.findMany({
      where: {
        userId: meetingType.userId,
        provider: 'microsoft',
      },
      select: {
        id: true,
        userId: true,
        calendarId: true,
        calendarName: true,
        accessToken: true,
        refreshToken: true,
        expiresAt: true,
      },
    });

    if (microsoftConnections.length > 0) {
      try {
        const results = await Promise.allSettled(
          microsoftConnections.map((connection) =>
            fetchMicrosoftCalendarEvents({
              connection,
              start: startOfDay,
              end: endOfDay,
            })
          )
        );

        const hasMicrosoftConflict = results.some((result) => {
          if (result.status !== 'fulfilled') return false;
          return result.value.some((event) =>
            doSlotsOverlap(newBlockedSlot, {
              startTime: new Date(event.startTime),
              endTime: new Date(event.endTime),
            })
          );
        });

        if (hasMicrosoftConflict) {
          return NextResponse.json(
            { error: 'This time slot is no longer available' },
            { status: 409 }
          );
        }
      } catch (error) {
        console.error(
          'Error fetching Microsoft Calendar events for booking conflict check:',
          error
        );
        return NextResponse.json(
          { error: 'Unable to validate calendar conflicts. Please try again.' },
          { status: 503 }
        );
      }
    }

    const icsConnections = await db.calendarConnection.findMany({
      where: {
        userId: meetingType.userId,
        provider: 'ics',
      },
      select: {
        accessToken: true,
      },
    });

    if (icsConnections.length > 0) {
      try {
        const results = await Promise.allSettled(
          icsConnections.map((c) =>
            fetchIcsEvents({
              source: c.accessToken,
              start: startOfDay,
              end: endOfDay,
            })
          )
        );

        const hasIcsConflict = results.some((r) => {
          if (r.status !== 'fulfilled') return false;
          return r.value.some((e) =>
            doSlotsOverlap(newBlockedSlot, {
              startTime: new Date(e.startTime),
              endTime: new Date(e.endTime),
            })
          );
        });

        if (hasIcsConflict) {
          return NextResponse.json(
            { error: 'This time slot is no longer available' },
            { status: 409 }
          );
        }
      } catch (error) {
        console.error('Error fetching ICS events for booking conflict check:', error);
        return NextResponse.json(
          { error: 'Unable to validate calendar conflicts. Please try again.' },
          { status: 503 }
        );
      }
    }

    const { _max: maxBuffers } = await db.meetingType.aggregate({
      where: { userId: meetingType.userId },
      _max: { bufferBefore: true, bufferAfter: true },
    });

    const maxBufferBefore = maxBuffers.bufferBefore ?? 0;
    const maxBufferAfter = maxBuffers.bufferAfter ?? 0;

    const candidates = await db.booking.findMany({
      where: {
        userId: meetingType.userId,
        ...buildBlockingBookingStatusWhere(now),
        startTime: { lt: addMinutesToDate(newBlockedSlot.endTime, maxBufferBefore) },
        endTime: { gt: addMinutesToDate(newBlockedSlot.startTime, -maxBufferAfter) },
      },
      select: {
        startTime: true,
        endTime: true,
        meetingType: {
          select: {
            bufferBefore: true,
            bufferAfter: true,
          },
        },
      },
    });

    const hasConflict = candidates.some((booking) => {
      const existingBlockedSlot = applyBuffersToSlot(
        { startTime: booking.startTime, endTime: booking.endTime },
        booking.meetingType.bufferBefore ?? 0,
        booking.meetingType.bufferAfter ?? 0
      );
      return doSlotsOverlap(newBlockedSlot, existingBlockedSlot);
    });

    if (hasConflict) {
      return NextResponse.json({ error: 'This time slot is no longer available' }, { status: 409 });
    }

    const baseBookingData = {
      meetingTypeId,
      userId: meetingType.userId,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      guestName,
      guestEmail,
      guestPhone: guestPhone || null,
      guestNotes: guestNotes || null,
      timezone,
    };

    if (meetingType.requirePayment) {
      if (!meetingType.paymentAmount || meetingType.paymentAmount <= 0) {
        return NextResponse.json({ error: 'This meeting type is not configured for payments' }, { status: 400 });
      }

      const { limits } = await getUserPlan(meetingType.userId);
      if (!limits.canCollectPayments) {
        return NextResponse.json({ error: 'This host cannot collect payments yet' }, { status: 400 });
      }

      if (!meetingHost.stripeConnectAccountId) {
        return NextResponse.json(
          { error: 'This host has not finished setting up payment collection yet' },
          { status: 400 }
        );
      }

      const connectStatus = await getConnectAccountStatus(meetingHost.stripeConnectAccountId);
      if (!connectStatus.chargesEnabled) {
        return NextResponse.json(
          { error: 'This host has not finished setting up payment collection yet' },
          { status: 400 }
        );
      }

      const pendingBooking = await db.booking.create({
        data: {
          ...baseBookingData,
          status: 'pending',
          paymentStatus: 'pending',
        },
      });

      try {
        const stripe = getStripe();
        const applicationFeeAmount = Math.round(meetingType.paymentAmount * 0.1);
        const expiresAt = Math.floor(getPendingPaymentHoldExpiresAt(now).getTime() / 1000);
        const cancelUrl = `${buildBookingUrl(getBaseUrl(), meetingType.slug, meetingHost.username)}?payment=cancelled`;
        const session = await stripe.checkout.sessions.create({
          mode: 'payment',
          success_url: `${getBaseUrl()}/booking-confirmed?id=${encodeURIComponent(pendingBooking.id)}&session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: cancelUrl,
          customer_email: guestEmail,
          expires_at: expiresAt,
          line_items: [
            {
              quantity: 1,
              price_data: {
                currency: meetingType.paymentCurrency,
                unit_amount: meetingType.paymentAmount,
                product_data: {
                  name: meetingType.name,
                  description: meetingType.description || undefined,
                },
              },
            },
          ],
          metadata: {
            bookingId: pendingBooking.id,
            meetingTypeId: meetingType.id,
            hostUserId: meetingType.userId,
            guestEmail,
          },
          payment_intent_data: {
            application_fee_amount: applicationFeeAmount,
            on_behalf_of: meetingHost.stripeConnectAccountId,
            transfer_data: {
              destination: meetingHost.stripeConnectAccountId,
            },
            metadata: {
              bookingId: pendingBooking.id,
              meetingTypeId: meetingType.id,
              hostUserId: meetingType.userId,
              guestEmail,
            },
          },
        });

        if (!session.url) {
          throw new Error('Stripe Checkout session did not return a URL');
        }

        return NextResponse.json(
          {
            id: pendingBooking.id,
            requiresPayment: true,
            checkoutUrl: session.url,
          },
          { status: 201 }
        );
      } catch (error) {
        await db.booking.update({
          where: { id: pendingBooking.id },
          data: {
            status: 'cancelled',
            paymentStatus: 'failed',
          },
        });
        throw error;
      }
    }

    const booking = await db.booking.create({
      data: {
        ...baseBookingData,
        status: 'confirmed',
      },
    });

    const confirmedBooking = await runBookingConfirmationWorkflow(booking.id);
    return NextResponse.json(confirmedBooking, { status: 201 });
  } catch (error) {
    console.error('Error creating booking:', error);
    return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 });
  }
}
