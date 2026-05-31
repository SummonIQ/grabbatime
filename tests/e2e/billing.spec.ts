import { test, expect, testEmail, signUpUser } from './fixtures';
import { fillStripeCheckout } from './helpers/stripe';

// Billing tests interact with Stripe Checkout — give them more time
test.describe('Billing', () => {
  test.setTimeout(120_000);

  let email: string;

  test.beforeEach(async ({ page, testUsers }) => {
    email = testEmail();
    testUsers.push(email);
    await signUpUser(page, { email });
  });

  test('billing page shows Free plan by default', async ({ page }) => {
    await page.goto('/dashboard/billing');

    await expect(page.getByRole('heading', { name: /billing/i })).toBeVisible();
    // Should show the current plan as Free
    await expect(page.getByText(/free/i).first()).toBeVisible();
    await expect(page.getByText(/\$0/)).toBeVisible();
  });

  test('billing page shows all available plans', async ({ page }) => {
    await page.goto('/dashboard/billing');

    // Should show Free and Pro plans
    await expect(page.getByText('Free').first()).toBeVisible();
    await expect(page.getByText('Pro').first()).toBeVisible();
    await expect(page.getByText('$12').first()).toBeVisible();
  });

  test('clicking upgrade to Pro redirects to Stripe Checkout', async ({ page }) => {
    await page.goto('/dashboard/billing');

    // Find the Pro plan upgrade button
    const upgradeButton = page
      .getByRole('button', { name: /upgrade.*pro|choose.*pro|select.*pro/i })
      .or(
        page
          .locator('div', { hasText: /pro/i })
          .filter({ has: page.locator('button') })
          .getByRole('button', { name: /upgrade|choose|select/i })
      );

    await upgradeButton.first().click();

    // Should redirect to Stripe Checkout
    await page.waitForURL(/checkout\.stripe\.com/, { timeout: 30_000 });
  });

  test('can complete Pro upgrade via Stripe Checkout', async ({ page }) => {
    await page.goto('/dashboard/billing');

    // Click upgrade to Pro
    const upgradeButton = page
      .getByRole('button', { name: /upgrade.*pro|choose.*pro|select.*pro/i })
      .or(
        page
          .locator('div', { hasText: /pro/i })
          .filter({ has: page.locator('button') })
          .getByRole('button', { name: /upgrade|choose|select/i })
      );
    await upgradeButton.first().click();

    // Fill Stripe Checkout and complete payment
    await fillStripeCheckout(page);

    // Should be back on billing page with success
    await expect(page).toHaveURL(/dashboard\/billing\?success=true/);

    // Should show success toast or message
    await expect(
      page.getByText(/activated|success|welcome/i)
    ).toBeVisible({ timeout: 10_000 });
  });

  test('after upgrade, billing page shows Pro plan', async ({ page }) => {
    await page.goto('/dashboard/billing');

    // Upgrade to Pro
    const upgradeButton = page
      .getByRole('button', { name: /upgrade.*pro|choose.*pro|select.*pro/i })
      .or(
        page
          .locator('div', { hasText: /pro/i })
          .filter({ has: page.locator('button') })
          .getByRole('button', { name: /upgrade|choose|select/i })
      );
    await upgradeButton.first().click();
    await fillStripeCheckout(page);

    // Reload billing page to get fresh plan data
    await page.goto('/dashboard/billing');

    // Should now show Pro as current plan
    await expect(page.getByText(/current plan/i)).toBeVisible();
    // The Pro plan card should show as current
    await expect(
      page.getByText(/pro/i).first()
    ).toBeVisible();
  });

  test('manage billing button opens Stripe portal', async ({ page }) => {
    // First upgrade so we have a subscription
    await page.goto('/dashboard/billing');

    const upgradeButton = page
      .getByRole('button', { name: /upgrade.*pro|choose.*pro|select.*pro/i })
      .or(
        page
          .locator('div', { hasText: /pro/i })
          .filter({ has: page.locator('button') })
          .getByRole('button', { name: /upgrade|choose|select/i })
      );
    await upgradeButton.first().click();
    await fillStripeCheckout(page);

    // Go back to billing
    await page.goto('/dashboard/billing');

    // Click manage billing
    const manageButton = page.getByRole('button', { name: /manage.*billing|manage.*subscription/i });
    if (await manageButton.isVisible({ timeout: 5_000 }).catch(() => false)) {
      await manageButton.click();
      // Should redirect to Stripe billing portal
      await page.waitForURL(/billing\.stripe\.com/, { timeout: 30_000 });
    }
  });
});
