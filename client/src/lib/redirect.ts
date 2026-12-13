import type { LocationQuery } from "vue-router";

// After login or registration: back to where the user was going
// (?redirect=/tour/1/upload), else the start page. Only relative paths:
// a "redirect" pointing at another site is ignored (open redirect).
export const safeRedirect = (query: LocationQuery) => {
  const redirect = query.redirect;
  return typeof redirect === "string" &&
    redirect.startsWith("/") &&
    !redirect.startsWith("//")
    ? redirect
    : "/";
};
