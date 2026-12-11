<!-- PROTOTYPE (#241) Variant C: "Fjäll" – mörk skogshero med stor rubrik, innehåll på ett vitt ark som överlappar, serif-typografi. -->
<script setup lang="ts">
import { RouterLink } from "vue-router";
import { useShell } from "./useShell";
const { auth, route, logout } = useShell();
</script>

<template>
  <div class="shell-c">
    <header class="c-hero">
      <div class="c-top">
        <RouterLink to="/guides" class="c-brand">Utpost</RouterLink>
        <nav>
          <RouterLink to="/guides">Guider</RouterLink>
          <RouterLink to="/tours">Turer</RouterLink>
          <template v-if="auth.user">
            <RouterLink to="/profile">{{ auth.user.display_name }}</RouterLink>
            <button type="button" @click="logout">Logga ut</button>
          </template>
          <RouterLink
            v-else
            :to="{ name: 'login', query: { redirect: route.fullPath } }"
            >Logga in</RouterLink
          >
        </nav>
      </div>
      <p class="c-tag">Leder, turer och bilder från fjället.</p>
      <svg
        class="c-ridge"
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 120 L0 70 L140 30 L260 80 L420 10 L560 75 L700 35 L860 90 L1000 20 L1200 70 L1200 120 Z"
          fill="#f5f1e8"
        />
      </svg>
    </header>
    <main class="c-sheet"><slot /></main>
  </div>
</template>

<style>
html.proto-C body {
  margin: 0;
  background: #f5f1e8;
  color: #1f2a24;
  font:
    17px/1.65 Georgia,
    "Iowan Old Style",
    serif;
}
html.proto-C #app {
  all: unset;
  display: block;
}
.shell-c a {
  color: inherit;
  text-decoration: none;
  padding: 0;
  transition: none;
}
.shell-c a:hover {
  background: none;
}
.shell-c .c-hero {
  position: relative;
  background: linear-gradient(160deg, #1f3a2e, #0f241b 70%);
  color: #e8efe9;
  padding: 1.25rem 2rem 6rem;
}
.shell-c .c-top {
  max-width: 64rem;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 1rem;
}
.shell-c .c-brand {
  font-size: 1.6rem;
  font-style: italic;
}
.shell-c .c-top nav {
  display: flex;
  gap: 1.5rem;
  align-items: baseline;
  font:
    600 0.8rem/1 system-ui,
    sans-serif;
  text-transform: uppercase;
  letter-spacing: 0.12em;
}
.shell-c .c-top nav a.router-link-active {
  border-bottom: 2px solid #d4a24c;
  padding-bottom: 0.25rem;
}
.shell-c .c-top button {
  background: none;
  border: 0;
  color: #a7b8ad;
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
  cursor: pointer;
}
.shell-c .c-tag {
  max-width: 64rem;
  margin: 3rem auto 0;
  font-size: 1.1rem;
  color: #a7b8ad;
  font-style: italic;
}
.shell-c .c-ridge {
  position: absolute;
  left: 0;
  bottom: -1px;
  width: 100%;
  height: 5rem;
}
.shell-c .c-sheet {
  max-width: 64rem;
  margin: -2rem auto 6rem;
  padding: 0 2rem;
  position: relative;
}
.shell-c h1 {
  font-size: 3rem;
  line-height: 1.1;
  font-weight: 400;
  margin: 0 0 1.5rem;
  letter-spacing: -0.01em;
}
.shell-c .c-sheet input[type="text"],
.shell-c .c-sheet input[type="email"],
.shell-c .c-sheet input[type="password"],
.shell-c .c-sheet input[type="number"],
.shell-c .c-sheet select,
.shell-c .c-sheet textarea {
  box-sizing: border-box;
  width: 100%;
  max-width: 28rem;
  padding: 0.7rem 0;
  border: 0;
  border-bottom: 2px solid #1f2a24;
  background: transparent;
  font: inherit;
  font-size: 1.2rem;
}
.shell-c .c-sheet input:focus {
  outline: none;
  border-color: #b7832f;
}
.shell-c .c-sheet button,
.shell-c .c-sheet [type="submit"],
.shell-c .c-sheet > a {
  display: inline-block;
  background: #1f3a2e;
  color: #f5f1e8;
  border: 0;
  padding: 0.6rem 1.2rem;
  font:
    600 0.8rem/1 system-ui,
    sans-serif;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  cursor: pointer;
  margin-bottom: 1rem;
}
.shell-c .c-sheet ul {
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(26rem, 1fr));
  gap: 2.5rem 3rem;
  margin-top: 2rem;
}
.shell-c .c-sheet ul > li {
  border-top: 3px solid #1f2a24;
  padding-top: 1rem;
}
.shell-c .c-sheet ul h3 {
  margin: 0 0 0.5rem;
  font-size: 1.7rem;
  font-weight: 400;
  line-height: 1.2;
}
.shell-c .c-sheet ul h3 a:hover {
  color: #b7832f;
}
.shell-c .c-sheet ul p:first-of-type {
  font:
    600 0.72rem/1 system-ui,
    sans-serif;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: #b7832f;
  margin: 0 0 0.75rem;
}
.shell-c .c-sheet ul p {
  color: #4a5a50;
  margin: 0;
}
.shell-c table {
  width: 100%;
  border-collapse: collapse;
}
.shell-c th {
  text-align: left;
  font:
    600 0.72rem/1 system-ui,
    sans-serif;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: #b7832f;
  padding: 0.75rem 0.5rem;
  border-bottom: 3px solid #1f2a24;
}
.shell-c td {
  padding: 1rem 0.5rem;
  border-bottom: 1px solid #d8d0bd;
}
.shell-c td a {
  font-size: 1.15rem;
}
.shell-c td a:hover {
  color: #b7832f;
}
@media (max-width: 600px) {
  .shell-c h1 {
    font-size: 2.2rem;
  }
  .shell-c .c-sheet ul {
    grid-template-columns: 1fr;
  }
}
</style>
