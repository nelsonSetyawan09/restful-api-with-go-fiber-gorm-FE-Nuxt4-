export const useAuthStore = defineStore("useAuth", () => {
  const { user, loggedIn, fetch: fetchSession, clear } = useUserSession();
  let lastSync = 0;
  let inflight: Promise<void> | null = null;

  // "/api/.." in mengarah ke server api
  async function login(payload: LoginPayload) {
    await $fetch("/api/auth/login", { method: "POST", body: payload });
    await fetchSession();
  }

  async function fetchMe() {
    await $fetch("/api/auth/me");
    await fetchSession();
  }

  async function hydrate(minInterval = 10_000) {
    if (!loggedIn.value) return;
    if (inflight) return inflight;
    if (Date.now() - lastSync < minInterval) return;

    inflight = (async () => {
      try {
        await fetchMe();
        lastSync = Date.now();
      } catch (error: any) {
        const status = error?.status ?? error?.statusCode;
        if (status === 401 || status === 403) {
          await clear();
          await navigateTo("/login");
        }
      } finally {
        inflight = null;
      }
    })();

    return inflight;
  }

  async function logout() {
    try {
      await $fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // abaikan: lihat catatan di bawah
    }
    await fetchSession(); // baca ulang sesi → kosong → loggedIn jadi false
    await navigateTo("/login");
  }

  return { user, loggedIn, login, fetchMe, hydrate, logout };
});
