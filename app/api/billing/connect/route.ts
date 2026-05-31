import { NextRequest, NextResponse } from 'next/server';
import { getApiUser } from '@/lib/api-auth';
import { getUserPlan } from '@/lib/stripe';
import { db } from '@/lib/db';
import { createConnectAccountLink, getConnectAccountStatus } from '@/lib/stripe-connect';

export async function GET(req: NextRequest) {
  try {
    const user = await getApiUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { limits } = await getUserPlan(user.id);
    if (!limits.canCollectPayments) {
      return NextResponse.json({ error: 'Upgrade to Pro to collect payments' }, { status: 403 });
    }

    const dbUser = await db.user.findUniqueOrThrow({
      where: { id: user.id },
      select: { stripeConnectAccountId: true },
    });

    if (!dbUser.stripeConnectAccountId) {
      return NextResponse.json({
        connected: false,
        chargesEnabled: false,
        payoutsEnabled: false,
        detailsSubmitted: false,
      });
    }

    const status = await getConnectAccountStatus(dbUser.stripeConnectAccountId);

    return NextResponse.json({
      connected: true,
      ...status,
    });
  } catch (error) {
    console.error('Error checking connect status:', error);
    return NextResponse.json({ error: 'Failed to check connect status' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getApiUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { limits } = await getUserPlan(user.id);
    if (!limits.canCollectPayments) {
      return NextResponse.json({ error: 'Upgrade to Pro to collect payments' }, { status: 403 });
    }

    const url = await createConnectAccountLink(user.id, user.email, req.nextUrl.origin);

    return NextResponse.json({ url });
  } catch (error) {
    console.error('Error creating connect onboarding:', error);
    return NextResponse.json({ error: 'Failed to create onboarding link' }, { status: 500 });
  }
}
