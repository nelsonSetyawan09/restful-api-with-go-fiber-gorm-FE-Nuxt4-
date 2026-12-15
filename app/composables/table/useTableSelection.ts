import { computed, shallowRef, type Ref } from "vue";

export function useTableSelection<T extends object, K extends keyof T>(
  rows: Ref<T[]>,
  key: K,
) {
  const selectedIds = shallowRef(new Set<T[K]>());

  const selectedRows = computed(() => {
    return rows.value.filter((row) => selectedIds.value.has(row[key]));
  });

  const isAllSelected = computed(() => {
    return (
      rows.value.length > 0 &&
      rows.value.every((row) => selectedIds.value.has(row[key]))
    );
  });

  function toggleRowSelection(row: T) {
    const id = row[key];

    const next = new Set(selectedIds.value);

    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }

    selectedIds.value = next;
  }

  function toggleAllSelection() {
    if (isAllSelected.value) {
      clearSelection();
      return;
    }

    selectedIds.value = new Set([
      ...selectedIds.value,
      ...rows.value.map((row) => row[key]),
    ]);
  }

  function clearSelection() {
    selectedIds.value = new Set();
  }

  function isSelected(row: T) {
    return selectedIds.value.has(row[key]);
  }

  return {
    selectedIds,
    selectedRows,
    isAllSelected,
    toggleRowSelection,
    toggleAllSelection,
    clearSelection,
    isSelected,
  };
}
