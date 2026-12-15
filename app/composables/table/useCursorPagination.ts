import { ref } from "vue";

interface Options {
  defaultPageSize?: number;
}

export function useCursorPagination<T = number | string>(
  options: Options = {},
) {
  const pageSize = ref(options.defaultPageSize ?? 10);
  const cursor = ref<T | null>(null);

  const nextCursor = ref<T | null>(null);

  const prevCursor = ref<T | null>(null);

  function next() {
    if (nextCursor.value !== null) {
      cursor.value = nextCursor.value;
    }
  }

  function prev() {
    if (prevCursor.value !== null) {
      cursor.value = prevCursor.value;
    }
  }

  function resetCursor() {
    cursor.value = null;
  }

  function setCursors(next: T | null, prev: T | null) {
    nextCursor.value = next;
    prevCursor.value = prev;
  }

  return {
    pageSize,
    cursor,
    nextCursor,
    prevCursor,
    next,
    prev,
    resetCursor,
    setCursors,
  };
}
