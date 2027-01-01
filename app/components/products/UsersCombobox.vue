<script setup lang="ts">
const selectedUser = defineModel<UserOption>();
const { fetchUsers } = useUsersStore();

const users = ref<User[]>([]);
const loading = ref(false);
const failed = ref(false);

const initial = selectedUser.value;
const term = ref(initial && initial.name !== initial.id ? initial.name : "");

const searchInput = useDebouncedSearch(term, (v) => (term.value = v), 1000);
let latestRequest = 0;

async function loadUsers() {
  const request = ++latestRequest;
  loading.value = true;

  const res = await fetchUsers({ search: term.value || undefined, limit: 10 });
  if (request !== latestRequest) return; // abaikan response lama

  failed.value = !res; // fetchUsers mengembalikan undefined kalau error
  users.value = res?.data ?? [];
  loading.value = false;
}

watch(selectedUser, (user) => {
  if (user) return;
  searchInput.value = "";
  term.value = "";
});

watch(term, loadUsers);

onMounted(loadUsers);
</script>

<template>
  <SV-Combobox
    v-model="selectedUser"
    by="id"
    ignore-filter
    :reset-search-term-on-select="false"
    :reset-search-term-on-blur="false"
  >
    <SV-ComboboxAnchor as-child>
      <SV-ComboboxTrigger as-child>
        <SV-Button variant="outline" class="w-[260px] justify-between">
          <span class="truncate">{{
            selectedUser?.name ?? "Pilih user..."
          }}</span>
          <Icon name="lucide:chevrons-up-down" class="opacity-50" />
        </SV-Button>
      </SV-ComboboxTrigger>
    </SV-ComboboxAnchor>

    <SV-ComboboxList class="w-[260px]">
      <SV-ComboboxInput v-model="searchInput" placeholder="Cari nama user..." />
      <SV-ComboboxEmpty>
        {{
          loading
            ? "Memuat..."
            : failed
              ? "Gagal memuat user."
              : "User tidak ditemukan."
        }}
      </SV-ComboboxEmpty>
      <SV-ComboboxGroup>
        <SV-ComboboxItem v-for="user in users" :key="user.id" :value="user">
          <span class="truncate">{{ user.name }}</span>
          <SV-ComboboxItemIndicator class="ml-auto">
            <Icon name="lucide:check" class="size-4" />
          </SV-ComboboxItemIndicator>
        </SV-ComboboxItem>
      </SV-ComboboxGroup>
    </SV-ComboboxList>
  </SV-Combobox>
</template>
