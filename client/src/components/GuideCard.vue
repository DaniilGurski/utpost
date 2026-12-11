<script setup lang="ts">
import { RouterLink } from "vue-router";

export interface GuideCardGuide {
  slug: string;
  title: string;
  region: string;
  difficulty: string;
  lengthKm: number;
  /** #199: ren text, kortad i API:et. null när texten inte gick att hämta ur CMS:et */
  excerpt?: string | null;
}

const props = defineProps<{ guide: GuideCardGuide }>();
</script>

<template>
  <div>
    <h3>
      <RouterLink :to="{ name: 'guide', params: { slug: props.guide.slug } }">{{
        props.guide.title
      }}</RouterLink>
    </h3>
    <p class="meta">
      {{ props.guide.region }} · {{ props.guide.difficulty }} ·
      {{ props.guide.lengthKm }} km
    </p>
    <p v-if="props.guide.excerpt" class="excerpt">{{ props.guide.excerpt }}</p>
  </div>
</template>

<style scoped>
h3 {
  margin: 0 0 0.2rem;
  font-size: 1.15rem;
}

h3 a {
  color: var(--color-text);
}

h3 a:hover {
  color: var(--color-accent);
}

p {
  margin: 0.2rem 0;
}

.meta {
  color: var(--color-subtle);
  font-size: 0.85rem;
}

.excerpt {
  color: var(--color-muted);
}
</style>
