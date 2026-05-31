import 'server-only';
import Stripe from 'stripe';
import { db } from './db';

let _stripe: Stripe | null = null;
export function getStripe(): Stripe {
  if (!_stripe) {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error('STRIPE_SECRET_KEY is not set');
    }
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { typescript: true });
  }
  return _stripe;
}

/** @deprecated Use getStripe() instead — kept for compatibility */
export const stripe = new Proxy({} as Stripe, {
  get(_, prop) {
    return (getStripe() as unknown as Record<string | symbol, unknown>)[prop];
  },
});

export type PlanId = 'free' | 'pro' | 'team';

export const PLAN_LIMITS: Record<
  PlanId,
  {
    meetingTypes: number;
    teams: number;
    canCustomizePage: boolean;
    canViewAnalytics: boolean;
    canCollectPayments: boolean;
    canUseSmsReminders: boolean;
    canUseCustomDomain: boolean;
    canUseWorkflows: boolean;
    canUseAiSuggestions: boolean;
    canUseCrmIntegrations: boolean;
  }
> = {
  free: {
    meetingTypes: 2,
    teams: 0,
    canCustomizePage: false,
    canViewAnalytics: false,
    canCollectPayments: false,
    canUseSmsReminders: false,
    canUseCustomDomain: false,
    canUseWorkflows: false,
    canUseAiSuggestions: false,
    canUseCrmIntegrations: false,
  },
  pro: {
    meetingTypes: Infinity,
    teams: 0,
    canCustomizePage: true,
    canViewAnalytics: true,
    canCollectPayments: true,
    canUseSmsReminders: true,
    canUseCustomDomain: true,
    canUseWorkflows: true,
    canUseAiSuggestions: true,
    canUseCrmIntegrations: true,
  },
  team: {
    meetingTypes: Infinity,
    teams: Infinity,
    canCustomizePage: true,
    canViewAnalytics: true,
    canCollectPayments: true,
    canUseSmsReminders: true,
    canUseCustomDomain: true,
    canUseWorkflows: true,
    canUseAiSuggestions: true,
    canUseCrmIntegrations: true,
  },
};

export const PLAN_DETAILS: Record<PlanId, { name: string; price: string; note: string }> = {
  free: { name: 'Free', price: '$0', note: 'Free forever' },
  pro: { name: 'Pro', price: '$12', note: 'per user / month' },
  team: { name: 'Team', price: '$39', note: 'per team / month' },
};

export function getPriceIdForPlan(plan: PlanId): string | null {
  if (plan === 'pro') return process.env.STRIPE_PRO_PRICE_ID || null;
  if (plan === 'team') return process.env.STRIPE_TEAM_PRICE_ID || null;
  return null;
}

export function getPlanForPriceId(priceId: string): PlanId {
  if (priceId === process.env.STRIPE_PRO_PRICE_ID) return 'pro';
  if (priceId === process.env.STRIPE_TEAM_PRICE_ID) return 'team';
  return 'free';
}

export async function getUserPlan(userId: string): Promise<{
  plan: PlanId;
  limits: (typeof PLAN_LIMITS)[PlanId];
  subscription: Awaited<ReturnType<typeof db.subscription.findUnique>> | null;
}> {
  const subscription = await db.subscription.findUnique({
    where: { userId },
  });

  if (!subscription || subscription.status === 'canceled') {
    return { plan: 'free', limits: PLAN_LIMITS.free, subscription };
  }

  const plan = (subscription.plan as PlanId) || 'free';
  return {
    plan,
    limits: PLAN_LIMITS[plan] || PLAN_LIMITS.free,
    subscription,
  };
}

export async function getOrCreateStripeCustomer(
  userId: string,
  email: string,
  name?: string | null
): Promise<string> {
  const existing = await db.subscription.findUnique({
    where: { userId },
    select: { stripeCustomerId: true },
  });

  if (existing?.stripeCustomerId) {
    return existing.stripeCustomerId;
  }

  const customer = await stripe.customers.create({
    email,
    name: name || undefined,
    metadata: { userId },
  });

  await db.subscription.create({
    data: {
      userId,
      stripeCustomerId: customer.id,
      plan: 'free',
      status: 'active',
    },
  });

  return customer.id;
}
