<!-- app/components/users/index.vue -->
<script setup lang="ts">
import { ref, watch } from "vue";

import type { TableColumn } from "~/types/table";

import { userColumns } from "~/config/tables/users";

import UserNameWithTooltip from "./UsersWithUserNameTooltip.vue";

import { Pencil } from "lucide-vue-next";

import { paginationConfig } from "~/config/tables/pagination";
import { useTableQuery } from "~/composables/useQueryTable.ts";
import { useTableSelection } from "~/composables/table/useTableSelection.ts";

const useUsers = useUsersStore();
const { users: rows, meta } = storeToRefs(useUsers);
const { fetchUsers } = useUsers;

const loadingGetUsers = ref(false);
const columns: TableColumn<User>[] = userColumns;
const pageSizeOptions = paginationConfig.users.pageSizeOptions;

const userDataEdit = ref<User | null>(null);
const isEditOpen = ref(false);

const {
  page,
  limit,
  sortBy,
  sortOrder,
  total,
  hasPrev,
  hasNext,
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
});

const {
  selectedIds,
  isAllSelected,
  toggleRowSelection,
  toggleAllSelection,
  clearSelection,
} = useTableSelection(rows, "id");

// ==========================================
// EDIT USER
// ==========================================

function handleShowEditUserDialog(user: User) {
  userDataEdit.value = { ...user };
  isEditOpen.value = true;
}

function handleEditUser(data: User) {
  rows.value = rows.value.map((row) =>
    row.id === data.id ? { ...row, ...data } : row,
  );

  isEditOpen.value = false;
  userDataEdit.value = null;
}

// ==========================================
// FETCH DATA
// ==========================================

async function fetchData() {
  console.log("fetchData");
  if (loadingGetUsers.value) return;
  loadingGetUsers.value = true;
  try {
    await fetchUsers({
      sort_by: sortBy.value ?? undefined,
      sort_order: sortOrder.value,
      page: page.value,
      limit: limit.value,
    });
  } finally {
    loadingGetUsers.value = false;
  }
}

// ==========================================
// WATCH
// =========================================

watch(
  [page, limit, sortBy, sortOrder],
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
        <div>
          <h2 class="text-lg font-semibold">Users</h2>
          <p class="text-sm text-gray-500">Manage users and permissions</p>
        </div>
      </template>

      <!-- SELECT ALL -->
      <template #header-select>
        <input
          type="checkbox"
          class="cursor-pointer"
          :checked="isAllSelected"
          @change="toggleAllSelection"
        />
      </template>

      <!-- SELECT ROW -->
      <template #cell-select="{ row }">
        <input
          type="checkbox"
          class="cursor-pointer"
          :checked="selectedIds.has(row.id)"
          @change="toggleRowSelection(row)"
        />
      </template>

      <!-- USER NAME -->
      <template #cell-name="{ row }">
        <UserNameWithTooltip :id="row.id" :name="row.name" :email="row.email" />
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
                  <SV-SelectValue class="w-4" />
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
      @handle-edit-user="handleEditUser"
    />
  </div>
</template>
