<!-- app/components/users/index.vue -->
<script setup lang="ts">
import type { TableColumn } from "~/types/table";

import { productColumns } from "~/config/table/product";

import { paginationConfig } from "~/config/table/pagination";

const useProducts = useProductsStore();
const rows = ref<Product[]>([]);
const meta = ref<MetaPagination | null>(null);

const { fetchProducts } = useProducts;

const loadingGetProducts = ref(false);
const columns: TableColumn<Product>[] = productColumns;
const pageSizeOptions = paginationConfig.products.pageSizeOptions;

const productDataEdit = ref<ProductEditItem | null>(null);
const isEditOpen = ref(false);

let refetchQueued = false; // ibaratkan user klik active (masih berjalan) dan langsung klik pending/inactive lagi

const {
  page,
  limit,
  sortBy,
  sortOrder,
  total,
  hasPrev,
  hasNext,
  filters,
  setFilters,
  next,
  prev,
  handleSort,
} = useTableQuery<Product>(meta, {
  defaultSortBy: "created_at",
  defaultSortOrder: SORT_ORDER.DESC,
  allowedLimits: pageSizeOptions,
  sortableKeys: columns
    .filter((c) => c.sortable)
    .map((c) => c.key as keyof Product),
  filterKeys: ["search", "status", "user_id", "user_name"],
});

const {
  selectedIds,
  isAllSelected,
  toggleRowSelection,
  toggleAllSelection,
  clearSelection,
} = useTableSelection(rows, "id");

const search = computed(() => filters.value.search ?? "");
const status = computed(() => filters.value.status ?? "");

const searchInput = useDebouncedSearch(search, (term) =>
  setFilters({ search: term }),
);

const statusSelect = computed<StatusProductFilter>({
  get() {
    // validasi, supaya ?status=ngawur jadi 'all'
    const found = STATUS_PRODUCT_OPTIONS.find(
      (o) => o.value === filters.value.status,
    );
    return found?.value ?? "all";
  },
  set(value) {
    setFilters({ status: value === "all" ? undefined : value });
  },
});

const userId = computed(() => {
  const id = filters.value.user_id ?? "";
  return id;
});

const selectedUser = computed<UserOption | undefined>({
  get() {
    if (!userId.value) return undefined;
    return {
      id: userId.value,
      name: filters.value.user_name || userId.value,
    };
  },
  set(user) {
    setFilters({ user_id: user?.id, user_name: user?.name });
  },
});

function handleShowProductEditModal(row: Product) {
  productDataEdit.value = { ...row };
  isEditOpen.value = true;
}

function saved(product: Product) {
  const i = rows.value.findIndex((u) => u.id === product?.id);
  if (i !== -1) rows.value[i] = product; // sinkronkan baris tabel

  isEditOpen.value = false;
  productDataEdit.value = null;

  if (sortBy.value === "name") fetchData();
}

// ==========================================
// FETCH DATA
// ==========================================

async function fetchData() {
  if (loadingGetProducts.value) {
    refetchQueued = true;
    return;
  }

  loadingGetProducts.value = true;
  try {
    do {
      refetchQueued = false;
      const res = await fetchProducts({
        sort_by: sortBy.value ?? undefined,
        sort_order: sortOrder.value,
        page: page.value,
        limit: limit.value,
        search: search.value || undefined,
        status: status.value || undefined,
        user_id: userId.value || undefined,
      });
      rows.value = res?.data ?? [];
      meta.value = res?.meta ?? null;
    } while (refetchQueued);
  } finally {
    loadingGetProducts.value = false;
  }
}

// ==========================================
// WATCH
// =========================================

watch(
  [page, limit, sortBy, sortOrder, search, status, userId],
  () => {
    clearSelection();
    fetchData();
  },
  { immediate: true },
);
</script>

<template>
  <div>
    <TableBaseGridTable
      :columns="columns"
      :rows="rows"
      :loading="loadingGetProducts"
      :sort-by="sortBy"
      :sort-order="sortOrder"
      height="500px"
      empty-text="No product found"
      @sort="handleSort"
    >
      <!-- HEADER -->
      <template #header>
        <div class="flex items-center gap-2">
          <SV-Input
            v-model="searchInput"
            type="search"
            placeholder="Search by product name..."
            class="w-60"
          />

          <SV-Select v-model="statusSelect">
            <SV-SelectTrigger class="w-36">
              <SV-SelectValue placeholder="All status" />
            </SV-SelectTrigger>
            <SV-SelectContent>
              <SV-SelectItem
                v-for="option in STATUS_PRODUCT_OPTIONS"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </SV-SelectItem>
            </SV-SelectContent>
          </SV-Select>

          <UsersCombobox v-model="selectedUser" />
          <SV-Button
            v-if="userId"
            variant="ghost"
            size="sm"
            @click="selectedUser = undefined"
          >
            Semua user
          </SV-Button>
        </div>
      </template>

      <!-- SELECT ALL -->
      <template #header-select>
        <SV-Checkbox
          class="cursor-pointer bg-neutral-100"
          :model-value="isAllSelected"
          @update:model-value="toggleAllSelection"
        />
      </template>

      <!-- SELECT ROW -->
      <template #cell-select="{ row }">
        <SV-Checkbox
          class="cursor-pointer"
          :model-value="selectedIds.has(row.id)"
          @update:model-value="toggleRowSelection(row)"
        />
      </template>

      <template #cell-status="{ row }">
        <SV-Badge :variant="row.status" class="capitalize">
          {{ row.status }}
        </SV-Badge>
      </template>

      <template #cell-image_url="{ row }">
        <ImageThumbnail :src="row.image_url[0]" :alt="row.name" />
      </template>

      <template #cell-created_at="{ row }">
        {{ formatDate(row.created_at) }}
      </template>

      <template #cell-updated_at="{ row }">
        {{ formatDate(row.updated_at) }}
      </template>

      <!-- ACTIONS -->
      <template #cell-actions="{ row }">
        <SV-Button size="sm" @click="handleShowProductEditModal(row)">
          <Icon name="lucide:pencil" size="14" />
          Edit Status
        </SV-Button>
      </template>

      <!-- FOOTER -->
      <template #footer>
        <div class="w-full">
          <div>
            <span class="text-sm text-gray-500">
              Total: {{ total }} products
            </span>
          </div>
          <div class="flex items-center justify-between mt-4">
            <div class="flex items-center gap-2">
              <span class="text-sm">Rows:</span>
              <SV-Select v-model="limit">
                <SV-SelectTrigger>
                  <SV-SelectValue class="w-6" />
                </SV-SelectTrigger>
                <SV-SelectContent>
                  <SV-SelectItem
                    v-for="size in pageSizeOptions"
                    :key="size"
                    :value="size"
                  >
                    {{ size }}
                  </SV-SelectItem>
                </SV-SelectContent>
              </SV-Select>
            </div>
            <div>
              <TablePaging
                :has-prev="hasPrev"
                :has-next="hasNext"
                :loading="loadingGetProducts"
                @prev="prev"
                @next="next"
              />
            </div>
          </div>
        </div>
      </template>
    </TableBaseGridTable>

    <ProductEditStatusModal
      v-if="isEditOpen && productDataEdit"
      :item="productDataEdit"
      :is-edit-open="isEditOpen"
      @update:open="isEditOpen = $event"
      @saved="saved"
    />
  </div>
</template>
