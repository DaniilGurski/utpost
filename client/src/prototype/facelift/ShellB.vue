<!-- PROTOTYPE (#241) Variant B: "Verktyg" – fast sidomeny till vänster, brett innehåll, guider som kortrutnät. -->
<script setup lang="ts">
import { RouterLink } from "vue-router";
import { useShell } from "./useShell";
const { auth, route, logout } = useShell();
</script>

<template>
  <div class="shell-b">
    <aside class="b-side">
      <RouterLink to="/guides" class="b-brand"
        ><span>▲</span> utpost</RouterLink
      >
      <nav class="b-nav">
        <RouterLink to="/guides">🗺️ Guider</RouterLink>
        <RouterLink to="/tours">🥾 Turer</RouterLink>
        <RouterLink v-if="auth.isLoggedIn" :to="{ name: 'new-tour' }"
          >＋ Ny tur</RouterLink
        >
      </nav>
      <div class="b-user">
        <template v-if="auth.user">
          <RouterLink to="/profile" class="b-avatar">
            <span>{{ auth.user.display_name.charAt(0) }}</span>
            {{ auth.user.display_name }}
          </RouterLink>
          <button type="button" class="b-link" @click="logout">Logga ut</button>
        </template>
        <RouterLink
          v-else
          :to="{ name: 'login', query: { redirect: route.fullPath } }"
          >Logga in →</RouterLink
        >
      </div>
    </aside>
    <main class="b-main"><slot /></main>
  </div>
</template>

<style>
html.proto-B body {
  margin: 0;
  background: #f1f5f9;
  color: #0f172a;
  font:
    15px/1.55 "Inter",
    system-ui,
    sans-serif;
}
html.proto-B #app {
  all: unset;
  display: block;
}
.shell-b {
  display: grid;
  grid-template-columns: 15rem 1fr;
  min-height: 100vh;
}
.shell-b a {
  color: inherit;
  text-decoration: none;
  padding: 0;
  transition: none;
}
.shell-b a:hover {
  background: none;
}
.shell-b .b-side {
  position: sticky;
  top: 0;
  height: 100vh;
  box-sizing: border-box;
  background: #0f172a;
  color: #cbd5e1;
  padding: 1.5rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}
.shell-b .b-brand {
  color: #fff;
  font-weight: 700;
  font-size: 1.2rem;
}
.shell-b .b-brand span {
  color: #34d399;
}
.shell-b .b-nav {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  flex: 1;
}
.shell-b .b-nav a {
  padding: 0.55rem 0.75rem;
  border-radius: 8px;
}
.shell-b .b-nav a:hover {
  background: #1e293b;
}
.shell-b .b-nav a.router-link-exact-active {
  background: #1e293b;
  color: #fff;
  box-shadow: inset 3px 0 0 #34d399;
}
.shell-b .b-user {
  border-top: 1px solid #1e293b;
  padding-top: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-size: 0.9rem;
}
.shell-b .b-avatar {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  color: #fff;
}
.shell-b .b-avatar span {
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  background: #34d399;
  color: #0f172a;
  display: grid;
  place-items: center;
  font-weight: 700;
}
.shell-b .b-link {
  background: none;
  border: 0;
  color: #94a3b8;
  text-align: left;
  padding: 0;
  cursor: pointer;
  font: inherit;
}
.shell-b .b-main {
  padding: 2rem 2.5rem 6rem;
  max-width: 72rem;
}
.shell-b h1 {
  font-size: 1.6rem;
  margin: 0 0 1.25rem;
}
.shell-b .b-main input[type="text"],
.shell-b .b-main input[type="email"],
.shell-b .b-main input[type="password"],
.shell-b .b-main input[type="number"],
.shell-b .b-main select,
.shell-b .b-main textarea {
  box-sizing: border-box;
  padding: 0.55rem 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: #fff;
  font: inherit;
  min-width: 18rem;
}
.shell-b .b-main button,
.shell-b .b-main [type="submit"],
.shell-b .b-main > a {
  display: inline-block;
  background: #059669;
  color: #fff;
  border: 0;
  border-radius: 8px;
  padding: 0.5rem 1rem;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  margin-bottom: 1rem;
}
.shell-b .b-main ul {
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  gap: 1rem;
}
.shell-b .b-main ul > li {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 1.1rem 1.2rem;
  transition:
    transform 0.15s,
    box-shadow 0.15s;
}
.shell-b .b-main ul > li:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px -12px #0f172a40;
}
.shell-b .b-main ul h3 {
  margin: 0 0 0.4rem;
  font-size: 1.05rem;
}
.shell-b .b-main ul p {
  margin: 0.25rem 0;
  color: #475569;
  font-size: 0.9rem;
}
.shell-b .b-main ul p:first-of-type {
  display: inline-block;
  background: #ecfdf5;
  color: #047857;
  border-radius: 999px;
  padding: 0.1rem 0.6rem;
  font-size: 0.75rem;
  font-weight: 600;
}
.shell-b table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
}
.shell-b th {
  background: #f8fafc;
  text-align: left;
  font-size: 0.8rem;
  color: #64748b;
  padding: 0.7rem 1rem;
  border-bottom: 1px solid #e2e8f0;
}
.shell-b td {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #f1f5f9;
}
.shell-b td a {
  color: #047857;
  font-weight: 600;
}
.shell-b tbody tr:hover {
  background: #f8fafc;
}
@media (max-width: 760px) {
  .shell-b {
    grid-template-columns: 1fr;
  }
  .shell-b .b-side {
    position: static;
    height: auto;
    flex-direction: row;
    align-items: center;
    flex-wrap: wrap;
  }
  .shell-b .b-nav {
    flex-direction: row;
  }
  .shell-b .b-main {
    padding: 1.25rem;
  }
}
</style>
