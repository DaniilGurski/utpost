import { createRouter, createWebHistory } from "vue-router";
// M10: GuidesView är startsidan och har LCP-elementet, så den laddas direkt.
// Övriga vyer är lazy: varje vy blir en egen chunk som hämtas först när någon går dit.
import GuidesView from "../views/GuidesView.vue";
import { useAuthStore } from "../stores/auth";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      redirect: { name: "guides" },
    },
    {
      path: "/login",
      name: "login",
      component: () => import("../views/LoginView.vue"),
    },
    {
      path: "/register",
      name: "register",
      component: () => import("../views/RegisterView.vue"),
    },
    {
      path: "/guides",
      name: "guides",
      component: GuidesView,
    },
    {
      path: "/guide/:slug",
      name: "guide",
      props: true,
      component: () => import("../views/GuideDetailView.vue"),
    },
    {
      path: "/tours",
      name: "tours",
      component: () => import("../views/ToursView.vue"),
    },
    {
      path: "/tours/new",
      name: "new-tour",
      component: () => import("../views/NewTourView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/tour/:id",
      name: "tour",
      props: true,
      component: () => import("../views/TourDetailView.vue"),
    },
    {
      path: "/tour/:id/upload",
      name: "upload",
      props: true,
      component: () => import("../views/PhotoUploadView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/profile",
      name: "profile",
      component: () => import("../views/ProfileView.vue"),
      meta: { requiresAuth: true },
    },
  ],
});

// M8: the guard is UX, not security. Logged-out users don't get a view that
// would fail anyway. The protection is the API's 401: bypassing the guard
// still gets no data.
router.beforeEach((to) => {
  const auth = useAuthStore();

  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return { name: "login", query: { redirect: to.fullPath } };
  }

  if (auth.isLoggedIn && (to.name === "login" || to.name === "register")) {
    return { name: "guides" };
  }
});

export default router;
