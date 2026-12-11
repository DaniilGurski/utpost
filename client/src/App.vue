<script setup lang="ts">
import { RouterView } from "vue-router";
import PrimaryHeader from "./components/PrimaryHeader.vue";
</script>

<template>
  <PrimaryHeader />

  <div class="page">
    <RouterView />
  </div>
</template>

<style scoped>
/* #241: one narrow reading column for every view */
.page {
  max-width: var(--column);
  margin: 0 auto;
  padding: 2.5rem 1.25rem 6rem;
}
</style>
