/* app/plugins/api.ts */
import type { FetchRequest } from "ofetch";

export default defineNuxtPlugin(() => {
  const { clear } = useUserSession();

  // sesi tidak bisa dipulihkan: bersihkan state client lalu ke halaman login
  const toLogin = async () => {
    await clear();
    if (useRoute().path !== "/login") await navigateTo("/login");
  };

  const call = async <T>(
    request: FetchRequest,
    options: Record<string, any>,
    retried: boolean,
  ): Promise<T> => {
    try {
      return await $fetch<T>(request, options);
    } catch (error: any) {
      const status = error.status ?? error.statusCode;

      // role admin dicabut: langsung logout, tanpa retry
      if (status === 403 && error.data?.data?.code === "NOT_ADMIN") {
        await toLogin();
        throw error;
      }

      // mesti disamakan di BE kalau statusnya 401
      if (status === 401) {
        if (!retried) return call<T>(request, options, true);
        await toLogin();
      }

      throw error;
    }
  };

  const api = <T>(
    request: FetchRequest,
    options: Record<string, any> = {},
  ): Promise<T> => call<T>(request, options, false);

  return { provide: { api } };
});
