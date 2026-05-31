'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, CreditCard, Loader2, Users } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { isTeamsBetaEnabled } from '@/lib/beta';
import { track } from '@/lib/analytics';

interface SubscriptionInfo {
  plan: string;
  planName: string;
  price: string;
  note: string;
  limits: { meetingTypes: number; teams: number };
  status: string;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  hasStripeSubscription: boolean;
}

const plans = [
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

export function BillingSection() {
  const searchParams = useSearchParams();
  const [subscription, setSubscription] = useState<SubscriptionInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState<string | null>(null);
  const [managingBilling, setManagingBilling] = useState(false);
  const betaTeams = isTeamsBetaEnabled();

  useEffect(() => {
    if (searchParams.get('success') === 'true') {
      toast.success('Subscription activated! Welcome to your new plan.');
    }
    if (searchParams.get('canceled') === 'true') {
      toast.info('Checkout canceled. No changes were made.');
    }
  }, [searchParams]);

  useEffect(() => {
    const fetchSubscription = async () => {
      try {
        const response = await fetch('/api/billing/subscription');
        if (response.ok) {
          const data = await response.json();
          setSubscription(data);
        }
      } catch (error) {
        console.error('Error fetching subscription:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSubscription();
  }, [searchParams]);

  const handleUpgrade = async (plan: string) => {
    track('billing_upgrade_started', {
      fromPlan: currentPlan,
      toPlan: plan,
      surface: 'billing_section',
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
          surface: 'billing_section',
        });
        window.location.href = data.url;
      }
    } catch (error) {
      track('billing_upgrade_failed', {
        fromPlan: currentPlan,
        toPlan: plan,
        surface: 'billing_section',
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
      surface: 'billing_section',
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
          surface: 'billing_section',
        });
        window.location.href = data.url;
      }
    } catch (error) {
      track('billing_portal_open_failed', {
        plan: currentPlan,
        surface: 'billing_section',
        message: error instanceof Error ? error.message : 'unknown',
      });
      toast.error(error instanceof Error ? error.message : 'Failed to open billing portal');
    } finally {
      setManagingBilling(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-10">
        <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
      </div>
    );
  }

  const currentPlan = subscription?.plan || 'free';
  const visiblePlans = plans.filter(plan => plan.id !== 'team' || betaTeams);

  return (
    <div className="space-y-5">
      {/* Current Plan */}
      <div>
        <div className="mb-3 flex items-center gap-2">
          <CreditCard className="text-muted-foreground h-4 w-4" />
          <h3 className="font-medium">Current Plan</h3>
        </div>
        <div className="rounded-xl border p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <span className="text-2xl font-bold">{subscription?.planName || 'Free'}</span>
                <Badge variant={currentPlan === 'free' ? 'secondary' : 'default'}>
                  {subscription?.status === 'active'
                    ? 'Active'
                    : subscription?.status === 'past_due'
                      ? 'Past Due'
                      : subscription?.status || 'Active'}
                </Badge>
              </div>
              <p className="text-muted-foreground mt-1 text-sm">
                {subscription?.price || '$0'} {subscription?.note || 'Free forever'}
              </p>
              {subscription?.currentPeriodEnd && subscription.plan !== 'free' && (
                <p className="text-muted-foreground mt-1 text-sm">
                  {subscription.cancelAtPeriodEnd ? 'Cancels' : 'Renews'} on{' '}
                  {format(new Date(subscription.currentPeriodEnd), 'MMMM d, yyyy')}
                </p>
              )}
            </div>
            {subscription?.hasStripeSubscription && (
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
      </div>

      {/* Plan Comparison */}
      <div>
        <h3 className="mb-3 font-medium">
          {currentPlan === 'free' ? 'Upgrade your plan' : 'All plans'}
        </h3>
        <div className={`grid items-start gap-4 pt-4 ${visiblePlans.length <= 2 ? 'max-w-2xl md:grid-cols-2' : 'md:grid-cols-3'}`}>
          {visiblePlans.map((plan) => {
            const isCurrent = currentPlan === plan.id;
            const isDowngrade =
              (currentPlan === 'team' && plan.id !== 'team') ||
              (currentPlan === 'pro' && plan.id === 'free');

            return (
              <Card
                key={plan.id}
                className={
                  plan.highlighted && !isCurrent ? 'border-2 border-violet-500' : ''
                }
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-lg">{plan.name}</CardTitle>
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
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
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
                      subscription?.hasStripeSubscription ? (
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
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

    </div>
  );
}
