import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { recordBookingFunnelEvent } from '@/lib/booking-funnel';

const bookingFunnelSchema = z.object({
  meetingTypeId: z.string().min(1),
  eventType: z.enum(['page_view', 'slot_selected']),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = bookingFunnelSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    const meetingType = await db.meetingType.findUnique({
      where: { id: parsed.data.meetingTypeId },
      select: { id: true, userId: true, isActive: true, archivedAt: true },
    });

    if (!meetingType || !meetingType.isActive || meetingType.archivedAt) {
      return NextResponse.json({ error: 'Meeting type not found' }, { status: 404 });
    }

    await recordBookingFunnelEvent({
      userId: meetingType.userId,
      meetingTypeId: meetingType.id,
      eventType: parsed.data.eventType,
      metadata: parsed.data.metadata,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Error recording booking funnel event:', error);
    return NextResponse.json({ error: 'Failed to record event' }, { status: 500 });
  }
}
