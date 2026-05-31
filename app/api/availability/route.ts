import { NextRequest, NextResponse } from 'next/server';
import { getApiUser } from '@/lib/api-auth';
import { db } from '@/lib/db';
import { z } from 'zod';

const timeRegex = /^(?:([01]\d|2[0-3]):([0-5]\d)|24:00)$/;

const slotSchema = z
  .object({
    title: z.string().max(80, 'Title must be 80 characters or less').optional().nullable(),
    color: z.string().max(32).optional().nullable(),
    startTime: z.string().regex(timeRegex, 'Invalid time format'),
    endTime: z.string().regex(timeRegex, 'Invalid time format'),
  })
  .refine((data) => data.startTime !== '24:00', {
    message: 'Start time cannot be 24:00',
    path: ['startTime'],
  })
  .refine(
    (data) => {
      const [startH, startM] = data.startTime.split(':').map(Number);
      const [endH, endM] = data.endTime.split(':').map(Number);
      const startMinutes = startH * 60 + startM;
      const endMinutes = endH * 60 + endM;
      return endMinutes > startMinutes;
    },
    { message: 'End time must be after start time' }
  )
  .refine(
    (data) => {
      const [startH, startM] = data.startTime.split(':').map(Number);
      const [endH, endM] = data.endTime.split(':').map(Number);
      const startMinutes = startH * 60 + startM;
      const endMinutes = endH * 60 + endM;
      return endMinutes - startMinutes >= 15;
    },
    { message: 'Slot must be at least 15 minutes' }
  );

const dayRuleSchema = z.object({
  enabled: z.boolean(),
  slots: z.array(slotSchema),
});

const availabilitySchema = z.object({
  timezone: z.string().min(1, 'Timezone is required'),
  rules: z.record(z.string(), dayRuleSchema),
});

// GET /api/availability - Get user's availability
export async function GET(req: NextRequest) {
  try {
    const user = await getApiUser(req);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const availability = await db.availability.findFirst({
      where: {
        userId: user.id,
        isDefault: true,
      },
      include: {
        rules: {
          orderBy: {
            dayOfWeek: 'asc',
          },
        },
      },
    });

    return NextResponse.json(availability);
  } catch (error) {
    console.error('Error fetching availability:', error);
    return NextResponse.json({ error: 'Failed to fetch availability' }, { status: 500 });
  }
}

// POST /api/availability - Create or update availability
export async function POST(req: NextRequest) {
  try {
    const user = await getApiUser(req);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();

    // Validate input
    const parseResult = availabilitySchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parseResult.error.flatten() },
        { status: 400 }
      );
    }

    const { timezone, rules } = parseResult.data;

    // Check for overlapping slots within each day
    for (const [dayIndex, dayData] of Object.entries(rules)) {
      if (dayData.enabled && dayData.slots.length > 1) {
        const sortedSlots = [...dayData.slots].sort((a, b) => {
          const [aH, aM] = a.startTime.split(':').map(Number);
          const [bH, bM] = b.startTime.split(':').map(Number);
          return aH * 60 + aM - (bH * 60 + bM);
        });

        for (let i = 0; i < sortedSlots.length - 1; i++) {
          const [endH, endM] = sortedSlots[i].endTime.split(':').map(Number);
          const [nextStartH, nextStartM] = sortedSlots[i + 1].startTime.split(':').map(Number);
          const endMinutes = endH * 60 + endM;
          const nextStartMinutes = nextStartH * 60 + nextStartM;

          if (endMinutes > nextStartMinutes) {
            return NextResponse.json(
              { error: `Overlapping time slots on day ${dayIndex}` },
              { status: 400 }
            );
          }
        }
      }
    }

    // Find existing default availability or create new
    let availability = await db.availability.findFirst({
      where: {
        userId: user.id,
        isDefault: true,
      },
    });

    if (availability) {
      // Delete existing rules
      await db.availabilityRule.deleteMany({
        where: {
          availabilityId: availability.id,
        },
      });

      // Update availability
      availability = await db.availability.update({
        where: {
          id: availability.id,
        },
        data: {
          timezone,
        },
      });
    } else {
      // Create new availability
      availability = await db.availability.create({
        data: {
          userId: user.id,
          timezone,
          isDefault: true,
        },
      });
    }

    // Create new rules
    const availabilityRules = [];
    for (const [dayOfWeek, dayData] of Object.entries(rules)) {
      const data = dayData as {
        enabled: boolean;
        slots: {
          title?: string | null;
          color?: string | null;
          startTime: string;
          endTime: string;
        }[];
      };
      if (data.enabled && data.slots && data.slots.length > 0) {
        for (const slot of data.slots) {
          availabilityRules.push({
            availabilityId: availability.id,
            dayOfWeek: parseInt(dayOfWeek),
            title: slot.title ?? null,
            color: slot.color ?? null,
            startTime: slot.startTime,
            endTime: slot.endTime,
          });
        }
      }
    }

    if (availabilityRules.length > 0) {
      await db.availabilityRule.createMany({
        data: availabilityRules,
      });
    }

    // Fetch and return the updated availability with rules
    const updatedAvailability = await db.availability.findFirst({
      where: {
        id: availability.id,
      },
      include: {
        rules: {
          orderBy: {
            dayOfWeek: 'asc',
          },
        },
      },
    });

    return NextResponse.json(updatedAvailability);
  } catch (error) {
    console.error('Error saving availability:', error);
    return NextResponse.json({ error: 'Failed to save availability' }, { status: 500 });
  }
}
