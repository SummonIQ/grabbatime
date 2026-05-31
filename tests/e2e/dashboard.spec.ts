import { test, expect, testEmail, signUpUser } from './fixtures';

test.describe('Dashboard', () => {
  let email: string;

  test.beforeEach(async ({ page, testUsers }) => {
    email = testEmail();
    testUsers.push(email);
    await signUpUser(page, { email });
  });

  test('dashboard home loads after login', async ({ page }) => {
    await expect(page).toHaveURL(/\/dashboard/);
    // Dashboard should have the sidebar with navigation
    await expect(page.getByRole('link', { name: /meeting types/i })).toBeVisible();
  });

  test('can navigate to Meeting Types', async ({ page }) => {
    await page.getByRole('link', { name: /meeting types/i }).click();
    await expect(page).toHaveURL(/\/dashboard\/meeting-types/);
    await expect(page.getByRole('heading', { name: /meeting types/i })).toBeVisible();
  });

  test('can navigate to Bookings', async ({ page }) => {
    await page.getByRole('link', { name: /bookings/i }).click();
    await expect(page).toHaveURL(/\/dashboard\/bookings/);
  });

  test('can navigate to Calendar', async ({ page }) => {
    await page.getByRole('link', { name: /calendar/i }).first().click();
    await expect(page).toHaveURL(/\/dashboard\/calendar/);
  });

  test('can navigate to Settings', async ({ page }) => {
    await page.getByRole('link', { name: /settings/i }).click();
    await expect(page).toHaveURL(/\/dashboard\/settings/);
    await expect(page.getByRole('heading', { name: /settings/i })).toBeVisible();
  });

  test('can navigate to Billing', async ({ page }) => {
    await page.getByRole('link', { name: /billing/i }).first().click();
    await expect(page).toHaveURL(/\/dashboard\/billing/);
    await expect(page.getByRole('heading', { name: /billing/i })).toBeVisible();
  });

  test('can navigate to Availability', async ({ page }) => {
    await page.getByRole('link', { name: /availability/i }).click();
    await expect(page).toHaveURL(/\/dashboard\/availability/);
  });

  test('can navigate to Integrations', async ({ page }) => {
    await page.getByRole('link', { name: /integrations/i }).click();
    await expect(page).toHaveURL(/\/dashboard\/integrations/);
  });
});
