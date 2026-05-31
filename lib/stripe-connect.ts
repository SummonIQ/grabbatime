import 'server-only';
import { stripe } from '@/lib/stripe';
import { db } from '@/lib/db';
import { getServerBaseUrl } from '@/lib/server-base-url';

/**
 * Creates a Stripe Connect Express account if the user doesn't have one,
 * then returns an account link URL for onboarding.
 */
export async function createConnectAccountLink(
  userId: string,
  email: string,
  origin?: string | null
): Promise<string> {
  const user = await db.user.findUniqueOrThrow({
    where: { id: userId },
    select: { stripeConnectAccountId: true },
  });

  let accountId = user.stripeConnectAccountId;

  if (!accountId) {
    const account = await stripe.accounts.create({
      type: 'express',
      email,
      metadata: { userId },
    });
    accountId = account.id;

    await db.user.update({
      where: { id: userId },
      data: { stripeConnectAccountId: accountId },
    });
  }

  const host = getServerBaseUrl(origin);

  const accountLink = await stripe.accountLinks.create({
    account: accountId,
    refresh_url: `${host}/dashboard/billing?connect=refresh`,
    return_url: `${host}/dashboard/billing?connect=complete`,
    type: 'account_onboarding',
  });

  return accountLink.url;
}

/**
 * Returns whether the Connect account can accept payments (charges_enabled).
 */
export async function getConnectAccountStatus(stripeConnectAccountId: string): Promise<{
  chargesEnabled: boolean;
  payoutsEnabled: boolean;
  detailsSubmitted: boolean;
}> {
  const account = await stripe.accounts.retrieve(stripeConnectAccountId);

  return {
    chargesEnabled: account.charges_enabled ?? false,
    payoutsEnabled: account.payouts_enabled ?? false,
    detailsSubmitted: account.details_submitted ?? false,
  };
}
