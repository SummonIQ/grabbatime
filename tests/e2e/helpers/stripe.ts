import type { Page } from '@playwright/test';

/** Stripe test card that always succeeds */
export const TEST_CARD = {
  number: '4242424242424242',
  expiry: '12/30',
  cvc: '123',
  zip: '10001',
};

/** Stripe test card that requires 3D Secure */
export const TEST_CARD_3DS = {
  number: '4000002500003155',
  expiry: '12/30',
  cvc: '123',
  zip: '10001',
};

/** Stripe test card that always declines */
export const TEST_CARD_DECLINED = {
  number: '4000000000000002',
  expiry: '12/30',
  cvc: '123',
  zip: '10001',
};

/**
 * Fill the Stripe Checkout form with a test card.
 *
 * Stripe Checkout is hosted on checkout.stripe.com — the page navigates there
 * after clicking upgrade. This helper waits for the Stripe page to load, fills
 * the card details, and submits.
 */
export async function fillStripeCheckout(
  page: Page,
  card = TEST_CARD
): Promise<void> {
  // Wait for Stripe Checkout page to load
  await page.waitForURL(/checkout\.stripe\.com/, { timeout: 30_000 });

  // Stripe Checkout uses iframes for card fields. Wait for them.
  // The email field may be pre-filled from the Stripe customer object.

  // Fill card number
  const cardNumberFrame = page.frameLocator('iframe[name*="__privateStripeFrame"]').first();

  // Stripe's checkout page structure: look for the card number input
  // On the hosted checkout page, inputs are directly in the page (not in iframes)
  const cardInput = page.getByPlaceholder('1234 1234 1234 1234');
  if (await cardInput.isVisible({ timeout: 5_000 }).catch(() => false)) {
    // Direct inputs on the checkout page
    await cardInput.fill(card.number);
    await page.getByPlaceholder('MM / YY').fill(card.expiry);
    await page.getByPlaceholder('CVC').fill(card.cvc);

    // Some checkouts ask for billing ZIP
    const zipInput = page.getByPlaceholder('ZIP');
    if (await zipInput.isVisible({ timeout: 1_000 }).catch(() => false)) {
      await zipInput.fill(card.zip);
    }
  } else {
    // Stripe might use a different layout — try the cardNumber test id
    await page.locator('[data-testid="card-number-input"]').fill(card.number);
    await page.locator('[data-testid="card-expiry-input"]').fill(card.expiry);
    await page.locator('[data-testid="card-cvc-input"]').fill(card.cvc);
  }

  // Click the subscribe/pay button
  const submitButton = page.locator('button[type="submit"], .SubmitButton');
  await submitButton.click();

  // Wait for redirect back to the app
  await page.waitForURL(/dashboard\/billing\?success=true/, { timeout: 60_000 });
}
