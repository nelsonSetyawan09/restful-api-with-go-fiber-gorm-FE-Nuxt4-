import { computed, ref, shallowRef, toValue, watch } from "vue";
import type { MaybeRefOrGetter } from "vue";
import type { TableSort } from "@/types/table";

interface UseTableOptions<T> {
  page?: number;
  limit?: number;
  searchKeys?: (keyof T)[];
  getRowId?: (row: T) => string | number;
}

export const useTable = <T extends Record<string, any>>(
  data: MaybeRefOrGetter<T[]>,
  options: UseTableOptions<T> = {},
) => {
  // ==========================================
  // DATA
  // ==========================================

  const rows = computed(() => toValue(data) ?? []);

  // ==========================================
  // SEARCH
  // ==========================================

  const search = ref("");

  const filteredData = computed(() => {
    const keyword = search.value.trim().toLowerCase();

    if (!keyword) return rows.value;

    return rows.value.filter((row) => {
      const keys = options.searchKeys ?? Object.keys(row);

      return keys.some((key) => {
        const value = row[key];

        if (value === null || value === undefined) return false;

        if (typeof value === "object") return false;

        return String(value).toLowerCase().includes(keyword);
      });
    });
  });

  // ==========================================
  // SORTING
  // ==========================================

  const sort = ref<TableSort | null>(null);

  const toggleSort = (key: keyof T) => {
    if (sort.value?.key !== String(key)) {
      sort.value = {
        key: String(key),
        direction: "asc",
      };

      return;
    }

    sort.value = {
      key: String(key),
      direction: sort.value.direction === "asc" ? "desc" : "asc",
    };
  };

  const clearSort = () => {
    sort.value = null;
  };

  const sortedData = computed(() => {
    if (!sort.value) return filteredData.value;

    const { key, direction } = sort.value;

    return [...filteredData.value].sort((a, b) => {
      const valueA = a[key];
      const valueB = b[key];

      if (valueA == null) return 1;
      if (valueB == null) return -1;

      let result = 0;

      if (typeof valueA === "number" && typeof valueB === "number") {
        result = valueA - valueB;
      } else {
        result = String(valueA).localeCompare(String(valueB), undefined, {
          numeric: true,
          sensitivity: "base",
        });
      }

      return direction === "asc" ? result : -result;
    });
  });

  // ==========================================
  // PAGINATION
  // ==========================================

  const page = ref(options.page ?? 1);
  const limit = ref(options.limit ?? 10);

  const total = computed(() => sortedData.value.length);

  const totalPages = computed(() => Math.ceil(total.value / limit.value));

  const paginatedData = computed(() => {
    const start = (page.value - 1) * limit.value;

    return sortedData.value.slice(start, start + limit.value);
  });

  const setPage = (value: number) => {
    page.value = Math.min(Math.max(1, value), Math.max(1, totalPages.value));
  };

  const setLimit = (value: number) => {
    if (value < 1) return;

    limit.value = value;
    page.value = 1;
  };

  const nextPage = () => {
    setPage(page.value + 1);
  };

  const prevPage = () => {
    setPage(page.value - 1);
  };

  const firstPage = () => {
    setPage(1);
  };

  const lastPage = () => {
    setPage(totalPages.value);
  };

  const hasNextPage = computed(() => page.value < totalPages.value);

  const hasPrevPage = computed(() => page.value > 1);

  const from = computed(() =>
    total.value === 0 ? 0 : (page.value - 1) * limit.value + 1,
  );

  const to = computed(() => Math.min(page.value * limit.value, total.value));

  // ==========================================
  // ROW SELECTION
  // ==========================================

  const selectedKeys = shallowRef<Set<string | number | T>>(new Set());

  const getKey = (row: T): string | number | T => {
    return options.getRowId ? options.getRowId(row) : row;
  };

  const isSelected = (row: T) => {
    return selectedKeys.value.has(getKey(row));
  };

  const toggleSelect = (row: T) => {
    const key = getKey(row);
    const next = new Set(selectedKeys.value);

    if (next.has(key)) {
      next.delete(key);
    } else {
      next.add(key);
    }

    selectedKeys.value = next;
  };

  const toggleSelectAll = () => {
    const currentRows = paginatedData.value;
    const next = new Set(selectedKeys.value);

    const allSelected =
      currentRows.length > 0 &&
      currentRows.every((row) => next.has(getKey(row)));

    currentRows.forEach((row) => {
      const key = getKey(row);

      if (allSelected) {
        next.delete(key);
      } else {
        next.add(key);
      }
    });

    selectedKeys.value = next;
  };

  const isAllSelected = computed(() => {
    return (
      paginatedData.value.length > 0 &&
      paginatedData.value.every((row) => selectedKeys.value.has(getKey(row)))
    );
  });

  const isIndeterminate = computed(() => {
    const selectedCount = paginatedData.value.filter((row) =>
      selectedKeys.value.has(getKey(row)),
    ).length;

    return selectedCount > 0 && selectedCount < paginatedData.value.length;
  });

  const selectedRows = computed(() => {
    return rows.value.filter((row) => selectedKeys.value.has(getKey(row)));
  });

  const selectedCount = computed(() => selectedKeys.value.size);

  const clearSelection = () => {
    selectedKeys.value = new Set();
  };

  // ==========================================
  // WATCHERS
  // ==========================================

  watch(search, () => {
    page.value = 1;
  });

  watch(sort, () => {
    page.value = 1;
  });

  watch(totalPages, (value) => {
    if (page.value > value) {
      page.value = Math.max(1, value);
    }
  });

  // ==========================================
  // RETURN
  // ==========================================

  return {
    // Data
    rows,
    filteredData,
    sortedData,
    paginatedData,

    // Search
    search,

    // Sorting
    sort,
    toggleSort,
    clearSort,

    // Pagination
    page,
    limit,
    total,
    totalPages,
    from,
    to,
    setPage,
    setLimit,
    nextPage,
    prevPage,
    firstPage,
    lastPage,
    hasNextPage,
    hasPrevPage,

    // Selection
    selectedKeys,
    selectedRows,
    selectedCount,
    isSelected,
    toggleSelect,
    toggleSelectAll,
    isAllSelected,
    isIndeterminate,
    clearSelection,
  };
};
