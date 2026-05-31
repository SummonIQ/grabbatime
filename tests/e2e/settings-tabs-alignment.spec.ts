import { expect, test } from '@playwright/test';

const screenshotPath = 'test-results/settings-tab-triggers.png';

test('settings underline aligns to the active tab trigger', async ({ page }) => {
  const uniqueId = Date.now();
  const email = `playwright-settings-${uniqueId}@example.com`;
  const password = 'playwright-pass-123';

  await page.goto('/sign-up');
  await page.getByLabel('Full Name').fill('Playwright Settings');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByLabel('Confirm Password').fill(password);
  await page.getByRole('button', { name: /create account/i }).click();

  await page.waitForURL('**/dashboard', { timeout: 30000 });
  await page.goto('/dashboard/settings');

  const tabList = page.getByRole('tablist').first();
  await expect(tabList).toBeVisible();

  const tabs = tabList.getByRole('tab');
  await expect(tabs).toHaveCount(3);

  const measurements: Array<{ tab: string; leftDelta: number; widthDelta: number }> = [];

  for (const tabName of ['Account', 'Notifications', 'Billing']) {
    await tabList.getByRole('tab', { name: tabName }).click();

    const activeTab = tabList.locator('[role="tab"][data-state="active"]');
    const indicator = tabList.locator('[data-tabs-active-indicator]');

    await expect(activeTab).toBeVisible();
    await expect(indicator).toBeVisible();

    await expect
      .poll(
        async () => {
          const tabBox = await activeTab.boundingBox();
          const indicatorBox = await indicator.boundingBox();

          if (!tabBox || !indicatorBox) return null;

          return {
            leftDelta: Math.abs(indicatorBox.x - tabBox.x),
            widthDelta: Math.abs(indicatorBox.width - tabBox.width),
          };
        },
        {
          message: `wait for underline to settle on ${tabName}`,
          timeout: 3000,
        }
      )
      .toEqual(
        expect.objectContaining({
          leftDelta: expect.any(Number),
          widthDelta: expect.any(Number),
        })
      );

    const tabBox = await activeTab.boundingBox();
    const indicatorBox = await indicator.boundingBox();

    expect(tabBox).not.toBeNull();
    expect(indicatorBox).not.toBeNull();

    const leftDelta = Math.abs((indicatorBox?.x ?? 0) - (tabBox?.x ?? 0));
    const widthDelta = Math.abs((indicatorBox?.width ?? 0) - (tabBox?.width ?? 0));

    measurements.push({ tab: tabName, leftDelta, widthDelta });

    expect(leftDelta, `${tabName} underline left edge should align to the active trigger`).toBeLessThanOrEqual(1.5);
    expect(widthDelta, `${tabName} underline width should match the active trigger width`).toBeLessThanOrEqual(1.5);
  }

  await tabList.screenshot({ path: screenshotPath });

  test.info().annotations.push({
    type: 'alignment-metrics',
    description: JSON.stringify(measurements),
  });
});