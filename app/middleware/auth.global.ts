export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useAuthStore();

  console.log("[Middleware] initialized:", authStore.initialized);

  if (!authStore.initialized) {
    await authStore.initializeAuth();
  }

  console.log("[Middleware] authenticated:", authStore.isAuthenticated);

  const publicPages = ["/login", "/register"];
  const isPublicPage = publicPages.includes(to.path);

  if (!authStore.isAuthenticated && !isPublicPage) {
    return navigateTo("/login");
  }

  if (authStore.isAuthenticated && isPublicPage) {
    return navigateTo("/");
  }
});
