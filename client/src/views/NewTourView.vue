<script setup lang="ts">
import { computed, nextTick, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useMutation, useQuery } from "@urql/vue";
import { graphql } from "../gql";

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
  // GraphQL-id är strängar
  guideId: null as string | null,
  notes: "",
});

// Gör det möjligt att länka hit från en guide: /tours/new?guide=12
if (typeof route.query.guide === "string" && route.query.guide !== "") {
  form.guideId = route.query.guide;
}

const {
  data: guidesData,
  fetching: guidesLoading,
  error: guidesQueryError,
} = useQuery({
  query: graphql(`
    query GuidesForNewTour {
      guides {
        id
        title
        region
        lengthKm
        published
      }
    }
  `),
});

// guides ger även opublicerade guider (listGuides har ingen where), så
// filtret behövs här
const guides = computed(() =>
  (guidesData.value?.guides ?? [])
    .filter((g) => g.published)
    .sort((a, b) => a.title.localeCompare(b.title, "sv")),
);
const guidesError = computed(() =>
  guidesQueryError.value
    ? "Kunde inte hämta guider. Du kan fortfarande spara turen utan guide."
    : null,
);

const { executeMutation: createTour } = useMutation(
  graphql(`
    mutation CreateTour($tour: CreateTourInput!) {
      createTour(tour: $tour) {
        id
      }
    }
  `),
);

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

const fieldIds = {
  title: "tour-title",
  startedAt: "tour-started",
  distanceKm: "tour-distance",
} as const;

// aria-describedby bara när felet finns: ett id som saknas i DOM:en pekar på ingenting
function describedBy(field: keyof typeof fieldIds) {
  return touched[field] && errors.value[field]
    ? `${fieldIds[field]}-error`
    : undefined;
}

function formatKm(km: number): string {
  return km.toLocaleString("sv-SE", { maximumFractionDigits: 1 });
}

function useGuideLength() {
  if (selectedGuide.value) form.distanceKm = selectedGuide.value.lengthKm;
}

async function onSubmit() {
  touched.title = touched.startedAt = touched.distanceKm = true;
  if (submitting.value) return;
  if (!isValid.value) {
    // Med tangentbord: hamna i första felaktiga fältet, där felet läses upp
    const first = (["title", "startedAt", "distanceKm"] as const).find(
      (field) => errors.value[field],
    );
    // Vänta tills felmeddelandet finns, så att det läses upp tillsammans med fältet
    await nextTick();
    if (first) document.getElementById(fieldIds[first])?.focus();
    return;
  }

  submitting.value = true;
  submitError.value = null;

  const notes = form.notes.trim();
  const result = await createTour({
    tour: {
      guideId: form.guideId,
      title: form.title.trim(),
      // datetime-local tolkas som lokal tid → skickas som UTC
      startedAt: new Date(form.startedAt).toISOString(),
      distanceM: Math.round((form.distanceKm as number) * 1000),
      notes: notes === "" ? null : notes,
    },
  });
  submitting.value = false;

  // Vakten i routern är UX. Skyddet är API:ets UNAUTHENTICATED, t.ex. om
  // token gått ut medan formuläret var öppet: då till inloggningen och tillbaka hit.
  const unauthenticated = result.error?.graphQLErrors.some(
    (e) => e.extensions?.code === "UNAUTHENTICATED",
  );
  if (unauthenticated) {
    await router.replace({
      name: "login",
      query: { redirect: route.fullPath },
    });
    return;
  }

  if (result.error || !result.data) {
    submitError.value =
      result.error?.message ?? "Turen kunde inte sparas. Försök igen.";
    return;
  }

  await router.push({
    name: "tour",
    params: { id: result.data.createTour.id },
  });
}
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
          :aria-describedby="describedBy('title')"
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
          :aria-describedby="describedBy('startedAt')"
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
        <!-- Samma ordning som våra vyer: fel, laddar, tomt, innehåll.
             Turen går att spara utan guide i alla fyra lägena. -->
        <p v-if="guidesError" class="hint">{{ guidesError }}</p>
        <p v-else-if="guidesLoading || !guidesData">Laddar...</p>
        <p v-else-if="guides.length === 0">
          Det finns inga publicerade guider att välja.
        </p>
        <template v-else>
          <label for="tour-guide"
            >Guide <span class="optional">(valfritt)</span></label
          >
          <select id="tour-guide" v-model="form.guideId">
            <option :value="null">Ingen guide</option>
            <option v-for="guide in guides" :key="guide.id" :value="guide.id">
              {{ guide.title }} – {{ guide.region }} ({{
                formatKm(guide.lengthKm)
              }}
              km)
            </option>
          </select>
        </template>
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
            :aria-describedby="describedBy('distanceKm')"
            @blur="touched.distanceKm = true"
          />
          <button
            v-if="selectedGuide"
            type="button"
            class="secondary"
            @click="useGuideLength"
          >
            Använd guidens längd ({{ formatKm(selectedGuide.lengthKm) }} km)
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
        <!-- Inte router.back(): efter inloggningen är föregående sida /login,
             och kommer man via en länk utifrån lämnar back() Utpost -->
        <RouterLink :to="{ name: 'tours' }">Avbryt</RouterLink>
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
