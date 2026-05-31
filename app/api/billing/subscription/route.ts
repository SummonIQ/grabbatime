import { NextRequest, NextResponse } from 'next/server';
import { getApiUser } from '@/lib/api-auth';
import { getUserPlan, PLAN_DETAILS } from '@/lib/stripe';

export async function GET(req: NextRequest) {
  try {
    const user = await getApiUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { plan, limits, subscription } = await getUserPlan(user.id);
    const details = PLAN_DETAILS[plan];

    return NextResponse.json({
      plan,
      planName: details.name,
      price: details.price,
      note: details.note,
      limits,
      status: subscription?.status || 'active',
      currentPeriodEnd: subscription?.currentPeriodEnd || null,
      cancelAtPeriodEnd: subscription?.cancelAtPeriodEnd || false,
      hasStripeSubscription: !!subscription?.stripeSubscriptionId,
    });
  } catch (error) {
    console.error('Error fetching subscription:', error);
    return NextResponse.json({ error: 'Failed to fetch subscription' }, { status: 500 });
  }
}
