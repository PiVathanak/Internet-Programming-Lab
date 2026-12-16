import { test, expect } from '../fixtures';
import { STATE } from '../test-env';

test.use({ storageState: STATE.student });

test('D1: a student books seats and sees them in My bookings', async ({ page, createEvent }) => {
  const event = await createEvent({ capacity: 5 });
  await page.goto(`/events/${event.id}`);
  await page.getByRole('spinbutton', { name: 'Seats' }).fill('2');
  await page.getByRole('button', { name: 'Book' }).click();

  await expect(page).toHaveURL('/my-bookings');
  const item = page.getByRole('listitem').filter({ hasText: event.title });
  await expect(item).toContainText('2 seats');
});

test('D2: cancelling a booking asks first, then gives the seats back', async ({ page, createEvent, organiserApi }) => {
  // 1. Create an event and book 3 seats through the UI
  const event = await createEvent({ capacity: 5 });
  await page.goto(`/events/${event.id}`);
  await page.getByRole('spinbutton', { name: 'Seats' }).fill('3');
  await page.getByRole('button', { name: 'Book' }).click();
  await expect(page).toHaveURL('/my-bookings');

  // 2. Register the native confirm() handler BEFORE clicking Cancel
  let dialogMessage = '';
  page.once('dialog', async (dialog) => {
    dialogMessage = dialog.message();
    await dialog.accept();
  });

  const item = page.getByRole('listitem').filter({ hasText: event.title });
  await item.getByRole('button', { name: 'Cancel' }).click();

  // 3. Check the dialog message, that the row disappeared, and booked === 0
  expect(dialogMessage).toContain(event.title);
  await expect(item).toHaveCount(0);

  const res = await organiserApi.get(`/events/${event.id}`);
  const updated = await res.json();
  expect(updated).toMatchObject({ booked: 0 });
});

test('D3: asking for more seats than are left shows an error and books nothing', async ({ page, createEvent }) => {
  const event = await createEvent({ capacity: 3 });

  const bookingPosts: string[] = [];
  page.on('request', (req) => {
    if (req.method() === 'POST' && req.url().includes(`/events/${event.id}/bookings`)) {
      bookingPosts.push(req.url());
    }
  });

  await page.goto(`/events/${event.id}`);
  await page.getByRole('spinbutton', { name: 'Seats' }).fill('4');
  await page.getByRole('button', { name: 'Book' }).click();

  await expect(page.getByText('You can book at most 3 seats.')).toBeVisible();
  await expect(page).toHaveURL(`/events/${event.id}`);
  expect(bookingPosts).toHaveLength(0);
});

test('D4: booking the same event twice is refused', async ({ page, createEvent }) => {
  const event = await createEvent({ capacity: 5 });

  // First booking
  await page.goto(`/events/${event.id}`);
  await page.getByRole('spinbutton', { name: 'Seats' }).fill('1');
  await page.getByRole('button', { name: 'Book' }).click();
  await expect(page).toHaveURL('/my-bookings');

  // Second booking attempt on the same event
  await page.goto(`/events/${event.id}`);
  await page.getByRole('spinbutton', { name: 'Seats' }).fill('1');
  await page.getByRole('button', { name: 'Book' }).click();

  await expect(page.getByRole('alert')).toContainText('You already booked this event');
});