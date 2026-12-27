<script setup lang="ts">
import { Check, ChevronsUpDown } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxAnchor,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/ui/combobox";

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
  <Combobox
    v-model="selectedUser"
    by="id"
    ignore-filter
    :reset-search-term-on-select="false"
    :reset-search-term-on-blur="false"
  >
    <ComboboxAnchor as-child>
      <ComboboxTrigger as-child>
        <Button variant="outline" class="w-[260px] justify-between">
          <span class="truncate">{{
            selectedUser?.name ?? "Pilih user..."
          }}</span>
          <ChevronsUpDown class="opacity-50" />
        </Button>
      </ComboboxTrigger>
    </ComboboxAnchor>

    <ComboboxList class="w-[260px]">
      <ComboboxInput v-model="searchInput" placeholder="Cari nama user..." />
      <ComboboxEmpty>
        {{
          loading
            ? "Memuat..."
            : failed
              ? "Gagal memuat user."
              : "User tidak ditemukan."
        }}
      </ComboboxEmpty>
      <ComboboxGroup>
        <ComboboxItem v-for="user in users" :key="user.id" :value="user">
          <span class="truncate">{{ user.name }}</span>
          <ComboboxItemIndicator class="ml-auto">
            <Check />
          </ComboboxItemIndicator>
        </ComboboxItem>
      </ComboboxGroup>
    </ComboboxList>
  </Combobox>
</template>
