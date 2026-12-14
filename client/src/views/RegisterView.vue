<script setup lang="ts">
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { safeRedirect } from "../lib/redirect";
import { useAuthStore } from "../stores/auth";

// M12 (#18): POST /api/auth/register has existed since M8, this is its view.
// The API validates (registerSchema in api/src/lib/schemas.js); the attributes
// below mirror those rules so the browser stops the obvious mistakes first.
const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

const displayName = ref("");
const email = ref("");
const password = ref("");
const error = ref("");
const busy = ref(false);

const onSubmit = async () => {
  error.value = "";
  busy.value = true;
  const result = await auth.register(
    email.value,
    password.value,
    displayName.value.trim(),
  );
  busy.value = false;

  if (!result.ok) {
    error.value = result.error.message;
    return;
  }

  router.push(safeRedirect(route.query));
};
</script>

<template>
  <div class="register">
    <h1>Skapa konto</h1>
    <form @submit.prevent="onSubmit">
      <label>
        Namn
        <input
          v-model="displayName"
          type="text"
          autocomplete="name"
          maxlength="80"
          required
        />
      </label>
      <label>
        E-post
        <input
          v-model="email"
          type="email"
          autocomplete="email"
          maxlength="254"
          required
        />
      </label>
      <label>
        Lösenord
        <input
          v-model="password"
          type="password"
          autocomplete="new-password"
          minlength="8"
          maxlength="200"
          aria-describedby="password-hint"
          required
        />
      </label>
      <p id="password-hint" class="hint">Minst 8 tecken.</p>
      <p v-if="error" role="alert">{{ error }}</p>
      <button type="submit" :disabled="busy">Skapa konto</button>
    </form>
    <p class="switch">
      Har du redan ett konto?
      <RouterLink :to="{ name: 'login', query: route.query }"
        >Logga in</RouterLink
      >
    </p>
  </div>
</template>

<style scoped>
.register {
  max-width: 360px;
}
label {
  display: block;
  margin: 12px 0;
}
input {
  display: block;
  width: 100%;
  padding: 8px;
  margin-top: 4px;
}
.hint {
  margin-top: -8px;
  font-size: 0.9rem;
  color: var(--color-muted);
}
.switch {
  margin-top: 16px;
}
</style>
