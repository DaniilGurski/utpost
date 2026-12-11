<!--
  PROTOTYPE (#241) – throwaway, släng när en vinnare valts.
  Fråga: hur ska en minimal facelift av Utpost se ut?
  Tre app-övergripande varianter, växlas med ?variant= på alla befintliga routes
  (0 = nuvarande utseende). Vyerna, datan och auth är orörda; bara skalet
  (header/nav/layout) och ett tema-stylesheet byts.
-->
<script setup lang="ts">
import { computed, watch, watchEffect } from "vue";
import { RouterView, useRoute, useRouter } from "vue-router";
import PrimaryHeader from "../../components/PrimaryHeader.vue";
import PrototypeSwitcher from "../../components/PrototypeSwitcher.vue";
import ShellA from "./ShellA.vue";
import ShellB from "./ShellB.vue";
import ShellC from "./ShellC.vue";

const VARIANTS = [
  { key: "0", name: "Nuvarande" },
  { key: "A", name: "Lugn topbar" },
  { key: "B", name: "Sidomeny" },
  { key: "C", name: "Fjäll-hero" },
];
const STORE = "proto-facelift-variant";

const route = useRoute();
const router = useRouter();

const variant = computed(() => {
  const q = route.query.variant;
  const v = typeof q === "string" ? q : sessionStorage.getItem(STORE);
  return VARIANTS.some((x) => x.key === v) ? (v as string) : "A";
});

// RouterLinks i vyerna tappar ?variant – lägg tillbaka det så valet följer med.
watch(
  () => route.fullPath,
  () => {
    if (route.query.variant !== variant.value) {
      router.replace({ query: { ...route.query, variant: variant.value } });
    }
  },
  { immediate: true },
);

watchEffect(() => {
  sessionStorage.setItem(STORE, variant.value);
  const html = document.documentElement;
  VARIANTS.forEach((v) => html.classList.remove(`proto-${v.key}`));
  html.classList.add(`proto-${variant.value}`);
  console.info("[prototype #241] variant:", variant.value, route.fullPath);
});

const choose = (key: string) =>
  router.replace({ query: { ...route.query, variant: key } });
</script>

<template>
  <ShellA v-if="variant === 'A'"><RouterView /></ShellA>
  <ShellB v-else-if="variant === 'B'"><RouterView /></ShellB>
  <ShellC v-else-if="variant === 'C'"><RouterView /></ShellC>
  <template v-else>
    <PrimaryHeader />
    <RouterView />
  </template>

  <PrototypeSwitcher :variants="VARIANTS" :current="variant" @change="choose" />
</template>
