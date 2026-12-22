export function useDebouncedSearch(
  source: Ref<string>,
  onSearch: (term: string) => void,
  delay = 600,
) {
  const input = ref(source.value);
  let timer: ReturnType<typeof setTimeout> | undefined;

  watch(input, (value) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const term = value.trim();
      if (term !== source.value) onSearch(term);
    }, delay);
  });

  watch(source, (value) => {
    if (value === input.value.trim()) return;
    clearTimeout(timer);
    input.value = value;
  });

  onBeforeUnmount(() => clearTimeout(timer));

  return input;
}
