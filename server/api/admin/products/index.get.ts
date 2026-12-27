export default defineEventHandler(async (event): Promise<ProductsResponse> => {
  const query = getQuery<ProductsQuery>(event);
  return await authedBackend<ProductsResponse>(event, "/admin/products", {
    query,
  });
});
