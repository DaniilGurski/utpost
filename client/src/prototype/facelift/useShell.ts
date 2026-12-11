// PROTOTYPE (#241) – delad header-logik för facelift-varianterna. Släng när en vinnare valts.
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "../../stores/auth";

export function useShell() {
  const auth = useAuthStore();
  const route = useRoute();
  const router = useRouter();

  const logout = () => {
    auth.logout();
    if (route.meta.requiresAuth) router.push({ name: "guides" });
  };

  return { auth, route, logout };
}
