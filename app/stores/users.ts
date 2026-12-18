export const useUsersStore = defineStore("useUsers", () => {
  const { $api } = useNuxtApp();
  const users = ref<User[]>([]);
  const meta = ref<MetaPagination | null>(null);

  async function fetchUsers(query: UsersQuery = {}) {
    console.log("usetores");
    try {
      const res = await $api<UsersResponse>("/api/admin/users", { query });
      users.value = res.data ?? [];
      meta.value = res.meta;
    } catch (e) {
      console.error(e); // atau tampilkan toast
    }
  }

  return { users, meta, fetchUsers };
});
