const publicRoutes = ["/login"];

export default defineNuxtRouteMiddleware((to) => {
  const { loggedIn, user } = useUserSession();
  const isPublic = publicRoutes.includes(to.path);

  // belum login → hanya boleh ke halaman publik
  if (!loggedIn.value) return isPublic ? undefined : navigateTo("/login");

  // sudah login tapi bukan admin → paksa ke /login
  if (!isAdmin(user.value)) return isPublic ? undefined : navigateTo("/login");

  // admin yang membuka /login → ke beranda
  if (to.path === "/login") return navigateTo("/");
});
