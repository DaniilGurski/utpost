<!-- PROTOTYPE-verktyg: flytande variantväljare. Renderas bara i dev (import.meta.env.DEV). -->
<script setup lang="ts">
import { computed, onMounted, onUnmounted } from "vue";

const props = defineProps<{
  variants: { key: string; name: string }[];
  current: string;
}>();
const emit = defineEmits<{ change: [key: string] }>();

const index = computed(() =>
  Math.max(
    0,
    props.variants.findIndex((v) => v.key === props.current),
  ),
);
const label = computed(() => {
  const v = props.variants[index.value];
  return v ? `${v.key} (${v.name})` : props.current;
});

const step = (delta: number) => {
  const n = props.variants.length;
  const next = props.variants[(index.value + delta + n) % n];
  if (next) emit("change", next.key);
};

const onKey = (e: KeyboardEvent) => {
  const t = e.target as HTMLElement | null;
  if (t && (t.closest("input, textarea, select") || t.isContentEditable))
    return;
  if (e.key === "ArrowLeft") step(-1);
  if (e.key === "ArrowRight") step(1);
};
onMounted(() => window.addEventListener("keydown", onKey));
onUnmounted(() => window.removeEventListener("keydown", onKey));
</script>

<template>
  <div class="proto-switcher" role="toolbar" aria-label="Prototypvarianter">
    <button type="button" aria-label="Föregående variant" @click="step(-1)">
      ←
    </button>
    <span>{{ label }}</span>
    <button type="button" aria-label="Nästa variant" @click="step(1)">→</button>
  </div>
</template>

<style scoped>
.proto-switcher {
  position: fixed;
  bottom: 1rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 9999;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  background: #ff2d75;
  color: #fff;
  border-radius: 999px;
  padding: 0.35rem 0.5rem;
  font:
    600 13px/1 ui-monospace,
    monospace;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35);
}
.proto-switcher button {
  all: unset;
  cursor: pointer;
  width: 1.8rem;
  height: 1.8rem;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: rgba(0, 0, 0, 0.2);
}
.proto-switcher button:hover {
  background: rgba(0, 0, 0, 0.4);
}
.proto-switcher span {
  min-width: 9rem;
  text-align: center;
}
</style>
