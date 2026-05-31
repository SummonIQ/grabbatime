import { getUserPlan, PLAN_DETAILS } from '@/lib/stripe';
import { requireCurrentUser } from '@/lib/session';
import { BillingClient } from './billing-client';

export default async function BillingPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireCurrentUser();

  const { plan, limits, subscription } = await getUserPlan(user.id);
  const details = PLAN_DETAILS[plan];
  const query = searchParams ? await searchParams : {};
  const success = query.success === 'true';
  const canceled = query.canceled === 'true';
  const connectComplete = query.connect === 'complete';
  const connectRefresh = query.connect === 'refresh';

  return (
    <BillingClient
      checkoutCanceled={canceled}
      checkoutSuccess={success}
      connectComplete={connectComplete}
      connectRefresh={connectRefresh}
      initialSubscription={{
        plan,
        planName: details.name,
        price: details.price,
        note: details.note,
        limits,
        status: subscription?.status || 'active',
        currentPeriodEnd: subscription?.currentPeriodEnd?.toISOString() || null,
        cancelAtPeriodEnd: subscription?.cancelAtPeriodEnd || false,
        hasStripeSubscription: !!subscription?.stripeSubscriptionId,
      }}
    />
  );
}
