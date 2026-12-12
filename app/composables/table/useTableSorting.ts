import { ref } from "vue";

export function useTableSorting<T extends object>(
  initialSortBy: keyof T | null = null,
  initialSortOrder: "asc" | "desc" = "asc",
) {
  const sortBy = ref<keyof T | null>(initialSortBy);

  const sortOrder = ref<"asc" | "desc">(initialSortOrder);

  function handleSort(key: keyof T) {
    if (sortBy.value === key) {
      sortOrder.value = sortOrder.value === "asc" ? "desc" : "asc";
    } else {
      sortBy.value = key;
      sortOrder.value = "asc";
    }
  }

  function resetSort() {
    sortBy.value = initialSortBy;
    sortOrder.value = initialSortOrder;
  }

  return {
    sortBy,
    sortOrder,
    handleSort,
    resetSort,
  };
}
