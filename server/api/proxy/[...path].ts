// Panggil dari client: $api("/api/proxy/products") -> backend /products
export default defineEventHandler(async (event) => {
  const path = getRouterParam(event, "path", { decode: true }) ?? "";
  const segments = path.split("/");

  // blokir path traversal & akses ke endpoint auth lewat proxy
  if (
    !path ||
    path.includes("\\") ||
    segments.some((s) => s === ".." || s === ".") ||
    /^auth(\/|$)/i.test(path)
  ) {
    throw createError({ statusCode: 403, statusMessage: "Forbidden" });
  }

  const method = event.method;
  const isRead = ["GET", "HEAD"].includes(method);

  // proteksi CSRF tambahan untuk request yang mengubah data
  if (!isRead) {
    const origin = getRequestHeader(event, "origin");
    const host = getRequestHeader(event, "host");
    if (origin && new URL(origin).host !== host) {
      throw createError({
        statusCode: 403,
        statusMessage: "Origin tidak valid",
      });
    }
  }

  return authedBackend(event, `/${path}`, {
    method: method as any,
    query: getQuery(event),
    body: isRead ? undefined : await readBody(event),
  });
});
