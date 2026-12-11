<script setup lang="ts">
import { RouterLink, useRoute, useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

const handleLogout = () => {
  auth.logout();

  // Leave a protected view, the data on it is no longer ours to show
  if (route.meta.requiresAuth) {
    router.push({ name: "guides" });
  }
};
</script>

<template>
  <header class="primary-header">
    <div class="inner">
      <RouterLink to="/guides" class="brand">utpost</RouterLink>
      <nav>
        <RouterLink to="/guides">Guider</RouterLink>
        <RouterLink to="/tours">Turer</RouterLink>
      </nav>
      <div v-if="auth.user" class="user">
        <RouterLink to="/profile">{{ auth.user.display_name }}</RouterLink>
        <button type="button" class="ghost" @click="handleLogout">
          Logga ut
        </button>
      </div>
      <RouterLink
        v-else
        class="login"
        :to="{ name: 'login', query: { redirect: route.fullPath } }"
      >
        Logga in
      </RouterLink>
    </div>
  </header>
</template>

<style scoped>
/* #241: sticky, translucent top bar aligned with the page column */
.primary-header {
  position: sticky;
  top: 0;
  z-index: 10;
  background: color-mix(in srgb, var(--color-bg) 85%, transparent);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--color-border);
}

.inner {
  max-width: var(--column-width);
  margin: 0 auto;
  padding: 0.75rem 1.25rem;
  display: flex;
  align-items: center;
  gap: 2rem;
}

a {
  color: inherit;
}

a:hover {
  color: var(--color-accent);
  text-decoration: none;
}

.brand {
  color: var(--color-accent);
  font-size: 1.15rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

nav {
  display: flex;
  flex: 1;
  gap: 1.25rem;
}

nav a.router-link-active {
  color: var(--color-accent);
  font-weight: 600;
}

.user {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.9rem;
}

.ghost {
  padding: 0;
  background: none;
  color: var(--color-muted);
  font-weight: 400;
}

.ghost:hover {
  background: none;
  color: var(--color-text);
}

.login {
  padding: 0.45rem 0.9rem;
  border-radius: var(--radius);
  background: var(--color-accent);
  color: var(--color-on-accent);
  font-size: 0.9rem;
  font-weight: 600;
}

.login:hover {
  background: var(--color-accent-hover);
  color: var(--color-on-accent);
}
</style>
