import { test, expect } from '../fixtures';
import { API_URL, STATE, WEB_URL } from '../test-env';

test('E1: a slow API shows "Loading..." first', async ({ page }) => {
  // page.route(`${API_URL}/events`, ...): wait 1.5 s, then route.continue().
  // Expect the status "Loading...", then the Git Workshop link, then no status.
  page.route(`${API_URL}/events`, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.continue();

    await page.goto('/');

  // 1. Expect the loading status while the request is delayed
  const status = page.getByRole('status');
  await expect(status).toHaveText('Loading...');

  // 2. Once the API responds, expect the seeded event link and the status to disappear
  await expect(page.getByRole('link', { name: 'Git Workshop' })).toBeVisible();
  await expect(status).toHaveCount(0);
  });
});

test.describe('as a student', () => {
  test.use({ storageState: STATE.student });

  test('E2: the API error of a booking is shown on the page', async ({ page, createEvent }) => {
    const event = await createEvent({ capacity: 5 });

    await page.route(`${API_URL}/events/${event.id}/bookings`, async (route) => {
      if (route.request().method() === 'POST') {
        const origin = route.request().headers()['origin'] ?? 'http://127.0.0.1:5174';
        await route.fulfill({
          status: 409,
          headers: {
            'Access-Control-Allow-Origin': origin,
          },
          json: {
            statusCode: 409,
            message: 'Only 1 seat(s) left',
            error: 'Conflict',
          },
        });
      } else {
        await route.continue();
      }
    });

    await page.goto(`/events/${event.id}`);
    await page.getByRole('button', { name: 'Book' }).click();

    await expect(page.getByRole('alert')).toHaveText('Only 1 seat(s) left');
    await expect(page.getByRole('button', { name: 'Book' })).toBeEnabled();
  });
  });

test.describe('with an expired token', () => {
  // E3: give this describe a storageState written by hand (an object, not a file):
  // origin = WEB_URL, localStorage campus-events-token = 'expired.token.value'
  test.use({
    storageState: {
      cookies: [],
      origins: [
        {
          origin: WEB_URL,
          localStorage: [
            { name: 'campus-events-token', value: 'expired.token.value' },
          ],
        },
      ],
    },
  });

  test('E3: the app logs you out instead of breaking', async ({ page }) => {
    // Wait for the response of GET /auth/me (page.waitForResponse) and expect 401.
    // Expect the "Log in" link, the event list, and no token left in localStorage
    // (page.evaluate(() => localStorage.getItem('campus-events-token'))).
    const meResponsePromise = page.waitForResponse(
      (res) => res.url().includes('/auth/me') && res.request().method() === 'GET'
    );

    await page.goto('/');

    const meResponse = await meResponsePromise;
    expect(meResponse.status()).toBe(401);

    await expect(page.getByRole('link', { name: 'Log in' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Git Workshop' })).toBeVisible();

    const token = await page.evaluate(() => localStorage.getItem('campus-events-token'));
    expect(token).toBeNull();
  });
});
