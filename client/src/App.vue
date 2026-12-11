<script setup lang="ts">
import { defineAsyncComponent } from "vue";
import { RouterView } from "vue-router";
import PrimaryHeader from "./components/PrimaryHeader.vue";

// PROTOTYPE (#241): facelift-varianter, bara i dev. Släng innan merge till main.
const FaceliftPrototype = import.meta.env.DEV
  ? defineAsyncComponent(
      () => import("./prototype/facelift/FaceliftPrototype.vue"),
    )
  : null;
</script>

<template>
  <FaceliftPrototype v-if="FaceliftPrototype" />
  <template v-else>
    <PrimaryHeader />

    <RouterView />
  </template>
</template>

<style scoped></style>
