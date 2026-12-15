import type { User } from "~/types/user";

interface MeResponse {
  data: User;
}

export const useAuthStore = defineStore("auth", () => {
  const user = ref<User | null>(null);

  const loading = ref(false);
  const initialized = ref(false);

  const isAuthenticated = computed(() => !!user.value);

  const isAdmin = computed(() => user.value?.role === "admin");

  const { $api } = useNuxtApp();

  const getMe = async () => {
    const response = await $api<MeResponse>("/api/auth/me");

    user.value = response.data;

    return response.data;
  };

  const initializeAuth = async () => {
    console.log("[Auth Store] initializeAuth dipanggil");
    if (initialized.value) return;

    loading.value = true;

    try {
      await getMe();
    } catch (error) {
      console.error("Authentication failed:", error);

      user.value = null;
    } finally {
      loading.value = false;
      initialized.value = true;
    }
  };

  const setUser = (data: User) => {
    user.value = data;
  };

  const resetAuth = () => {
    user.value = null;
    initialized.value = false;
  };

  return {
    user,
    loading,
    initialized,
    isAuthenticated,
    isAdmin,
    getMe,
    initializeAuth,
    setUser,
    resetAuth,
  };
});
