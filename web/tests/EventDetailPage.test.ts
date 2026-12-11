import { beforeEach, describe, expect, it, vi } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { createMemoryHistory } from "vue-router";
import { makeRouter } from "../src/router";
import App from "../src/App.vue";
import { setAuthToken } from "../src/api/http";
import { useAuthStore } from "../src/stores/auth";
import { apiError, dara, mockFetch, sampleEvents } from "./helpers";

// Week 10: component tests through the whole app (router + Pinia), with a fake API.
// They check what the user sees and what the app sends, not how the component is written.
const gitWorkshop = sampleEvents[1]!; // id 2, 30 seats, 27 booked

beforeEach(() => {
  localStorage.clear();
  setAuthToken(null);
});

async function openEvent(routes: Record<string, unknown>, { loggedIn = false } = {}) {
  const calls = mockFetch({ "POST /auth/login": { accessToken: "t0k3n", user: dara }, ...routes });
  const pinia = createPinia();
  setActivePinia(pinia);
  if (loggedIn) await useAuthStore().login({ email: dara.email, password: "student-pass" });
  const router = makeRouter(createMemoryHistory());
  router.push(`/events/${gitWorkshop.id}`);
  await router.isReady();
  const w = mount(App, { global: { plugins: [pinia, router] } });
  await flushPromises();
  return { w, router, calls };
}

describe("EventDetailPage", () => {
  it("logged out: shows the seats left and a login link that comes back here", async () => {
    const { w } = await openEvent({ "GET /events/2": gitWorkshop });
    expect(w.find("h1").text()).toBe("Git Workshop");
    expect(w.text()).toContain("3 seats left.");
    const link = w.find("article a");
    expect(link.text()).toBe("Log in to book");
    expect(link.attributes("href")).toBe("/login?redirect=/events/2");
    expect(w.find("form").exists()).toBe(false);
  });

  // TODO B1: write these tests (replace it.todo with it). openEvent() above does the setup.
  it("a full event shows no form, even when logged in", async () => {
    const { w } = await openEvent({ "GET /events/2": { ...gitWorkshop, booked: 30 } }, { loggedIn: true });
    expect(w.text()).toContain("This event is full.");
    expect(w.find("form").exists()).toBe(false);
  });
  it("booking sends only the seats, then shows My bookings", async () => {
  const { w, calls } = await openEvent(
    {
      "GET /events/2": gitWorkshop,
      "POST /events/2/bookings": {
        id: 10,
        eventId: 2,
        userId: dara.id,
        seats: 2,
        createdAt: "2026-11-01T10:00:00Z",
      },
    },
    { loggedIn: true },
  );

  await w.get('input[name="seats"]').setValue("2");
  await w.get("form").trigger("submit");

  await vi.waitFor(() => {
    expect(w.text()).toContain("My bookings");
  });

  const bookingCall = calls.find(
    call => call.method === "POST" && call.path === "/events/2/bookings",
  );

  expect(bookingCall).toMatchObject({
    method: "POST",
    path: "/events/2/bookings",
    body: {
      seats: 2,
    },
  });
});
  it("shows the API's message when the booking is refused (409), and stays on the page", async () => {
    const { w } = await openEvent(
      {
        "GET /events/2": gitWorkshop,
        "POST /events/2/bookings": apiError(409, "You already booked this event"),
      },
      { loggedIn: true },
    );

    await w.get('input[name="seats"]').setValue("2");
    await w.get("form").trigger("submit");

    await vi.waitFor(() => {
      expect(w.get('[role="alert"]').text()).toContain("You already booked this event");
    });
    expect(w.text()).toContain("Git Workshop");
  });
  it("a missing event shows the error with a retry button", async () => {
    const { w } = await openEvent({
      "GET /events/2": apiError(404, "Event not found"),
    });

    expect(w.get('[role="alert"]').text()).toContain("Event not found");
    expect(
      w.findAll("button").some(button => button.text() === "Try again"),
    ).toBe(true);
  });
});
