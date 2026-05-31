import { test as base, expect, type Page } from '@playwright/test';
import { randomUUID } from 'crypto';
import { deleteTestUser } from './helpers/db';

/** Generate a unique test email for this run */
export function testEmail(): string {
  const id = randomUUID().slice(0, 8);
  return `test-${id}@e2e.grabbatime.com`;
}

/** Standard test password */
export const TEST_PASSWORD = 'TestPass123!';

/** Standard test user name */
export const TEST_NAME = 'E2E Test User';

/**
 * Sign up a new user via the UI and return the email used.
 */
export async function signUpUser(
  page: Page,
  opts?: { email?: string; password?: string; name?: string }
): Promise<{ email: string; password: string; name: string }> {
  const email = opts?.email ?? testEmail();
  const password = opts?.password ?? TEST_PASSWORD;
  const name = opts?.name ?? TEST_NAME;

  await page.goto('/sign-up');
  await page.getByLabel('Full Name').fill(name);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByLabel('Confirm Password').fill(password);
  await page.getByRole('button', { name: /create account/i }).click();

  // Wait for redirect to dashboard
  await page.waitForURL(/\/dashboard/, { timeout: 15_000 });

  return { email, password, name };
}

/**
 * Sign in an existing user via the UI.
 */
export async function signInUser(
  page: Page,
  email: string,
  password: string = TEST_PASSWORD
): Promise<void> {
  await page.goto('/sign-in');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: /sign in/i }).click();

  // Wait for redirect to dashboard
  await page.waitForURL(/\/dashboard/, { timeout: 15_000 });
}

/**
 * Create a meeting type via the dashboard UI. Assumes user is already signed in.
 */
export async function createMeetingType(
  page: Page,
  opts?: { name?: string; duration?: string }
): Promise<{ name: string; slug: string }> {
  const name = opts?.name ?? `Test Meeting ${randomUUID().slice(0, 6)}`;

  await page.goto('/dashboard/meeting-types/new');
  await page.getByLabel('Name').fill(name);

  if (opts?.duration) {
    await page.getByLabel('Duration').click();
    await page.getByRole('option', { name: opts.duration }).click();
  }

  await page.getByRole('button', { name: /create/i }).click();

  // Wait for redirect back to meeting types list
  await page.waitForURL(/\/dashboard\/meeting-types(?!\/)/, { timeout: 10_000 });

  // Derive slug from name
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  return { name, slug };
}

/**
 * Set up default Mon-Fri 9:00-17:00 availability via the API.
 * Must be called while the user is logged in (page has a session cookie).
 */
export async function setupDefaultAvailability(page: Page): Promise<void> {
  const rules: Record<string, { enabled: boolean; slots: { startTime: string; endTime: string }[] }> = {};
  for (let day = 0; day <= 6; day++) {
    const isWeekday = day >= 1 && day <= 5;
    rules[day] = isWeekday
      ? { enabled: true, slots: [{ startTime: '09:00', endTime: '17:00' }] }
      : { enabled: false, slots: [] };
  }

  const res = await page.request.post('/api/availability', {
    data: { timezone: 'America/New_York', rules },
  });

  if (!res.ok()) {
    throw new Error(`Failed to set up availability: ${res.status()} ${await res.text()}`);
  }
}

// Extended test fixture that tracks created users for cleanup
type TestFixtures = {
  /** Emails of test users created during this test — cleaned up automatically */
  testUsers: string[];
};

export const test = base.extend<TestFixtures>({
  testUsers: async ({}, use) => {
    const users: string[] = [];
    await use(users);

    // Cleanup: delete all test users created during this test
    for (const email of users) {
      try {
        await deleteTestUser(email);
      } catch (err) {
        console.warn(`Failed to clean up test user ${email}:`, err);
      }
    }
  },
});

export { expect };
