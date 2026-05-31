import { test, expect, testEmail, signUpUser, signInUser, TEST_PASSWORD } from './fixtures';

test.describe('Sign Up', () => {
  test('can sign up with email and password', async ({ page, testUsers }) => {
    const { email } = await signUpUser(page);
    testUsers.push(email);

    // Should be on dashboard
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByText(/dashboard|welcome/i)).toBeVisible();
  });

  test('shows error for duplicate email', async ({ page, testUsers }) => {
    const email = testEmail();
    testUsers.push(email);

    // Sign up first time
    await signUpUser(page, { email });

    // Sign out — navigate to sign-up again
    await page.goto('/sign-up');

    // Try to sign up with the same email
    await page.getByLabel('Full Name').fill('Duplicate User');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password', { exact: true }).fill(TEST_PASSWORD);
    await page.getByLabel('Confirm Password').fill(TEST_PASSWORD);
    await page.getByRole('button', { name: /create account/i }).click();

    // Should show error (toast or inline)
    await expect(page.getByText(/already exists/i)).toBeVisible({ timeout: 10_000 });
  });

  test('shows error for mismatched passwords', async ({ page }) => {
    await page.goto('/sign-up');

    await page.getByLabel('Full Name').fill('Test User');
    await page.getByLabel('Email').fill(testEmail());
    await page.getByLabel('Password', { exact: true }).fill('Password123!');
    await page.getByLabel('Confirm Password').fill('DifferentPass456!');
    await page.getByRole('button', { name: /create account/i }).click();

    // Should show password mismatch error
    await expect(page.getByText(/passwords do not match/i)).toBeVisible({ timeout: 5_000 });
  });

  test('shows error for short password', async ({ page }) => {
    await page.goto('/sign-up');

    await page.getByLabel('Full Name').fill('Test User');
    await page.getByLabel('Email').fill(testEmail());
    await page.getByLabel('Password', { exact: true }).fill('short');
    await page.getByLabel('Confirm Password').fill('short');
    await page.getByRole('button', { name: /create account/i }).click();

    // Should show password length error (either browser validation or toast)
    await expect(
      page.getByText(/at least 8 characters/i).or(page.locator(':invalid'))
    ).toBeVisible({ timeout: 5_000 });
  });
});

test.describe('Sign In', () => {
  test('can sign in with valid credentials', async ({ page, testUsers }) => {
    const email = testEmail();
    testUsers.push(email);

    // Create the user first
    await signUpUser(page, { email });

    // Sign out by going to sign-in page
    await page.goto('/sign-in');

    // Sign in
    await signInUser(page, email);
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('shows error for wrong password', async ({ page, testUsers }) => {
    const email = testEmail();
    testUsers.push(email);

    // Create the user
    await signUpUser(page, { email });

    // Go to sign-in
    await page.goto('/sign-in');

    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password').fill('WrongPassword999!');
    await page.getByRole('button', { name: /sign in/i }).click();

    // Should show error
    await expect(page.getByText(/invalid|incorrect|wrong/i)).toBeVisible({ timeout: 10_000 });
  });

  test('shows error for non-existent user', async ({ page }) => {
    await page.goto('/sign-in');

    await page.getByLabel('Email').fill('nonexistent@e2e.grabbatime.com');
    await page.getByLabel('Password').fill(TEST_PASSWORD);
    await page.getByRole('button', { name: /sign in/i }).click();

    await expect(page.getByText(/invalid|incorrect|wrong|not found/i)).toBeVisible({
      timeout: 10_000,
    });
  });
});

test.describe('Sign Out', () => {
  test('can sign out from dashboard', async ({ page, testUsers }) => {
    const email = testEmail();
    testUsers.push(email);

    await signUpUser(page, { email });
    await expect(page).toHaveURL(/\/dashboard/);

    // Look for sign out button or user menu
    const userMenu = page.locator('[data-testid="user-menu"]').or(
      page.getByRole('button', { name: /avatar|profile|user/i })
    );

    if (await userMenu.isVisible({ timeout: 3_000 }).catch(() => false)) {
      await userMenu.click();
      await page.getByRole('menuitem', { name: /sign out|log out/i }).click();
    } else {
      // Try direct sign out link/button in sidebar
      await page.getByRole('button', { name: /sign out|log out/i }).click();
    }

    // Should redirect away from dashboard
    await page.waitForURL(/\/(sign-in)?$/, { timeout: 10_000 });
  });
});
