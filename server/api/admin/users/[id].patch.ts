import { UpdateUserByAdminResponse } from "~~/shared/types/user";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const body = await readBody<Partial<UpdateUserByAdminPayload>>(event);
  const payload: Partial<UpdateUserByAdminPayload> = {};

  if (body.name !== undefined) {
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) {
      throw createError({ statusCode: 422, statusMessage: "Nama wajib diisi" });
    }
    payload.name = name;
  }

  if (body.address !== undefined) {
    payload.address =
      typeof body.address === "string" ? body.address.trim() || null : null;
  }

  if (body.status !== undefined) {
    payload.status =
      typeof body.status === "string" ? body.status.trim() || null : null;
  }

  if (!Object.keys(payload).length) {
    throw createError({
      statusCode: 422,
      statusMessage: "Tidak ada data untuk diubah",
    });
  }

  return authedBackend<UpdateUserByAdminResponse>(event, `/admin/users/${id}`, {
    method: "PATCH",
    body: payload,
  });
});
