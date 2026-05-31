import { NextRequest, NextResponse } from 'next/server';

import { getApiUser } from '@/lib/api-auth';
import { countUnreadNotifications } from '@/lib/notifications';

// GET /api/notifications/unread-count
export async function GET(req: NextRequest) {
  const user = await getApiUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const unreadCount = await countUnreadNotifications({ userId: user.id });
  return NextResponse.json({ unreadCount });
}
