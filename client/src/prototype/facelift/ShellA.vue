<!-- PROTOTYPE (#241) Variant A: "Lugn" – sticky topbar, smal läskolumn, guider som lista med avdelare. -->
<script setup lang="ts">
import { RouterLink } from "vue-router";
import { useShell } from "./useShell";
const { auth, route, logout } = useShell();
</script>

<template>
  <div class="shell-a">
    <header class="a-bar">
      <div class="a-bar-inner">
        <RouterLink to="/guides" class="a-brand">utpost</RouterLink>
        <nav class="a-nav">
          <RouterLink to="/guides">Guider</RouterLink>
          <RouterLink to="/tours">Turer</RouterLink>
        </nav>
        <div class="a-user">
          <template v-if="auth.user">
            <RouterLink to="/profile">{{ auth.user.display_name }}</RouterLink>
            <button type="button" class="a-ghost" @click="logout">
              Logga ut
            </button>
          </template>
          <RouterLink
            v-else
            class="a-btn"
            :to="{ name: 'login', query: { redirect: route.fullPath } }"
            >Logga in</RouterLink
          >
        </div>
      </div>
    </header>
    <main class="a-main"><slot /></main>
  </div>
</template>

<style>
html.proto-A body {
  background: #fafaf9;
  color: #1c1917;
  font:
    16px/1.6 system-ui,
    -apple-system,
    "Segoe UI",
    sans-serif;
  margin: 0;
}
html.proto-A #app {
  all: unset;
  display: block;
}
.shell-a .a-bar {
  position: sticky;
  top: 0;
  z-index: 10;
  background: rgba(250, 250, 249, 0.85);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid #e7e5e4;
}
.shell-a .a-bar-inner {
  max-width: 46rem;
  margin: 0 auto;
  padding: 0.75rem 1.25rem;
  display: flex;
  align-items: center;
  gap: 2rem;
}
.shell-a .a-brand {
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #166534;
  font-size: 1.15rem;
}
.shell-a .a-nav {
  display: flex;
  gap: 1.25rem;
  flex: 1;
}
.shell-a a {
  color: inherit;
  text-decoration: none;
  padding: 0;
  transition: none;
}
.shell-a a:hover {
  background: none;
  color: #166534;
}
.shell-a .a-nav a.router-link-active {
  color: #166534;
  font-weight: 600;
}
.shell-a .a-user {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.9rem;
}
.shell-a .a-btn,
.shell-a button,
.shell-a [type="submit"] {
  background: #166534;
  color: #fff;
  border: 0;
  border-radius: 6px;
  padding: 0.45rem 0.9rem;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.shell-a .a-btn:hover {
  color: #fff;
  background: #14532d;
}
.shell-a .a-ghost {
  background: none;
  color: #57534e;
  padding: 0;
  font-weight: 400;
}
.shell-a .a-main {
  max-width: 46rem;
  margin: 0 auto;
  padding: 2.5rem 1.25rem 6rem;
}
.shell-a h1 {
  font-size: 2rem;
  letter-spacing: -0.03em;
  margin: 0 0 1.5rem;
}
.shell-a .a-main > a,
.shell-a .a-main > * > a:not(h3 a) {
  color: #166534;
  font-weight: 600;
}
.shell-a input[type="text"],
.shell-a input[type="email"],
.shell-a input[type="password"],
.shell-a input[type="number"],
.shell-a select,
.shell-a textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 0.65rem 0.8rem;
  border: 1px solid #d6d3d1;
  border-radius: 8px;
  background: #fff;
  font: inherit;
}
.shell-a input:focus {
  outline: 2px solid #16653455;
  border-color: #166534;
}
.shell-a ul {
  list-style: none;
  padding: 0;
  margin: 1rem 0;
  border-top: 1px solid #e7e5e4;
}
.shell-a ul > li {
  border-bottom: 1px solid #e7e5e4;
  padding: 1.1rem 0;
}
.shell-a ul h3 {
  margin: 0 0 0.2rem;
  font-size: 1.15rem;
}
.shell-a ul h3 a:hover {
  color: #166534;
}
.shell-a ul p {
  margin: 0.2rem 0;
  color: #57534e;
}
.shell-a ul p:first-of-type {
  font-size: 0.85rem;
  color: #78716c;
}
.shell-a table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.95rem;
}
.shell-a th {
  text-align: left;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #78716c;
  font-weight: 600;
  padding: 0.5rem 0.5rem;
  border-bottom: 1px solid #d6d3d1;
}
.shell-a td {
  padding: 0.75rem 0.5rem;
  border-bottom: 1px solid #e7e5e4;
}
.shell-a td a {
  font-weight: 600;
}
</style>
