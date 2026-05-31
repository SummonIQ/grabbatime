import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { z } from 'zod';

const exceptionSchema = z
  .object({
    startTime: z.string().datetime(),
    endTime: z.string().datetime(),
    reason: z.string().optional(),
  })
  .refine((data) => new Date(data.endTime) > new Date(data.startTime), {
    message: 'End time must be after start time',
  });

// GET /api/availability/exceptions - Get all exceptions for the user
export async function GET(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const exceptions = await db.availabilityException.findMany({
      where: { userId: session.user.id },
      orderBy: { startTime: 'asc' },
    });

    return NextResponse.json(exceptions);
  } catch (error) {
    console.error('Error fetching exceptions:', error);
    return NextResponse.json({ error: 'Failed to fetch exceptions' }, { status: 500 });
  }
}

// POST /api/availability/exceptions - Create a new exception
export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const parseResult = exceptionSchema.safeParse(body);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parseResult.error.flatten() },
        { status: 400 }
      );
    }

    const { startTime, endTime, reason } = parseResult.data;

    const exception = await db.availabilityException.create({
      data: {
        userId: session.user.id,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        reason,
      },
    });

    return NextResponse.json(exception, { status: 201 });
  } catch (error) {
    console.error('Error creating exception:', error);
    return NextResponse.json({ error: 'Failed to create exception' }, { status: 500 });
  }
}
