import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { z } from 'zod';

type UserDelegate = {
  findUnique: (args: unknown) => Promise<unknown>;
  update: (args: unknown) => Promise<unknown>;
};

const user = (db as unknown as { user: UserDelegate }).user;

const notificationPrefsSchema = z.object({
  notifyBookings: z.boolean().optional(),
  notifyReminders: z.boolean().optional(),
  notifyCancellations: z.boolean().optional(),
  notifyIntegrationErrors: z.boolean().optional(),
});

// GET /api/user/notifications - Get notification preferences
export async function GET(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const prefs = (await user.findUnique({
      where: { id: session.user.id },
      select: {
        notifyBookings: true,
        notifyReminders: true,
        notifyCancellations: true,
        notifyIntegrationErrors: true,
      },
    })) as {
      notifyBookings: boolean;
      notifyReminders: boolean;
      notifyCancellations: boolean;
      notifyIntegrationErrors?: boolean;
    } | null;

    if (!prefs) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      notifyBookings: prefs.notifyBookings,
      notifyReminders: prefs.notifyReminders,
      notifyCancellations: prefs.notifyCancellations,
      notifyIntegrationErrors: prefs.notifyIntegrationErrors ?? true,
    });
  } catch (error) {
    console.error('Error fetching notification preferences:', error);
    return NextResponse.json({ error: 'Failed to fetch preferences' }, { status: 500 });
  }
}

// PATCH /api/user/notifications - Update notification preferences
export async function PATCH(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const parseResult = notificationPrefsSchema.safeParse(body);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', fieldErrors: parseResult.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { notifyBookings, notifyReminders, notifyCancellations, notifyIntegrationErrors } =
      parseResult.data;

    const updated = (await user.update({
      where: { id: session.user.id },
      data: {
        ...(notifyBookings !== undefined && { notifyBookings }),
        ...(notifyReminders !== undefined && { notifyReminders }),
        ...(notifyCancellations !== undefined && { notifyCancellations }),
        ...(notifyIntegrationErrors !== undefined && { notifyIntegrationErrors }),
      },
      select: {
        notifyBookings: true,
        notifyReminders: true,
        notifyCancellations: true,
        notifyIntegrationErrors: true,
      },
    })) as {
      notifyBookings: boolean;
      notifyReminders: boolean;
      notifyCancellations: boolean;
      notifyIntegrationErrors?: boolean;
    };

    return NextResponse.json({
      notifyBookings: updated.notifyBookings,
      notifyReminders: updated.notifyReminders,
      notifyCancellations: updated.notifyCancellations,
      notifyIntegrationErrors: updated.notifyIntegrationErrors ?? true,
    });
  } catch (error) {
    console.error('Error updating notification preferences:', error);
    return NextResponse.json({ error: 'Failed to update preferences' }, { status: 500 });
  }
}
