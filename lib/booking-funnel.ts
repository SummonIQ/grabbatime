import { db } from '@/lib/db';
import { Prisma } from '@/generated/prisma/client';

type BookingFunnelEventType = 'page_view' | 'slot_selected' | 'booking_completed';

export async function recordBookingFunnelEvent(params: {
  userId: string;
  meetingTypeId: string;
  eventType: BookingFunnelEventType;
  bookingId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  try {
    await db.bookingFunnelEvent.create({
      data: {
        userId: params.userId,
        meetingTypeId: params.meetingTypeId,
        bookingId: params.bookingId ?? null,
        eventType: params.eventType,
        metadata: params.metadata as Prisma.InputJsonValue | undefined,
      },
    });
  } catch (error) {
    console.error('Failed to record booking funnel event', error);
  }
}
