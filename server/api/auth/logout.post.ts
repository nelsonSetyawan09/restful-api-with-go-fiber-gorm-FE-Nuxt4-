export default defineEventHandler(async (event) => {
  // getUserSession (bukan requireUserSession) supaya logout tetap jalan
  // walaupun sesi sudah rusak atau token sudah expire
  const session = await getUserSession(event);
  const secure = session.secure;

  // best effort: cabut token di backend, kegagalan tidak boleh menghalangi logout
  if (secure?.refreshToken) {
    try {
      await backend("/auth/logout", {
        method: "POST",
        headers: secure.accessToken
          ? {
              Authorization: `${secure.tokenType || "Bearer"} ${secure.accessToken}`,
            }
          : undefined,
        body: { refresh_token: secure.refreshToken },
        timeout: 5000,
        retry: 0,
      });
    } catch (e) {
      console.warn(
        "[logout] gagal revoke token di backend:",
        (e as any)?.statusCode ?? e,
      );
    }
  }

  // selalu hapus cookie sesi di sisi Nuxt
  await clearUserSession(event);
  return { ok: true };
});
