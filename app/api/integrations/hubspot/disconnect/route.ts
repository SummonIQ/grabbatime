import { NextRequest, NextResponse } from 'next/server';
import { getApiUser } from '@/lib/api-auth';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const user = await getApiUser(req);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await db.crmIntegration.deleteMany({
      where: {
        userId: user.id,
        provider: 'hubspot',
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('HubSpot disconnect error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
