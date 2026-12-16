## 1. API setup and UI booking

In Part D, events are created through the API because setup should be fast and isolated: the test does not need to exercise the event form to test booking, and the API fixture can create and clean up a known event. Booking is performed through the browser because it is the behaviour under test: the test must verify the Vue form, button, navigation, and rendered booking state together.

Doing everything through the page would make setup slower and would make every booking test depend on unrelated event-form behaviour. Doing everything through the API would skip the actual UI workflow and could therefore miss browser-side bugs such as redirect, dialog, validation, route, or rendering problems.

## 2. Bug found only by Playwright

One example is an expired-token bug: the real app sends `GET /auth/me`, receives `401`, removes the token from browser `localStorage`, and updates the header and routes. A component test with a fake API may verify only one component or store state and will not exercise the real browser local storage, authentication response, router guard, and navigation together.

Real browser integrations such as CORS headers, native `confirm()` dialogs, redirects, and saved authentication state can also be missed by fake-API component tests.

## 3. Playwright URL assertion

`await expect(page).toHaveURL('/my-bookings')` is a Playwright retrying assertion. It waits for navigation and/or the asynchronous API call to finish before checking the URL.

`expect(page.url()).toContain('/my-bookings')` checks once at that instant. The browser may still be on `/events/<id>` or `/login` and may navigate later, so this assertion can fail too early or observe a stale URL.

## 4. Test passes alone but fails in the whole suite

Two common causes are:

- **Shared database or fixture state:** another test may create, modify, or cancel the same event or leave a booking behind. Run the failing test repeatedly, run nearby tests first, and inspect fixtures and API data cleanup. Filtering or serializing the tests can help confirm database interference.
- **Timing or order dependence:** a test may rely on a delayed response, animation, server startup, or state set by another test instead of waiting for a stable condition. Read the trace and run with `--repeat-each`, one worker, and the surrounding test group. Make the assertion wait on a specific element, response, or URL, and isolate browser storage and database state.

## 5. E2's mocked booking

E2 proves that the browser UI sends the expected POST request and correctly handles a simulated `409 Conflict` response: it should display `Only 1 seat(s) left`, keep the user on the event page, and re-enable the Book button.

It does not prove that the real API returns that status or message, that database constraints work, that booking is not persisted, or that there are no server-side CORS or authentication problems. The real API and database booking tests cover those integration concerns.
