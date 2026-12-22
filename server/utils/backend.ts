import { createHash } from "node:crypto";
import type { H3Event } from "h3";
import type { FetchOptions } from "ofetch";
import type { SecureSessionData } from "#auth-utils";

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
    timeout: 10_000, // batas tunggu respons backend, supaya request tidak menggantung
    retry: 0, // matikan retry bawaan ofetch (GET diulang 1x saat error/timeout)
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

// 403 khusus: role bukan admin / dicabut. Client memakai `data.code` untuk logout.
export const notAdminError = () =>
  createError({
    statusCode: 403,
    statusMessage: "Akses ditolak: hanya admin",
    data: { code: "NOT_ADMIN" },
  });

type Synced = { user?: User; failure?: "expired" | "not_admin" };
type Refreshed = Synced & { secure: SecureSessionData };

// Ambil data user terbaru (/auth/me) dengan token baru dan cek role admin.
// Tidak pernah melempar error: hasilnya dibagikan ke semua request yang menunggu,
// dan tiap request yang memutuskan cara menanganinya.
// Gangguan sementara (5xx/jaringan) mengembalikan {} supaya data user lama dipertahankan.
async function fetchSyncedUser(secure: SecureSessionData): Promise<Synced> {
  try {
    const res = await backend<MeResponse>("/auth/me", {
      headers: {
        Authorization: `${secure.tokenType || "Bearer"} ${secure.accessToken}`,
      },
    });
    if (!isAdmin(res.data)) return { failure: "not_admin" };
    return { user: res.data };
  } catch (e: any) {
    const status = e?.statusCode ?? e?.response?.status;
    if (status === 401 || status === 403) return { failure: "expired" };
    return {}; // backend bermasalah sementara: jangan logout
  }
}

// Jendela toleransi rotasi refresh token.
// Request yang dikirim SEBELUM browser menerima cookie baru masih membawa refresh
// token lama. Selama jendela ini, request itu dilayani dengan hasil refresh yang
// sama, sehingga token lama tidak dikirim ulang ke backend (yang bisa menganggapnya
// sebagai penyalahgunaan token dan mencabut seluruh sesi).
const REFRESH_GRACE_MS = 30_000;

// Dedupe di memori (per proses). Key = hash refresh token, bukan token mentah.
// expiresAt = Infinity selama refresh masih berjalan.
const refreshing = new Map<
  string,
  { promise: Promise<Refreshed>; expiresAt: number }
>();

const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

function purgeRefreshing() {
  const now = Date.now();
  for (const [key, entry] of refreshing) {
    if (entry.expiresAt <= now) refreshing.delete(key);
  }
}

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

  purgeRefreshing();
  const key = hashToken(refreshToken);
  let entry = refreshing.get(key);

  if (!entry) {
    const created = {
      promise: undefined as unknown as Promise<Refreshed>,
      expiresAt: Infinity,
    };
    created.promise = backend<RefreshTokenResponse>("/auth/refresh", {
      method: "POST",
      body: { refresh_token: refreshToken },
    })
      .then(async (r) => {
        const secure = toSecure(r.data); // dihitung SEKALI, supaya waktu expire sama untuk semua pemanggil
        const synced = await fetchSyncedUser(secure); // /auth/me juga SEKALI
        created.expiresAt = Date.now() + REFRESH_GRACE_MS;
        return { secure, ...synced };
      })
      .catch((e) => {
        refreshing.delete(key); // kegagalan tidak di-cache
        throw e;
      });
    refreshing.set(key, created);
    entry = created;
  }

  let result: Refreshed;
  try {
    result = await entry.promise;
  } catch (e: any) {
    // Penting: JANGAN clearUserSession di sini. Request yang telat (membawa cookie
    // lama) akan ikut menghapus cookie baru yang sudah diperbarui request lain.
    // Penghapusan sesi dilakukan client saat benar-benar tidak bisa pulih.
    const status = e?.statusCode ?? e?.response?.status;
    if (status === 400 || status === 401 || status === 403) {
      throw createError({
        statusCode: 401,
        statusMessage: "Sesi berakhir, silakan login lagi",
      });
    }
    // backend down / timeout / 5xx: bukan salah sesi, jangan logout
    throw createError({
      statusCode: 503,
      statusMessage: "Layanan sementara tidak tersedia",
    });
  }

  // token sudah valid tapi /auth/me menolak: sesi memang tidak bisa dipakai lagi
  if (result.failure === "not_admin") {
    await clearUserSession(event);
    throw notAdminError();
  }
  if (result.failure === "expired") {
    await clearUserSession(event);
    throw createError({
      statusCode: 401,
      statusMessage: "Sesi berakhir, silakan login lagi",
    });
  }

  // satu kali tulis cookie: token baru + data user terbaru (kalau /me berhasil)
  await setUserSession(event, {
    secure: result.secure,
    ...(result.user ? { user: result.user } : {}),
  });
  return result.secure;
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
    throw notAdminError();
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
    secure = await refreshSession(event); // jika gagal, lempar 401 (sesi dihapus oleh client)
    try {
      return await call(secure);
    } catch (e2) {
      backendError(e2);
    }
  }
}
