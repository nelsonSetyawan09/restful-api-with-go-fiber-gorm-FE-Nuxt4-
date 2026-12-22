// DEV ONLY. Hapus setelah selesai tes.
// mode=expired → access token dianggap kedaluwarsa (refresh lebih awal)
// mode=invalid → access token rusak tapi "belum kedaluwarsa" (backend balas 401)
export default defineEventHandler(async (event) => {
  if (!import.meta.dev) throw createError({ statusCode: 404 });

  const session = await requireUserSession(event);
  const secure = session.secure!;
  const mode = getQuery(event).mode === "invalid" ? "invalid" : "expired";

  await setUserSession(event, {
    secure:
      mode === "invalid"
        ? { ...secure, accessToken: "token-rusak" }
        : { ...secure, accessExpiresAt: 0 },
  });

  return { ok: true, mode };
});
