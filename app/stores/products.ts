export const useProductsStore = defineStore("useProducts", () => {
  const { $api } = useNuxtApp();

  async function fetchProducts(query: ProductsQuery = {}) {
    try {
      const res = await $api<ProductsResponse>("/api/admin/products", {
        query,
      });
      return res;
    } catch (e) {
      console.error(e); // atau tampilkan toast
    }
  }

  function updateProductStatus(
    id: string,
    payload: UpdateProductStatusPayload,
  ) {
    try {
      const res = $api<UpdateProductStatusResponse>(
        `/api/admin/products/${id}/status`,
        { method: "PATCH", body: payload },
      );
      return res;
    } catch (e) {
      console.error(e); // atau tampilkan toast
    }
  }

  return { fetchProducts, updateProductStatus };
});
