export default defineEventHandler(async (event) => {
  const res = await authedBackend<MeResponse>(event, "/auth/me");

  // role bisa berubah sejak login, jadi cek lagi dari data terbaru
  if (!isAdmin(res.data)) {
    await clearUserSession(event);
    throw notAdminError();
  }

  // tulis cookie hanya kalau data user berubah. Menulis ulang selalu bisa
  // menimpa cookie yang baru di-refresh request lain dengan token lama.
  const current = (await getUserSession(event)).user;
  if (JSON.stringify(current) !== JSON.stringify(res.data)) {
    await setUserSession(event, { user: res.data });
  }

  return { user: res.data };
});
