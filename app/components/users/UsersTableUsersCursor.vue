<script setup lang="ts">
import { ref, watch } from "vue";

import type { User } from "~/types/user";
import type { TableColumn } from "~/types/table";

import { userColumns } from "~/config/tables/users";

import UserNameWithTooltip from "./UsersWithUserNameTooltip.vue";
import TableImage from "../features/table/TableImage.vue";

import { Pencil } from "lucide-vue-next";

import { paginationConfig } from "~/config/tables/pagination";

import { useTableSorting } from "~/composables/table/useTableSorting.ts";
import { useTableSelection } from "~/composables/table/useTableSelection.ts";
import { useCursorPagination } from "~/composables/table/useCursorPagination.ts";

const rows = ref<User[]>([]);
const totalItems = ref(0);
const loading = ref(false);
const columns: TableColumn<User>[] = userColumns;

const userDataEdit = ref<User | null>(null);
const isEditOpen = ref(false);

const { defaultPageSize, pageSizeOptions } = paginationConfig.users;

const { sortBy, sortOrder, handleSort } = useTableSorting<User>(
  "userName",
  "asc",
);

const {
  selectedIds,
  isAllSelected,
  toggleRowSelection,
  toggleAllSelection,
  clearSelection,
} = useTableSelection(rows, "id");

const {
  pageSize,
  cursor,
  nextCursor,
  prevCursor,
  next,
  prev,
  setCursors,
  resetCursor,
} = useCursorPagination({
  defaultPageSize,
});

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
  loading.value = true;

  try {
    const res = await $fetch<{
      data: User[];
      nextCursor: number | null;
      prevCursor: number | null;
      totalItems: number;
    }>("/api/users/cursor", {
      query: {
        cursor: cursor.value ?? undefined,
        sort: sortBy.value
          ? `${String(sortBy.value)}:${sortOrder.value}`
          : undefined,
        limit: pageSize.value,
      },
    });

    rows.value = res.data;
    totalItems.value = res.totalItems;

    setCursors(res.nextCursor, res.prevCursor);
  } finally {
    loading.value = false;
  }
}

// ==========================================
// WATCH
// ==========================================

// Watch query parameters
watch([pageSize, sortBy, sortOrder], () => {
  clearSelection();

  if (cursor.value !== null) {
    resetCursor(); // ibaratkan page, dikembalikan ke page=1
    // return;
  }

  fetchData();
});

// Watch cursor
watch(
  cursor,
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
      :loading="loading"
      height="500px"
      empty-text="No users found"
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

      <!-- IMAGE -->
      <template #cell-img="{ row }">
        <TableImage :src="row.img" :alt="row.userName" />
      </template>

      <!-- USER NAME -->
      <template #cell-userName="{ row }">
        <UserNameWithTooltip
          :id="row.id"
          :user-name="row.userName"
          :email="row.email"
        />
      </template>

      <!-- SORTABLE USER NAME HEADER -->
      <template #header-userName="{ column }">
        <SV-Button
          class="flex justify-between gap-2 w-full bg-transparent text-gray hover:bg-transparent"
          @click="handleSort(column.key as keyof User)"
        >
          {{ column.label }}

          <span v-if="sortBy === column.key">
            {{ sortOrder === "asc" ? "↑" : "↓" }}
          </span>
        </SV-Button>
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
              Total: {{ totalItems }} users
            </span>
          </div>
          <div class="flex items-center justify-between mt-4">
            <div class="flex items-center gap-2">
              <span class="text-sm">Rows:</span>
              <SV-Select v-model="pageSize">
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
                :has-prev="prevCursor !== null"
                :has-next="nextCursor !== null"
                :loading="loading"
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
