<!-- app/components/features/table/TableBaseGridTable.vue -->
<script setup lang="ts" generic="T extends object">
import type { CSSProperties } from "vue";
import type { TableColumn } from "~/types/table";

interface Props {
  rows: T[];
  columns: TableColumn<T>[];
  loading?: boolean;
  emptyText?: string;
  height?: string | number;
  sortBy?: keyof T | null;
  sortOrder?: SortOrder;
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  emptyText: "No data available",
  rows: () => [],
  sortBy: null,
  sortOrder: SORT_ORDER.ASC,
});

const emit = defineEmits<{
  (e: "sort", key: keyof T): void;
}>();

// ==========================================
// WIDTH OBSERVER
// ==========================================

const wrapperRef = ref<HTMLDivElement | null>(null);
const containerWidth = ref(0);

let resizeObserver: ResizeObserver | null = null;

onMounted(() => {
  if (!wrapperRef.value) return;

  resizeObserver = new ResizeObserver((entries) => {
    const entry = entries[0];

    if (!entry) return;

    containerWidth.value = Math.floor(entry.contentRect.width);
  });

  resizeObserver.observe(wrapperRef.value);

  containerWidth.value = Math.floor(wrapperRef.value.clientWidth);
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
});

// ==========================================
// COMPUTED
// ==========================================

const isReady = computed(() => containerWidth.value > 0);

const hasRows = computed(() => props.rows.length > 0);

const emptyMessage = computed(() => props.emptyText);

const tableHeight = computed(() => {
  if (!props.height) return "auto";

  return typeof props.height === "number" ? `${props.height}px` : props.height;
});

// ==========================================
// GRID COLUMNS
// ==========================================

const columnWidths = computed(() => {
  const columns = props.columns;

  if (!columns.length) return [];

  const fixedWidth = columns.reduce(
    (total, column) => total + (column.width ?? 0),
    0,
  );

  const flexibleColumns = columns.filter(
    (column) => column.width === undefined,
  );

  const minimumFlexibleWidth = flexibleColumns.reduce(
    (total, column) => total + (column.minWidth ?? 100),
    0,
  );

  const remainingWidth = Math.max(
    containerWidth.value - fixedWidth,
    minimumFlexibleWidth,
  );

  const flexibleWidth =
    flexibleColumns.length > 0
      ? Math.max(
          0,
          (remainingWidth - minimumFlexibleWidth) / flexibleColumns.length,
        )
      : 0;

  return columns.map((column) => {
    if (column.width !== undefined) {
      return column.width;
    }

    return (column.minWidth ?? 100) + flexibleWidth;
  });
});

const gridTemplateColumns = computed(() => {
  return columnWidths.value.map((width) => `${width}px`).join(" ");
});

const totalTableWidth = computed(() => {
  return `${columnWidths.value.reduce((total, width) => total + width, 0)}px`;
});

const gridStyle = computed<CSSProperties>(() => ({
  display: "grid",
  gridTemplateColumns: gridTemplateColumns.value,
  minWidth: totalTableWidth.value,
}));

// ==========================================
// STICKY COLUMN
// ==========================================

function getStickyStyle(
  columnIndex: number,
  type: "header" | "body",
): CSSProperties {
  const column = props.columns[columnIndex];

  if (!column?.sticky) return {};

  const style: CSSProperties = {
    position: "sticky",
    zIndex: type === "header" ? 30 : 10,
    backgroundColor: type === "header" ? "#e5e7eb" : "white",
  };

  // STICKY LEFT
  if (column.sticky === "left") {
    const left = props.columns
      .slice(0, columnIndex)
      .filter((item) => item.sticky === "left")
      .reduce((total, item) => total + (item.width ?? item.minWidth ?? 100), 0);

    style.left = `${left}px`;
    style.boxShadow = "2px 0 4px rgba(0,0,0,.08)";
  }

  // STICKY RIGHT
  if (column.sticky === "right") {
    const right = props.columns
      .slice(columnIndex + 1)
      .filter((item) => item.sticky === "right")
      .reduce((total, item) => total + (item.width ?? item.minWidth ?? 100), 0);

    style.right = `${right}px`;
    style.boxShadow = "-2px 0 4px rgba(0,0,0,.08)";
  }

  return style;
}

// ==========================================
// CELL VALUE
// ==========================================

function getCellValue(row: T, column: TableColumn<T>): unknown {
  if (column.key === "select" || column.key === "actions") {
    return undefined;
  }

  return row[column.key as keyof T];
}

// ==========================================
// ALIGNMENT
// ==========================================

function getAlignment(column: TableColumn<T>) {
  switch (column.align) {
    case "center":
      return "text-center";

    case "right":
      return "text-right";

    default:
      return "text-left";
  }
}

// ======================
// sortable
// ======================

function getAriaSort(
  column: TableColumn<T>,
): "ascending" | "descending" | "none" | undefined {
  if (!column.sortable) return undefined;
  if (props.sortBy !== column.key) return "none";
  return props.sortOrder === SORT_ORDER.ASC ? "ascending" : "descending";
}

// ==========================================
// ROW KEY
// ==========================================

function getRowKey(row: T, index: number): string | number {
  const record = row as Record<string, unknown>;

  const key = record.key;

  if (typeof key === "string" || typeof key === "number") {
    return key;
  }

  return index;
}
</script>

<template>
  <div class="relative overflow-hidden rounded border bg-white">
    <!-- HEADER -->
    <div
      v-if="$slots.header"
      class="flex items-center justify-between gap-4 border-b px-4 py-3"
    >
      <div class="min-w-0 flex-1">
        <slot name="header" />
      </div>
    </div>

    <!-- GRID TABLE -->
    <div
      ref="wrapperRef"
      class="table-scroll-container relative overflow-auto overscroll-contain scroll-smooth"
      :style="{ height: tableHeight }"
    >
      <template v-if="isReady">
        <!-- TABLE HEADER -->
        <div class="sticky top-0 z-20" :style="gridStyle">
          <div
            v-for="(column, index) in columns"
            :key="String(column.key)"
            class="border-r border-b border-gray-300 bg-gray-200 px-4 py-3 text-sm font-semibold last:border-r-0"
            :style="getStickyStyle(index, 'header')"
            :class="getAlignment(column)"
            :aria-sort="getAriaSort(column)"
          >
            <slot :name="`header-${String(column.key)}`" :column="column">
              <button
                v-if="column.sortable"
                type="button"
                class="flex w-full cursor-pointer items-center justify-between gap-2 font-semibold"
                @click="emit('sort', column.key as keyof T)"
              >
                <span>{{ column.label }}</span>
                <span v-if="sortBy === column.key">
                  {{ sortOrder === SORT_ORDER.ASC ? "↑" : "↓" }}
                </span>
                <span v-else class="opacity-30">↕</span>
              </button>
              <template v-else>{{ column.label }}</template>
            </slot>
          </div>
        </div>

        <!-- LOADING -->
        <div
          v-if="loading && !hasRows"
          class="flex items-center justify-center py-10 text-sm text-gray-500"
        >
          <slot name="loading">
            <div class="flex items-center gap-2">
              <span
                class="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-transparent"
              />

              <span>Loading...</span>
            </div>
          </slot>
        </div>

        <!-- EMPTY STATE -->
        <div
          v-else-if="!hasRows"
          class="flex items-center justify-center py-10 text-sm text-gray-500"
        >
          <slot name="empty">
            {{ emptyMessage }}
          </slot>
        </div>

        <!-- TABLE BODY -->
        <template v-else>
          <div
            v-for="(row, rowIndex) in rows"
            :key="getRowKey(row, rowIndex)"
            class="grid"
            :style="gridStyle"
          >
            <div
              v-for="(column, columnIndex) in columns"
              :key="String(column.key)"
              class="border-r border-b border-gray-200 px-4 py-3 text-sm last:border-r-0"
              :style="getStickyStyle(columnIndex, 'body')"
              :class="[
                getAlignment(column),
                {
                  'flex items-center justify-center whitespace-nowrap':
                    column.key === 'actions' || column.key === 'select',

                  'break-words whitespace-normal':
                    column.key !== 'actions' && column.key !== 'select',
                },
              ]"
            >
              <slot
                :name="`cell-${String(column.key)}`"
                :row="row"
                :value="getCellValue(row, column)"
                :index="rowIndex"
              >
                {{ getCellValue(row, column) }}
              </slot>
            </div>
          </div>
        </template>
      </template>
    </div>

    <!-- LOADING OVERLAY -->
    <div
      v-if="loading && hasRows"
      class="absolute inset-0 z-30 flex items-center justify-center bg-white/40 backdrop-blur-[1px]"
    >
      <slot name="loading">
        <div class="flex items-center gap-2 font-semibold text-gray-600">
          <span
            class="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-transparent"
          />

          <span>Loading...</span>
        </div>
      </slot>
    </div>

    <!-- FOOTER -->
    <div
      v-if="$slots.footer"
      class="flex items-center justify-between gap-4 border-t px-4 py-3 text-sm w-full"
    >
      <slot name="footer" />
    </div>
  </div>
</template>

<style scoped>
.table-scroll-container {
  /* Smooth scrolling */
  scroll-behavior: smooth;

  /* Improve touchpad and touch scrolling */
  -webkit-overflow-scrolling: touch;

  /* Prevent scroll chaining */
  overscroll-behavior: contain;

  /* Reduce rendering overhead */
  contain: paint;
}

/* Scrollbar */
.table-scroll-container::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.table-scroll-container::-webkit-scrollbar-track {
  background: #f3f4f6;
}

.table-scroll-container::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 999px;
}

.table-scroll-container::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* Firefox */
.table-scroll-container {
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 #f3f4f6;
}
</style>
