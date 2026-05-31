import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { getApiUser } from '@/lib/api-auth';
import { listUserNotifications, countUnreadNotifications } from '@/lib/notifications';

const querySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).optional(),
});

// GET /api/notifications?limit=10
export async function GET(req: NextRequest) {
  const user = await getApiUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const parsed = querySchema.safeParse({
    limit: req.nextUrl.searchParams.get('limit') ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const limit = parsed.data.limit ?? 10;

  const [items, unreadCount] = await Promise.all([
    listUserNotifications({ userId: user.id, limit }),
    countUnreadNotifications({ userId: user.id }),
  ]);

  return NextResponse.json({ items, unreadCount });
}
