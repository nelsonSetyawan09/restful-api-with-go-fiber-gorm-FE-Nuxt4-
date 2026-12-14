import type { FetchRequest } from "ofetch";
import { appendResponseHeader } from "h3";

export default defineNuxtPlugin(() => {
  // Fetch yang meneruskan cookie request ketika SSR
  const requestFetch = import.meta.server ? useRequestFetch() : $fetch;

  // Event request utama SSR
  const event = import.meta.server ? useRequestEvent() : undefined;

  let refreshPromise: Promise<void> | null = null;

  // Meneruskan Set-Cookie dari internal API ke response SSR utama
  const forwardSetCookie = (ctx: any) => {
    if (!import.meta.server || !event) return;

    const headers = ctx.response?.headers;

    if (!headers) return;

    // Mengambil semua Set-Cookie secara terpisah
    const cookies = headers.getSetCookie?.() ?? [];

    if (cookies.length > 0) {
      for (const cookie of cookies) {
        appendResponseHeader(event, "set-cookie", cookie);
      }
    } else {
      // Fallback untuk runtime yang belum mendukung getSetCookie()
      const cookie = headers.get("set-cookie");

      if (cookie) {
        appendResponseHeader(event, "set-cookie", cookie);
      }
    }
  };

  // Menggabungkan hook agar Set-Cookie tetap diteruskan
  const withCookieForwarding = (options: Record<string, any> = {}) => {
    const originalOnResponse = options.onResponse;
    const originalOnResponseError = options.onResponseError;

    return {
      ...options,

      onResponse: async (ctx: any) => {
        forwardSetCookie(ctx);

        if (typeof originalOnResponse === "function") {
          await originalOnResponse(ctx);
        }
      },

      onResponseError: async (ctx: any) => {
        forwardSetCookie(ctx);

        if (typeof originalOnResponseError === "function") {
          await originalOnResponseError(ctx);
        }
      },
    };
  };

  // Refresh token
  const refreshToken = async (): Promise<void> => {
    if (!refreshPromise) {
      refreshPromise = requestFetch(
        "/api/auth/refresh",
        withCookieForwarding({
          method: "POST",
          credentials: "include",
        }),
      )
        .then(() => undefined)
        .finally(() => {
          refreshPromise = null;
        });
    }

    return refreshPromise;
  };

  // Wrapper fetch
  const fetchApi = async <T>(
    request: FetchRequest,
    options: Record<string, any> = {},
  ): Promise<T> => {
    return (await requestFetch(request, withCookieForwarding(options))) as T;
  };

  // API utama
  const api = async <T>(
    request: FetchRequest,
    options: Record<string, any> = {},
  ): Promise<T> => {
    try {
      return await fetchApi<T>(request, options);
    } catch (error: any) {
      const statusCode = error.status ?? error.statusCode;

      if (statusCode !== 401) {
        throw error;
      }

      const url = String(request);

      const excludedEndpoints = [
        "/auth/login",
        "/auth/refresh",
        "/auth/logout",
        "auth/me",
      ];

      if (excludedEndpoints.some((endpoint) => url.includes(endpoint))) {
        throw error;
      }

      try {
        await refreshToken();

        return await fetchApi<T>(request, options);
      } catch (refreshError) {
        throw refreshError;
      }
    }
  };

  return {
    provide: {
      api,
    },
  };
});
