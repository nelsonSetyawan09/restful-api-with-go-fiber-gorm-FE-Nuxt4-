<!-- app/components/users/index.vue -->
<script setup lang="ts">
import type { TableColumn } from "~/types/table";

import { userColumns } from "~/config/tables/users";

import { Pencil } from "lucide-vue-next";

import { paginationConfig } from "~/config/tables/pagination";
import type { UserEditItem } from "~/types/user";

const useUsers = useUsersStore();
const rows = ref<User[]>([]);
const meta = ref<MetaPagination | null>(null);

const { fetchUsers } = useUsers;

const loadingGetUsers = ref(false);
const columns: TableColumn<User>[] = userColumns;
const pageSizeOptions = paginationConfig.users.pageSizeOptions;

const userDataEdit = ref<UserEditItem | null>(null);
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
} = useTableQuery<User>(meta, {
  defaultSortBy: "created_at",
  defaultSortOrder: SORT_ORDER.DESC,
  allowedLimits: pageSizeOptions,
  sortableKeys: columns
    .filter((c) => c.sortable)
    .map((c) => c.key as keyof User),
  filterKeys: ["search", "status"],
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

const statusSelect = computed<StatusUserFilter>({
  get() {
    // validasi, supaya ?status=ngawur jadi 'all'
    const found = STATUS_USER_OPTIONS.find(
      (o) => o.value === filters.value.status,
    );
    return found?.value ?? "all";
  },
  set(value) {
    setFilters({ status: value === "all" ? undefined : value });
  },
});

// ==========================================
// EDIT USER
// ==========================================

function handleShowEditUserDialog(user: User) {
  userDataEdit.value = { ...user };
  isEditOpen.value = true;
}

function saved(user: User) {
  const i = rows.value.findIndex((u) => u.id === user?.id);
  if (i !== -1) rows.value[i] = user; // sinkronkan baris tabel

  isEditOpen.value = false;
  userDataEdit.value = null;

  if (sortBy.value === "name") fetchData();
}

// ==========================================
// FETCH DATA
// ==========================================

async function fetchData() {
  if (loadingGetUsers.value) {
    refetchQueued = true;
    return;
  }

  loadingGetUsers.value = true;
  try {
    do {
      refetchQueued = false;
      const res = await fetchUsers({
        sort_by: sortBy.value ?? undefined,
        sort_order: sortOrder.value,
        page: page.value,
        limit: limit.value,
        search: search.value || undefined,
        status: status.value || undefined,
      });
      rows.value = res?.data ?? [];
      meta.value = res?.meta ?? null;
    } while (refetchQueued);
  } finally {
    loadingGetUsers.value = false;
  }
}

// ==========================================
// WATCH
// =========================================

watch(
  [page, limit, sortBy, sortOrder, search, status],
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
      :loading="loadingGetUsers"
      :sort-by="sortBy"
      :sort-order="sortOrder"
      height="500px"
      empty-text="No users found"
      @sort="handleSort"
    >
      <!-- HEADER -->
      <template #header>
        <div class="flex items-center gap-2">
          <SV-Input
            v-model="searchInput"
            type="search"
            placeholder="Search by name..."
            class="w-60"
          />

          <SV-Select v-model="statusSelect">
            <SV-SelectTrigger class="w-36">
              <SV-SelectValue placeholder="All status" />
            </SV-SelectTrigger>
            <SV-SelectContent>
              <SV-SelectItem
                v-for="option in STATUS_USER_OPTIONS"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </SV-SelectItem>
            </SV-SelectContent>
          </SV-Select>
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

      <!-- USER NAME -->
      <template #cell-name="{ row }">
        <UsersWithUserNameTooltip v-bind="row" />
      </template>

      <!-- USER NAME -->
      <template #cell-status="{ row }">
        <SV-Badge>
          {{ row.status }}
        </SV-Badge>
      </template>

      <template #cell-phone="{ row }">
        {{ normalizePhone(row.phone ?? "") }}
      </template>

      <template #cell-created_at="{ row }">
        {{ formatDate(row.created_at) }}
      </template>

      <template #cell-updated_at="{ row }">
        {{ formatDate(row.updated_at) }}
      </template>

      <!-- ACTIONS -->
      <template #cell-actions="{ row }">
        <SV-Button size="sm" @click="handleShowEditUserDialog(row)">
          <Pencil :size="14" />
          Edit
        </SV-Button>
      </template>

      <!-- FOOTER -->
      <template #footer>
        <div class="w-full">
          <div>
            <span class="text-sm text-gray-500">
              Total: {{ total }} users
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
                :loading="loadingGetUsers"
                @prev="prev"
                @next="next"
              />
            </div>
          </div>
        </div>
      </template>
    </TableBaseGridTable>

    <!-- EDIT DIALOG -->
    <UsersEditUserModal
      :user-data="userDataEdit"
      :is-edit-open="isEditOpen"
      @update:open="isEditOpen = $event"
      @saved="saved"
    />
  </div>
</template>
