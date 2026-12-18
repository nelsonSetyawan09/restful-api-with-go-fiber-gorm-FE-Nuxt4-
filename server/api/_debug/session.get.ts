export default defineEventHandler(async (event) => {
  if (!import.meta.dev) {
    throw createError({ statusCode: 404, statusMessage: "Not Found" });
  }

  const session = await getUserSession(event);
  const secure = (session.secure ?? {}) as Record<string, unknown>;

  return {
    loggedIn: !!session.user,
    user: session.user ?? null,
    secureFields: { ...secure },
    accessExpiresAt: secure.accessExpiresAt
      ? new Date(secure.accessExpiresAt as number).toISOString()
      : null,
    refreshExpiresAt: secure.refreshExpiresAt
      ? new Date(secure.refreshExpiresAt as number).toISOString()
      : null,
    isAccessExpiresAt: secure.accessExpiresAt
      ? Date.now() >= (secure.accessExpiresAt as number)
      : true,

    isRefreshExpiresAt: secure.refreshExpiresAt
      ? Date.now() >= (secure.refreshExpiresAt as number)
      : true,
  };
});

// http://localhost:3000/api/_debug/session
