<script setup lang="ts">
import { computed, onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";

type Guide = {
  id: number;
  slug: string;
  title: string;
  region: string;
  difficulty: string;
  length_km: number;
  body_html: string;
  hero_image: string | null;
  published: boolean;
  author_id: number | null;
  updated_at: string;
};

type Tour = {
  id: number;
  user_id: number;
  guide_id: number | null;
  title: string;
  started_at: string;
  distance_m: number;
  notes: string | null;
};

// Body som skickas till servern. userId skickas INTE härifrån –
// servern tar den från sessionen och anropar sedan createTour.
type CreateTourBody = {
  guideId: number | null;
  title: string;
  startedAt: string; // ISO 8601 i UTC
  distanceM: number; // heltal, meter
  notes: string | null;
};

const router = useRouter();
const route = useRoute();

// Nuvarande lokal tid i formatet som <input type="datetime-local"> vill ha
function nowForDatetimeLocal(): string {
  const d = new Date();
  d.setSeconds(0, 0);
  const offsetMs = d.getTimezoneOffset() * 60_000;
  return new Date(d.getTime() - offsetMs).toISOString().slice(0, 16);
}

const form = reactive({
  title: "",
  startedAt: nowForDatetimeLocal(),
  distanceKm: null as number | null,
  guideId: null as number | null,
  notes: "",
});

// Gör det möjligt att länka hit från en guide: /tours/new?guide=12
const guideFromQuery = Number(route.query.guide);
if (Number.isInteger(guideFromQuery) && guideFromQuery > 0) {
  form.guideId = guideFromQuery;
}

const guides = ref<Guide[]>([]);
const guidesLoading = ref(true);
const guidesError = ref<string | null>(null);

const submitting = ref(false);
const submitError = ref<string | null>(null);
const touched = reactive({ title: false, startedAt: false, distanceKm: false });

const errors = computed(() => {
  const e: Partial<Record<"title" | "startedAt" | "distanceKm", string>> = {};

  const title = form.title.trim();
  if (!title) e.title = "Ge turen en titel.";
  else if (title.length > 200) e.title = "Titeln får vara högst 200 tecken.";

  if (!form.startedAt) {
    e.startedAt = "Ange när turen startade.";
  } else {
    const started = new Date(form.startedAt);
    if (Number.isNaN(started.getTime())) e.startedAt = "Ogiltigt datum.";
    else if (started.getTime() > Date.now() + 60_000)
      e.startedAt = "Starttiden kan inte ligga i framtiden.";
  }

  if (form.distanceKm === null || Number.isNaN(form.distanceKm)) {
    e.distanceKm = "Ange distansen.";
  } else if (form.distanceKm <= 0) {
    e.distanceKm = "Distansen måste vara större än 0.";
  } else if (form.distanceKm > 1000) {
    e.distanceKm = "Distansen verkar orimligt lång (max 1000 km).";
  }

  return e;
});

const isValid = computed(() => Object.keys(errors.value).length === 0);

const selectedGuide = computed(
  () => guides.value.find((g) => g.id === form.guideId) ?? null,
);

function formatKm(km: number): string {
  return km.toLocaleString("sv-SE", { maximumFractionDigits: 1 });
}

function useGuideLength() {
  if (selectedGuide.value) form.distanceKm = selectedGuide.value.length_km;
}

function goToLogin() {
  router.replace({ path: "/login", query: { redirect: route.fullPath } });
}

async function loadGuides() {
  guidesLoading.value = true;
  guidesError.value = null;
  try {
    const res = await fetch("/api/guides?published=true", {
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data: Guide[] = await res.json();
    guides.value = data
      .filter((g) => g.published)
      .sort((a, b) => a.title.localeCompare(b.title, "sv"));
  } catch {
    guidesError.value =
      "Kunde inte hämta guider. Du kan fortfarande spara turen utan guide.";
  } finally {
    guidesLoading.value = false;
  }
}

async function onSubmit() {
  touched.title = touched.startedAt = touched.distanceKm = true;
  if (!isValid.value || submitting.value) return;

  submitting.value = true;
  submitError.value = null;

  const notes = form.notes.trim();
  const body: CreateTourBody = {
    guideId: form.guideId,
    title: form.title.trim(),
    // datetime-local tolkas som lokal tid → skickas som UTC
    startedAt: new Date(form.startedAt).toISOString(),
    distanceM: Math.round((form.distanceKm as number) * 1000),
    notes: notes === "" ? null : notes,
  };

  try {
    const res = await fetch("/api/tours", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });

    if (res.status === 401) {
      goToLogin();
      return;
    }
    if (!res.ok) {
      const payload = await res.json().catch(() => null);
      throw new Error(
        payload?.message ?? "Turen kunde inte sparas. Försök igen.",
      );
    }

    const tour: Tour = await res.json();
    await router.push({ name: "tour", params: { id: String(tour.id) } });
  } catch (err) {
    submitError.value =
      err instanceof Error ? err.message : "Något gick fel. Försök igen.";
  } finally {
    submitting.value = false;
  }
}

onMounted(loadGuides);
</script>

<template>
  <main class="new-tour">
    <h1>Logga en ny tur</h1>

    <form novalidate @submit.prevent="onSubmit">
      <div class="field">
        <label for="tour-title">Titel</label>
        <input
          id="tour-title"
          v-model="form.title"
          type="text"
          maxlength="200"
          autocomplete="off"
          placeholder="T.ex. Morgontur runt Tyresta"
          :aria-invalid="touched.title && !!errors.title"
          aria-describedby="tour-title-error"
          @blur="touched.title = true"
        />
        <p
          v-if="touched.title && errors.title"
          id="tour-title-error"
          class="error"
        >
          {{ errors.title }}
        </p>
      </div>

      <div class="field">
        <label for="tour-started">Startade</label>
        <input
          id="tour-started"
          v-model="form.startedAt"
          type="datetime-local"
          :max="nowForDatetimeLocal()"
          :aria-invalid="touched.startedAt && !!errors.startedAt"
          aria-describedby="tour-started-error"
          @blur="touched.startedAt = true"
        />
        <p
          v-if="touched.startedAt && errors.startedAt"
          id="tour-started-error"
          class="error"
        >
          {{ errors.startedAt }}
        </p>
      </div>

      <div class="field">
        <label for="tour-guide"
          >Guide <span class="optional">(valfritt)</span></label
        >
        <select
          id="tour-guide"
          v-model="form.guideId"
          :disabled="guidesLoading"
        >
          <option :value="null">
            {{ guidesLoading ? "Hämtar guider…" : "Ingen guide" }}
          </option>
          <option v-for="guide in guides" :key="guide.id" :value="guide.id">
            {{ guide.title }} – {{ guide.region }} ({{
              formatKm(guide.length_km)
            }}
            km)
          </option>
        </select>
        <p v-if="guidesError" class="hint">{{ guidesError }}</p>
      </div>

      <div class="field">
        <label for="tour-distance">Distans (km)</label>
        <div class="row">
          <input
            id="tour-distance"
            v-model.number="form.distanceKm"
            type="number"
            inputmode="decimal"
            min="0"
            step="0.1"
            :aria-invalid="touched.distanceKm && !!errors.distanceKm"
            aria-describedby="tour-distance-error"
            @blur="touched.distanceKm = true"
          />
          <button
            v-if="selectedGuide"
            type="button"
            class="secondary"
            @click="useGuideLength"
          >
            Använd guidens längd ({{ formatKm(selectedGuide.length_km) }} km)
          </button>
        </div>
        <p
          v-if="touched.distanceKm && errors.distanceKm"
          id="tour-distance-error"
          class="error"
        >
          {{ errors.distanceKm }}
        </p>
      </div>

      <div class="field">
        <label for="tour-notes"
          >Anteckningar <span class="optional">(valfritt)</span></label
        >
        <textarea
          id="tour-notes"
          v-model="form.notes"
          rows="5"
          placeholder="Väder, terräng, vad du såg…"
        />
      </div>

      <p v-if="submitError" class="error" role="alert">{{ submitError }}</p>

      <div class="actions">
        <button
          type="button"
          class="secondary"
          :disabled="submitting"
          @click="router.back()"
        >
          Avbryt
        </button>
        <button type="submit" :disabled="submitting">
          {{ submitting ? "Sparar…" : "Spara tur" }}
        </button>
      </div>
    </form>
  </main>
</template>

<style scoped>
.new-tour {
  max-width: 40rem;
  margin: 0 auto;
  padding: 2rem 1rem;
}

form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

label {
  font-weight: 600;
}

.optional {
  font-weight: 400;
  color: #6b7280;
}

input,
select,
textarea {
  font: inherit;
  padding: 0.55rem 0.7rem;
  border: 1px solid #c7ccd1;
  border-radius: 6px;
}

input[aria-invalid="true"] {
  border-color: #b42318;
}

.row {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.row input {
  flex: 1 1 8rem;
}

.error {
  margin: 0;
  color: #b42318;
  font-size: 0.9rem;
}

.hint {
  margin: 0;
  color: #6b7280;
  font-size: 0.9rem;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

button {
  font: inherit;
  padding: 0.6rem 1.1rem;
  border-radius: 6px;
  border: 1px solid #2f6f4f;
  background: #2f6f4f;
  color: #fff;
  cursor: pointer;
}

button.secondary {
  background: transparent;
  color: #2f6f4f;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
