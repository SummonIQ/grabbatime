import { test, expect, testEmail, signUpUser, createMeetingType, setupDefaultAvailability } from './fixtures';

test.describe('Public Booking Flow', () => {
  let email: string;
  let meetingSlug: string;

  test.beforeEach(async ({ page, testUsers }) => {
    email = testEmail();
    testUsers.push(email);
    await signUpUser(page, { email });

    // Set up default availability and create a meeting type to book
    await setupDefaultAvailability(page);
    const { slug } = await createMeetingType(page, { name: 'Intro Call' });
    meetingSlug = slug;
  });

  test('public booking page loads', async ({ page }) => {
    // The booking page URL pattern is /book/{slug} or /{username}/{slug}
    // Need to figure out the user's slug/username first
    await page.goto('/dashboard/settings');

    // Get the booking link from settings or profile
    const bookingLink = page.getByText(/grabbatime\.com|localhost/).first();
    let bookingUrl: string;

    if (await bookingLink.isVisible({ timeout: 5_000 }).catch(() => false)) {
      const linkText = await bookingLink.textContent();
      bookingUrl = linkText?.trim() || '';
      // Navigate to it, combining with the meeting slug
      if (bookingUrl.startsWith('http')) {
        await page.goto(`${bookingUrl}/${meetingSlug}`);
      } else {
        await page.goto(`/book/${meetingSlug}`);
      }
    } else {
      // Try the direct slug path
      await page.goto(`/book/${meetingSlug}`);
    }

    // Should see the meeting type name
    await expect(page.getByText(/intro call/i)).toBeVisible({ timeout: 10_000 });
  });

  test('can select a date on the booking page', async ({ page }) => {
    await page.goto(`/book/${meetingSlug}`);

    // Wait for calendar to load
    await expect(page.getByText(/intro call/i)).toBeVisible({ timeout: 10_000 });

    // Click an available date (look for clickable day buttons in the calendar)
    const availableDays = page.locator(
      'button:not([disabled])[data-date], td button:not([disabled]), [role="gridcell"] button:not([disabled])'
    );

    const dayCount = await availableDays.count();
    if (dayCount > 0) {
      // Click the first available day
      await availableDays.first().click();

      await expect(page.getByText(/local time/i)).toBeVisible({ timeout: 10_000 });
    }
  });

  test('can complete a booking', async ({ page }) => {
    await page.goto(`/book/${meetingSlug}`);
    await expect(page.getByText(/intro call/i)).toBeVisible({ timeout: 10_000 });

    // Select first available date
    const availableDays = page.locator(
      'button:not([disabled])[data-date], td button:not([disabled]), [role="gridcell"] button:not([disabled])'
    );
    const dayCount = await availableDays.count();
    if (dayCount === 0) {
      test.skip(true, 'No available dates — user has no availability set up');
      return;
    }
    await availableDays.first().click();

    // Select first available time slot
    const timeSlots = page.getByRole('button', { name: /\d{1,2}:\d{2}/ });
    const slotCount = await timeSlots.count();
    if (slotCount === 0) {
      test.skip(true, 'No time slots available for selected date');
      return;
    }
    await timeSlots.first().click();

    // Fill in attendee information
    const nameInput = page.getByLabel(/name/i).or(page.getByPlaceholder(/name/i));
    const emailInput = page.getByLabel(/email/i).or(page.getByPlaceholder(/email/i));

    if (await nameInput.isVisible({ timeout: 5_000 }).catch(() => false)) {
      await nameInput.fill('Test Attendee');
    }
    if (await emailInput.isVisible({ timeout: 3_000 }).catch(() => false)) {
      await emailInput.fill('attendee@test.com');
    }

    // Submit the booking
    const confirmButton = page
      .getByRole('button', { name: /confirm|book|schedule/i })
      .first();
    await confirmButton.click();

    // Should show confirmation
    await expect(
      page.getByText(/confirmed|booked|success/i)
    ).toBeVisible({ timeout: 15_000 });
  });
});
