'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, CreditCard, Loader2 } from 'lucide-react';
import { isTeamsBetaEnabled } from '@/lib/beta';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { track } from '@/lib/analytics';

interface SubscriptionInfo {
  plan: string;
  planName: string;
  price: string;
  note: string;
  limits: { meetingTypes: number; teams: number; canCollectPayments?: boolean };
  status: string;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  hasStripeSubscription: boolean;
}

interface ConnectStatus {
  connected: boolean;
  chargesEnabled: boolean;
  payoutsEnabled: boolean;
  detailsSubmitted: boolean;
}

interface BillingClientProps {
  checkoutCanceled: boolean;
  checkoutSuccess: boolean;
  connectComplete: boolean;
  connectRefresh: boolean;
  initialSubscription: SubscriptionInfo;
}

const allPlans = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    note: 'Free forever',
    features: ['Unlimited bookings', '2 meeting types', 'Calendar sync', 'Email confirmations'],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$12',
    note: 'per user / month',
    features: [
      'Unlimited meeting types',
      'Custom branding',
      'Remove GrabbaTime branding',
      'API access',
      'Advanced analytics & reporting',
      'AI scheduling suggestions',
      'Custom domain',
      'Workflows & automations',
      'SMS reminders',
      'Payment collection (Stripe)',
      'CRM integrations',
      'Priority support',
    ],
    highlighted: true,
  },
  {
    id: 'team',
    name: 'Team',
    price: '$39',
    note: 'per team / month',
    features: [
      'Everything in Pro',
      'Team management',
      'Shared availability',
      'Admin controls',
      'Dedicated support',
    ],
  },
];

export function BillingClient({
  checkoutCanceled,
  checkoutSuccess,
  connectComplete,
  connectRefresh,
  initialSubscription,
}: BillingClientProps) {
  const [subscription] = useState(initialSubscription);
  const [upgrading, setUpgrading] = useState<string | null>(null);
  const [managingBilling, setManagingBilling] = useState(false);
  const [connectStatus, setConnectStatus] = useState<ConnectStatus | null>(null);
  const [loadingConnect, setLoadingConnect] = useState(false);
  const [connectingStripe, setConnectingStripe] = useState(false);

  useEffect(() => {
    if (checkoutSuccess) {
      toast.success('Subscription activated! Welcome to your new plan.');
    }
    if (checkoutCanceled) {
      toast.info('Checkout canceled. No changes were made.');
    }
    if (connectComplete) {
      toast.success('Stripe onboarding complete. Checking status…');
    }
    if (connectRefresh) {
      toast.info('Stripe onboarding was interrupted. You can resume below.');
    }
  }, [checkoutCanceled, checkoutSuccess, connectComplete, connectRefresh]);

  useEffect(() => {
    if (!subscription.limits.canCollectPayments) return;

    let cancelled = false;

    const loadConnectStatus = async () => {
      setLoadingConnect(true);
      try {
        const response = await fetch('/api/billing/connect');
        if (!response.ok) {
          throw new Error('Failed to load Stripe status');
        }

        const data = await response.json();
        if (!cancelled) {
          setConnectStatus(data);
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Error fetching Stripe Connect status:', error);
        }
      } finally {
        if (!cancelled) {
          setLoadingConnect(false);
        }
      }
    };

    loadConnectStatus();

    return () => {
      cancelled = true;
    };
  }, [subscription.limits.canCollectPayments]);

  const handleUpgrade = async (plan: string) => {
    track('billing_upgrade_started', {
      fromPlan: currentPlan,
      toPlan: plan,
      surface: 'billing_page',
    });
    setUpgrading(plan);
    try {
      const response = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to start checkout');
      }

      if (data.url) {
        track('billing_checkout_redirected', {
          fromPlan: currentPlan,
          toPlan: plan,
          surface: 'billing_page',
        });
        window.location.href = data.url;
      }
    } catch (error) {
      track('billing_upgrade_failed', {
        fromPlan: currentPlan,
        toPlan: plan,
        surface: 'billing_page',
        message: error instanceof Error ? error.message : 'unknown',
      });
      toast.error(error instanceof Error ? error.message : 'Failed to start checkout');
    } finally {
      setUpgrading(null);
    }
  };

  const handleManageBilling = async () => {
    track('billing_portal_open_started', {
      plan: currentPlan,
      surface: 'billing_page',
    });
    setManagingBilling(true);
    try {
      const response = await fetch('/api/billing/portal', {
        method: 'POST',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to open billing portal');
      }

      if (data.url) {
        track('billing_portal_redirected', {
          plan: currentPlan,
          surface: 'billing_page',
        });
        window.location.href = data.url;
      }
    } catch (error) {
      track('billing_portal_open_failed', {
        plan: currentPlan,
        surface: 'billing_page',
        message: error instanceof Error ? error.message : 'unknown',
      });
      toast.error(error instanceof Error ? error.message : 'Failed to open billing portal');
    } finally {
      setManagingBilling(false);
    }
  };

  const handleConnectStripe = async () => {
    track('stripe_connect_started', {
      plan: currentPlan,
      surface: 'billing_page',
    });
    setConnectingStripe(true);
    try {
      const response = await fetch('/api/billing/connect', {
        method: 'POST',
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to start Stripe onboarding');
      }

      if (data.url) {
        track('stripe_connect_redirected', {
          plan: currentPlan,
          surface: 'billing_page',
        });
        window.location.href = data.url;
      }
    } catch (error) {
      track('stripe_connect_failed', {
        plan: currentPlan,
        surface: 'billing_page',
        message: error instanceof Error ? error.message : 'unknown',
      });
      toast.error(error instanceof Error ? error.message : 'Failed to start Stripe onboarding');
      setConnectingStripe(false);
    }
  };

  const currentPlan = subscription.plan || 'free';
  const showTeamTier = isTeamsBetaEnabled();
  const plans = allPlans.filter(plan => plan.id !== 'team' || showTeamTier);

  return (
    <div className="space-y-5 px-4 pt-6 sm:px-7">
      <div>
        <h1 className="text-base font-medium">Billing</h1>
        <p className="text-muted-foreground text-sm">Manage your subscription and billing</p>
      </div>

      {/* Current Plan — bordered panel with gradient blurs (setup-checklist pattern) */}
      <div className="relative max-w-lg overflow-hidden rounded-xl border border-border/55 bg-white/45 p-5 shadow-lg dark:bg-white/[0.02]">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-r from-violet-500/10 via-fuchsia-500/8 to-sky-500/10 blur-2xl" />
        <div className="pointer-events-none absolute -top-12 right-0 h-32 w-32 rounded-full bg-violet-500/12 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 left-8 h-28 w-28 rounded-full bg-sky-500/10 blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-2.5 py-1 text-[11px] font-medium text-violet-300">
              <CreditCard className="h-3.5 w-3.5" />
              Current Plan
            </div>
            <div className="flex items-center gap-3">
              <span className="text-2xl font-bold">{subscription.planName || 'Free'}</span>
              <Badge variant={currentPlan === 'free' ? 'secondary' : 'default'}>
                {subscription.status === 'active'
                  ? 'Active'
                  : subscription.status === 'past_due'
                    ? 'Past Due'
                    : subscription.status || 'Active'}
              </Badge>
            </div>
            <p className="text-muted-foreground mt-1 text-sm">
              {subscription.price || '$0'} {subscription.note || 'Free forever'}
            </p>
            {subscription.currentPeriodEnd && subscription.plan !== 'free' && (
              <p className="text-muted-foreground mt-1 text-sm">
                {subscription.cancelAtPeriodEnd ? 'Cancels' : 'Renews'} on{' '}
                {format(new Date(subscription.currentPeriodEnd), 'MMMM d, yyyy')}
              </p>
            )}
          </div>
          {subscription.hasStripeSubscription && (
            <Button variant="outline" onClick={handleManageBilling} disabled={managingBilling}>
              {managingBilling ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Opening...
                </>
              ) : (
                'Manage Billing'
              )}
            </Button>
          )}
        </div>
      </div>

      {subscription.limits.canCollectPayments ? (
        /* Stripe Payouts — stat-tile style (green glow when ready) */
        <div className="relative max-w-lg overflow-hidden rounded-xl border-x-0 border-t border-t-slate-800 border-b border-b-slate-900 bg-white/30 p-5 shadow-md dark:bg-white/[0.015]">
          <div
            className="pointer-events-none absolute inset-0 opacity-80"
            style={{
              background: `radial-gradient(70% 72% at 0% 0%, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 42%, transparent 78%), radial-gradient(58% 68% at 100% 0%, ${connectStatus?.chargesEnabled && connectStatus?.payoutsEnabled ? 'rgba(16, 185, 129, 0.22)' : 'rgba(245, 158, 11, 0.18)'} 0%, transparent 76%)`,
            }}
          />
          <div
            className={cn(
              'pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_0%_0%,var(--tw-gradient-stops))]',
              connectStatus?.chargesEnabled && connectStatus?.payoutsEnabled
                ? 'from-emerald-500/14 via-emerald-400/6 to-transparent'
                : 'from-amber-500/12 via-amber-400/5 to-transparent'
            )}
          />
          <div className="relative space-y-3">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-violet-400" />
              <h3 className="text-sm font-semibold">Stripe Payouts</h3>
            </div>
            {loadingConnect ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Checking Stripe setup...
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <Badge
                    variant={
                      connectStatus?.chargesEnabled && connectStatus?.payoutsEnabled
                        ? 'default'
                        : 'secondary'
                    }
                  >
                    {connectStatus?.chargesEnabled && connectStatus?.payoutsEnabled
                      ? 'Ready'
                      : connectStatus?.connected
                        ? 'Action required'
                        : 'Not connected'}
                  </Badge>
                  <p className="text-sm text-muted-foreground">
                    {connectStatus?.chargesEnabled && connectStatus?.payoutsEnabled
                      ? 'Guests can pay for meeting types and payouts will flow to your Stripe account.'
                      : 'Finish Stripe onboarding before sharing paid booking links.'}
                  </p>
                </div>

                <Button onClick={handleConnectStripe} disabled={connectingStripe}>
                  {connectingStripe ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Redirecting...
                    </>
                  ) : connectStatus?.connected ? (
                    'Continue Stripe setup'
                  ) : (
                    'Connect Stripe'
                  )}
                </Button>
              </>
            )}
          </div>
        </div>
      ) : null}

      <div>
        <h2 className="mb-4 text-lg font-semibold">
          {currentPlan === 'free' ? 'Upgrade your plan' : 'All plans'}
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {plans.map((plan) => {
            const isCurrent = currentPlan === plan.id;
            const isDowngrade =
              (currentPlan === 'team' && plan.id !== 'team') ||
              (currentPlan === 'pro' && plan.id === 'free');

            const innerBody = (
              <>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold">{plan.name}</h3>
                    {plan.highlighted && !isCurrent && (
                      <Badge className="bg-violet-600 text-white border-transparent text-[10px]">Most popular</Badge>
                    )}
                  </div>
                  {isCurrent && <Badge variant="secondary">Current</Badge>}
                </div>
                <div className="mt-2">
                  <span className="text-3xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground ml-1 text-sm">{plan.note}</span>
                </div>
                <ul className="mt-4 space-y-2">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm">
                      <Check className="text-primary h-4 w-4 shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <div className="mt-4">
                  {isCurrent ? (
                    <Button variant="outline" className="w-full" disabled>
                      Current plan
                    </Button>
                  ) : isDowngrade ? (
                    subscription.hasStripeSubscription ? (
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={handleManageBilling}
                        disabled={managingBilling}
                      >
                        Manage in Stripe
                      </Button>
                    ) : null
                  ) : (
                    <Button
                      className="w-full"
                      variant={plan.highlighted ? 'default' : 'outline'}
                      onClick={() => handleUpgrade(plan.id)}
                      disabled={!!upgrading}
                    >
                      {upgrading === plan.id ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Redirecting...
                        </>
                      ) : (
                        `Upgrade to ${plan.name}`
                      )}
                    </Button>
                  )}
                </div>
              </>
            );

            // Highlighted plan → conic gradient border wrapper (like dashboard recent bookings)
            if (plan.highlighted && !isCurrent) {
              return (
                <div
                  key={plan.id}
                  className="overflow-hidden rounded-xl p-px shadow-md"
                  style={{
                    background:
                      'conic-gradient(from 0deg, rgba(59,130,246,0.2) 0deg, rgba(139,92,246,0.5) 70deg, rgba(236,72,153,0.2) 130deg, rgba(16,185,129,0.2) 180deg, rgba(6,182,212,0.5) 250deg, rgba(59,130,246,0.2) 320deg, rgba(59,130,246,0.2) 360deg)',
                  }}
                >
                  <div className="relative h-full overflow-hidden rounded-[11px] bg-white p-5 dark:bg-card">
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-r from-blue-500/6 via-violet-500/8 to-pink-500/10 dark:from-blue-500/8 dark:via-violet-500/10 dark:to-pink-500/12" />
                    <div className="relative">{innerBody}</div>
                  </div>
                </div>
              );
            }

            // Other plans → stat-tile style
            return (
              <div
                key={plan.id}
                className="relative overflow-hidden rounded-xl border-x-0 border-t border-t-slate-800 border-b border-b-slate-900 bg-white/30 p-5 shadow-md dark:bg-white/[0.015]"
              >
                <div
                  className="pointer-events-none absolute inset-0 opacity-80"
                  style={{
                    background:
                      'radial-gradient(70% 72% at 0% 0%, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 42%, transparent 78%), radial-gradient(58% 68% at 100% 0%, rgba(139, 92, 246, 0.14) 0%, transparent 76%)',
                  }}
                />
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_0%_0%,var(--tw-gradient-stops))] from-violet-500/10 via-violet-400/4 to-transparent" />
                <div className="relative">{innerBody}</div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
