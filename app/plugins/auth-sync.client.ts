export default defineNuxtPlugin((nuxtApp) => {
  const auth = useAuthStore();
  const router = useRouter();
  const visibility = useDocumentVisibility();

  // 1) saat aplikasi selesai dimuat
  nuxtApp.hook("app:mounted", () => auth.hydrate());

  // saat tab aktif lagi
  watch(visibility, (state) => {
    if (state === "visible") auth.hydrate();
  });
});
