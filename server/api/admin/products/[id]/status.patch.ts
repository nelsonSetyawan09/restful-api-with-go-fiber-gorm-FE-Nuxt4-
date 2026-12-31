export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id") ?? "";
  if (!/^[A-Za-z0-9]{10}$/.test(id)) {
    throw createError({
      statusCode: 400,
      statusMessage: "ID produk tidak valid",
    });
  }

  const body = await readBody<Partial<UpdateProductStatusPayload>>(event);
  const status = STATUS_PRODUCT_OPTIONS.find((o) => o.value === body?.status)
    ?.value as ProductStatus | undefined;

  if (!status) {
    throw createError({ statusCode: 422, statusMessage: "Status tidak valid" });
  }

  return authedBackend<UpdateProductStatusResponse>(
    event,
    `/admin/products/${id}/status`,
    { method: "PATCH", body: { status } },
  );
});
