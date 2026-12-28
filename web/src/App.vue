<script setup lang="ts">
import { nextTick, watch } from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "./stores/auth";
import { useBookingsStore } from "./stores/bookings";
import NotificationToasts from "./components/NotificationToasts.vue";

const auth = useAuthStore();
const { user, isLoggedIn, isOrganiser } = storeToRefs(auth);
const bookings = useBookingsStore();
const { totalSeats } = storeToRefs(bookings);
const route = useRoute();
const router = useRouter();

watch(
  () => route.path,
  async () => {
    await nextTick();
    const heading = document.querySelector<HTMLElement>("#main h1");
    if (!heading) return;
    document.title = `${heading.textContent?.trim()} · Campus Events`;
    heading.tabIndex = -1;
    heading.focus();
  },
  { immediate: true },
);

function logout() {
  auth.logout();
  bookings.clear();
  router.push("/");
}
</script>

<template>
  <a class="skip-link" href="#main">Skip to main content</a>
  <header class="top">
    <nav>
      <RouterLink to="/" class="brand">Campus Events</RouterLink>
      <RouterLink v-if="isLoggedIn" to="/my-bookings">My bookings<span v-if="totalSeats"> ({{ totalSeats }})</span></RouterLink>
      <RouterLink v-if="isOrganiser" to="/events/new">New event</RouterLink>
    </nav>
    <div class="user">
      <template v-if="isLoggedIn">
        <span>{{ user?.name }}</span>
        <button class="secondary" @click="logout">Log out</button>
      </template>
      <RouterLink v-else to="/login">Log in</RouterLink>
    </div>
  </header>
  <main id="main" tabindex="-1">
    <RouterView />
  </main>
  <NotificationToasts />
</template>

<style scoped>
.skip-link { position: absolute; top: 8px; left: 8px; z-index: 20; padding: 8px 12px; background: white; color: #1b1b1f; transform: translateY(-150%); }
.skip-link:focus { transform: translateY(0); }
.top { background: #1b1b1f; color: white; padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; }
nav { display: flex; gap: 16px; align-items: center; }
nav a, .user a { color: #e5e7eb; text-decoration: none; }
nav a.router-link-exact-active { color: #f7df1e; }
.brand { font-weight: 700; font-size: 1.1rem; }
.user { display: flex; gap: 12px; align-items: center; }
.secondary { background: #374151; }
</style>
