export default defineEventHandler(async (event) => {
  const body = await readBody<LoginPayload>(event);
  if (!body?.email || !body?.password) {
    throw createError({
      statusCode: 400,
      statusMessage: "Email dan password wajib diisi",
    });
  }

  try {
    const res = await backend<LoginResponse>("/auth/login", {
      method: "POST",
      body: { email: body.email, password: body.password },
    });

    // hanya admin yang boleh masuk
    if (!isAdmin(res.data.user)) {
      throw createError({
        statusCode: 403,
        statusMessage: "Akses ditolak: hanya admin yang boleh masuk",
      });
    }

    await setUserSession(event, {
      user: res.data.user,
      secure: toSecure(res.data),
      loggedInAt: Date.now(),
    });

    return { user: res.data.user }; // token TIDAK dikirim ke browser
  } catch (e) {
    backendError(e);
  }
});
