import { test, expect } from '../fixtures';
import { STATE } from '../test-env';

// Part F: these 4 tests fail. The app is fine: each test is wrong.
// Find why (read the error, open the trace), fix the TEST, and write one line
// above it saying what was wrong. Do not change the app.

test.describe('as organiser', () => {
  test.use({ storageState: STATE.organiser });
  // Wrong: expect(page.url()) checks the URL synchronously before the API call finishes and redirects.
  test('F1: booking opens My bookings', async ({ page, createEvent }) => {
    const event = await createEvent({ capacity: 5 });
    await page.goto(`/events/${event.id}`);
    await page.getByLabel('Seats').fill('1');
    await page.getByRole('button', { name: 'Book' }).click();
    await expect(page).toHaveURL('/my-bookings');
  });
  // Wrong: clicking Cancel opens a confirm() dialog that Playwright auto-dismisses unless accepted.
  test('F3: cancelling a booking', async ({ page, createEvent, organiserApi }) => {
    const event = await createEvent({ capacity: 5 });
    await organiserApi.post(`/events/${event.id}/bookings`, { data: { seats: 1 } });

    await page.goto('/my-bookings');
    const row = page.getByRole('listitem').filter({ hasText: event.title });
    page.once('dialog', (dialog) => dialog.accept());
    await row.getByRole('button', { name: 'Cancel' }).click();
    await expect(row).toBeHidden();
  });
  // Wrong: the start date 2026-11-20T10:00 is in the past, so the API rejects the event creation.
  test('F4: creating an event', async ({ page }) => {
    await page.goto('/events/new');
    await page.getByLabel('Title').fill(`Hack Day ${Date.now()}`);
    await page.getByLabel('Starts at').fill('2027-11-20T10:00');
    await page.getByLabel('Location').fill('Lab 3');
    await page.getByLabel('Capacity').fill('20');
    await page.getByRole('button', { name: 'Create event' }).click();
    await expect(page).toHaveURL(/\/events\/\d+$/);
  });
});
// Wrong: getByText('Workshop') matches multiple elements on the page (strict mode violation).
test('F2: opening the Git Workshop', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Git Workshop' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Git Workshop');
});
