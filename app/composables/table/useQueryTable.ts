import type { Ref } from "vue";

interface TableQueryOptions<T> {
  defaultSortBy?: keyof T | null;
  defaultSortOrder?: SortOrder;
  sortableKeys?: (keyof T)[]; // whitelist kolom sort
  defaultPage?: number;
  defaultLimit?: number;
  allowedLimits?: number[]; // whitelist page size
  filterKeys?: string[]; // query filter yang dikenali
}

function toPositiveInt(value: unknown): number | null {
  const raw = Array.isArray(value) ? value[0] : value;
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export function useTableQuery<T extends object>(
  meta: Ref<MetaPagination | null>,
  options: TableQueryOptions<T> = {},
) {
  const route = useRoute();
  const router = useRouter();

  const defaultPage = options.defaultPage ?? 1;
  const defaultLimit = options.defaultLimit ?? 10;
  const defaultSortBy = options.defaultSortBy ?? null;
  const defaultSortOrder = options.defaultSortOrder ?? SORT_ORDER.ASC;

  // ---------- satu-satunya pintu menulis URL ----------
  function commit(
    patch: Record<string, string | undefined>,
    opts: { replace?: boolean } = {},
  ) {
    const method = opts.replace ? router.replace : router.push;
    method({ query: { ...route.query, ...patch } });
  }

  // ---------- state (dibaca dari URL, divalidasi) ----------
  const page = computed<number>(
    () => toPositiveInt(route.query.page) ?? defaultPage,
  );

  const limit = computed<number>({
    get() {
      const v = toPositiveInt(route.query.limit);
      if (!v) return defaultLimit;
      if (options.allowedLimits && !options.allowedLimits.includes(v)) {
        return defaultLimit;
      }
      return v;
    },
    set(value) {
      const n = toPositiveInt(value);
      if (n) setLimit(n);
    },
  });

  const sortBy = computed<keyof T | null>(() => {
    const v = route.query.sortBy;
    const key = (Array.isArray(v) ? v[0] : v) as keyof T | undefined;
    if (!key) return defaultSortBy;
    if (options.sortableKeys && !options.sortableKeys.includes(key)) {
      return defaultSortBy;
    }
    return key;
  });

  const sortOrder = computed<SortOrder>(() => {
    const v = route.query.sortOrder;
    return v === SORT_ORDER.ASC || v === SORT_ORDER.DESC
      ? (v as SortOrder)
      : defaultSortOrder;
  });

  const total = computed(() => meta.value?.total ?? 0);
  const totalPages = computed(() => Math.max(1, meta.value?.total_pages ?? 1));
  const hasPrev = computed(() => page.value > 1);
  const hasNext = computed(() => page.value < totalPages.value);

  const filters = computed(() =>
    Object.fromEntries(
      (options.filterKeys ?? []).map((key) => {
        const v = route.query[key];
        return [key, typeof v === "string" ? v : ""];
      }),
    ),
  );

  // Perubahan filter: page selalu reset
  function setFilters(patch: Record<string, string | undefined>) {
    const query = Object.fromEntries(
      Object.entries(patch).map(([key, v]) => [key, v || undefined]),
    );
    commit({ ...query, page: undefined }, { replace: true });
  }

  // ---------- aksi ----------
  // Perubahan page: sort & limit tidak disentuh
  function setPage(value: number, opts?: { replace?: boolean }) {
    const max = meta.value ? totalPages.value : Infinity;
    const next = Math.min(Math.max(1, value), max);
    commit({ page: next === defaultPage ? undefined : String(next) }, opts);
  }
  const next = () => hasNext.value && setPage(page.value + 1);
  const prev = () => hasPrev.value && setPage(page.value - 1);
  const resetPage = () => setPage(1);

  // Perubahan limit: page selalu reset
  function setLimit(value: number) {
    commit({
      limit: value === defaultLimit ? undefined : String(value),
      page: undefined,
    });
  }

  // Perubahan sort: page selalu reset
  function handleSort(key: keyof T) {
    const nextOrder =
      sortBy.value === key
        ? sortOrder.value === SORT_ORDER.ASC
          ? SORT_ORDER.DESC
          : SORT_ORDER.ASC
        : SORT_ORDER.ASC;

    commit({ sortBy: String(key), sortOrder: nextOrder, page: undefined });
  }

  function resetSort() {
    commit({ sortBy: undefined, sortOrder: undefined, page: undefined });
  }

  // URL berisi page di luar jangkauan (mis. ?page=999) -> mundur ke halaman terakhir
  watch(meta, (m) => {
    if (m && page.value > totalPages.value) {
      setPage(totalPages.value, { replace: true });
    }
  });

  return {
    page,
    limit,
    sortBy,
    sortOrder,
    total,
    totalPages,
    hasPrev,
    hasNext,
    filters,
    setFilters,
    setPage,
    next,
    prev,
    resetPage,
    setLimit,
    handleSort,
    resetSort,
  };
}
