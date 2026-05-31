import { test, expect, testEmail, signUpUser, createMeetingType } from './fixtures';

test.describe('Meeting Types', () => {
  let email: string;

  test.beforeEach(async ({ page, testUsers }) => {
    email = testEmail();
    testUsers.push(email);
    await signUpUser(page, { email });
  });

  test('can create a new meeting type', async ({ page }) => {
    const { name } = await createMeetingType(page, { name: 'Quick Chat' });

    // Should be back on the list and see the new meeting type
    await expect(page.getByText(name)).toBeVisible();
  });

  test('can create a meeting type with custom duration', async ({ page }) => {
    await page.goto('/dashboard/meeting-types/new');
    await page.getByLabel('Name').fill('Long Session');

    // Select 60 minutes duration
    await page.getByLabel('Duration').click();
    await page.getByRole('option', { name: /60 minutes/i }).click();

    await page.getByRole('button', { name: /create/i }).click();
    await page.waitForURL(/\/dashboard\/meeting-types(?!\/)/, { timeout: 10_000 });

    await expect(page.getByText('Long Session')).toBeVisible();
    await expect(page.getByText(/60\s*min/i)).toBeVisible();
  });

  test('can delete a meeting type', async ({ page }) => {
    const { name } = await createMeetingType(page);

    // Find the meeting type card and its actions menu
    const card = page.locator('[data-testid="meeting-type-card"]', { hasText: name }).or(
      page.locator('div', { hasText: name }).filter({ has: page.locator('button') })
    );

    // Click the more/actions menu
    const moreButton = card
      .getByRole('button', { name: /more|actions|menu/i })
      .or(card.locator('[data-testid="meeting-type-more"]'))
      .or(card.locator('button').last());
    await moreButton.click();

    // Click delete
    await page.getByRole('menuitem', { name: /delete/i }).click();

    // Confirm deletion if there's a dialog
    const confirmButton = page.getByRole('button', { name: /confirm|delete|yes/i });
    if (await confirmButton.isVisible({ timeout: 2_000 }).catch(() => false)) {
      await confirmButton.click();
    }

    // Meeting type should be gone
    await expect(page.getByText(name)).not.toBeVisible({ timeout: 10_000 });
  });

  test('free plan: shows upgrade button after 2 meeting types', async ({ page }) => {
    // Create 2 meeting types (the free plan limit)
    await createMeetingType(page, { name: 'Meeting One' });
    await createMeetingType(page, { name: 'Meeting Two' });

    // Go back to meeting types page
    await page.goto('/dashboard/meeting-types');

    // Should see "Upgrade" instead of "New Meeting Type"
    await expect(
      page.getByRole('link', { name: /upgrade/i }).or(page.getByText(/upgrade to add more/i))
    ).toBeVisible({ timeout: 5_000 });

    // The "New Meeting Type" button should NOT be visible
    await expect(page.getByRole('link', { name: /new meeting type/i })).not.toBeVisible();
  });

  test('free plan: API rejects 3rd meeting type', async ({ page }) => {
    // Create 2 meeting types
    await createMeetingType(page, { name: 'Meeting A' });
    await createMeetingType(page, { name: 'Meeting B' });

    // Try to create a 3rd via direct navigation
    await page.goto('/dashboard/meeting-types/new');
    await page.getByLabel('Name').fill('Meeting C');
    await page.getByRole('button', { name: /create/i }).click();

    // Should show upgrade error
    await expect(
      page.getByText(/upgrade/i).or(page.getByText(/limit/i))
    ).toBeVisible({ timeout: 10_000 });
  });
});
