import type { H3Event } from "h3";
import type { FetchOptions } from "ofetch";
import type { RefreshTokenResponse } from "~~/shared/types/auth";
import type { SecureSessionData } from "#auth-utils";

// Opsional: hapus baris ini kalau auto-import dari nuxt-auth-utils sudah terbaca
// import { requireUserSession, clearUserSession, setUserSession } from '#imports'

type Tokens = RefreshTokenResponse["data"];

export function toSecure(d: Tokens): SecureSessionData {
  const now = Date.now();
  return {
    accessToken: d.access_token,
    refreshToken: d.refresh_token,
    tokenType: d.token_type,
    accessExpiresAt: now + d.expires_in * 1000, // asumsi: detik
    refreshExpiresAt: now + d.refresh_expires_in * 1000,
  };
}

export function backend<T>(path: string, opts: FetchOptions<"json"> = {}) {
  return $fetch<T>(path, {
    baseURL: useRuntimeConfig().apiBase,
    ...opts,
  } as any) as Promise<T>;
}

export function backendError(e: any): never {
  throw createError({
    statusCode: e?.statusCode ?? e?.response?.status ?? 502,
    statusMessage:
      e?.data?.message ??
      e?.data?.statusMessage ??
      e?.statusMessage ??
      "Backend error",
  });
}

// Dedupe: beberapa request bersamaan memakai refresh token yang sama
// hanya memicu SATU request ke /auth/refresh.
const refreshing = new Map<string, Promise<Tokens>>();

export async function refreshSession(
  event: H3Event,
): Promise<SecureSessionData> {
  const session = await requireUserSession(event);
  const refreshToken = session.secure?.refreshToken;

  if (!refreshToken || Date.now() >= (session.secure?.refreshExpiresAt ?? 0)) {
    await clearUserSession(event);
    throw createError({
      statusCode: 401,
      statusMessage: "Sesi berakhir, silakan login lagi",
    });
  }

  let promise = refreshing.get(refreshToken);
  if (!promise) {
    promise = backend<RefreshTokenResponse>("/auth/refresh", {
      method: "POST",
      body: { refresh_token: refreshToken },
    })
      .then((r) => {
        setTimeout(() => refreshing.delete(refreshToken), 10_000); // untuk request yang telat datang
        return r.data;
      })
      .catch((e) => {
        refreshing.delete(refreshToken);
        throw e;
      });
    refreshing.set(refreshToken, promise);
  }

  try {
    const secure = toSecure(await promise);
    await setUserSession(event, { secure });
    return secure;
  } catch {
    await clearUserSession(event);
    throw createError({
      statusCode: 401,
      statusMessage: "Sesi berakhir, silakan login lagi",
    });
  }
}

// Request ke backend dengan Bearer token + auto refresh + retry sekali.
export async function authedBackend<T>(
  event: H3Event,
  path: string,
  opts: FetchOptions<"json"> = {},
): Promise<T> {
  const session = await requireUserSession(event);

  if (!isAdmin(session.user as any)) {
    await clearUserSession(event);
    throw createError({
      statusCode: 403,
      statusMessage: "Akses ditolak: hanya admin",
    });
  }

  let secure = session.secure;
  if (!secure?.accessToken) {
    throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
  }

  // refresh lebih awal jika access token hampir habis
  if (Date.now() >= secure.accessExpiresAt - 10_000) {
    secure = await refreshSession(event);
  }

  const call = (s: SecureSessionData) => {
    const headers = new Headers(opts.headers);
    headers.set("Authorization", `${s.tokenType || "Bearer"} ${s.accessToken}`);
    return backend<T>(path, { ...opts, headers });
  };

  try {
    return await call(secure);
  } catch (e: any) {
    if ((e?.statusCode ?? e?.response?.status) !== 401) backendError(e);
    secure = await refreshSession(event); // jika gagal, session dihapus & lempar 401
    try {
      return await call(secure);
    } catch (e2) {
      backendError(e2);
    }
  }
}
