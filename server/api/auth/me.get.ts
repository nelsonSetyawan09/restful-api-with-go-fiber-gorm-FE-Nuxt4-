export default defineEventHandler(async (event) => {
  const res = await authedBackend<MeResponse>(event, "/auth/me");

  // role bisa berubah sejak login, jadi cek lagi dari data terbaru
  if (!isAdmin(res.data)) {
    await clearUserSession(event);
    throw createError({
      statusCode: 403,
      statusMessage: "Akses ditolak: hanya admin",
    });
  }

  await setUserSession(event, { user: res.data }); // sinkronkan user di session
  return { user: res.data };
});
