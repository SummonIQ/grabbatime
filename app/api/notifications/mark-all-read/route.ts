import { NextRequest, NextResponse } from 'next/server';

import { getApiUser } from '@/lib/api-auth';
import { markAllNotificationsRead } from '@/lib/notifications';

// POST /api/notifications/mark-all-read
export async function POST(req: NextRequest) {
  const user = await getApiUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const updatedCount = await markAllNotificationsRead({ userId: user.id });
  return NextResponse.json({ success: true, updatedCount });
}
