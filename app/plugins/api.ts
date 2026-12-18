import type { FetchRequest } from "ofetch";
import { appendResponseHeader } from "h3";

export default defineNuxtPlugin(() => {
  const requestFetch = import.meta.server ? useRequestFetch() : $fetch;
  const event = import.meta.server ? useRequestEvent() : undefined;
  const router = useRouter();
  const { clear } = useUserSession();

  const forwardSetCookie = (ctx: any) => {
    if (!import.meta.server || !event) return;
    const headers = ctx.response?.headers;
    if (!headers) return;

    const cookies = headers.getSetCookie?.() ?? [];
    if (cookies.length > 0) {
      for (const cookie of cookies) {
        appendResponseHeader(event, "set-cookie", cookie);
      }
    } else {
      const cookie = headers.get("set-cookie");
      if (cookie) appendResponseHeader(event, "set-cookie", cookie);
    }
  };

  const withCookieForwarding = (options: Record<string, any> = {}) => {
    const { onResponse, onResponseError } = options;
    return {
      ...options,
      onResponse: async (ctx: any) => {
        forwardSetCookie(ctx);
        if (typeof onResponse === "function") await onResponse(ctx);
      },
      onResponseError: async (ctx: any) => {
        forwardSetCookie(ctx);
        if (typeof onResponseError === "function") await onResponseError(ctx);
      },
    };
  };

  const authEndpoints = ["/auth/login", "/auth/refresh", "/auth/logout"];

  const api = async <T>(
    request: FetchRequest,
    options: Record<string, any> = {},
  ): Promise<T> => {
    try {
      return (await requestFetch(request, withCookieForwarding(options))) as T;
    } catch (error: any) {
      const status = error.status ?? error.statusCode;
      const url = String(request);
      const isAuthEndpoint = authEndpoints.some((e) => url.includes(e));

      if (status === 401 && !isAuthEndpoint) {
        if (import.meta.client) await clear();
        if (router.currentRoute.value.path !== "/login") {
          await navigateTo("/login");
        }
      }
      throw error;
    }
  };

  return { provide: { api } };
});
