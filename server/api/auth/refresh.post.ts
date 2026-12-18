export default defineEventHandler(async (event) => {
  await refreshSession(event);
  return { ok: true };
});
