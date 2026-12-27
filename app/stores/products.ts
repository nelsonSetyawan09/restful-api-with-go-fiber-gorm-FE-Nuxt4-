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

  return { fetchProducts };
});
