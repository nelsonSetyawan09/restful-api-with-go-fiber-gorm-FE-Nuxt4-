export const useUsersStore = defineStore("useUsers", () => {
  const { $api } = useNuxtApp();
  const users = ref<User[]>([]);
  const meta = ref<MetaPagination | null>(null);

  async function fetchUsers(query: UsersQuery = {}) {
    try {
      const res = await $api<UsersResponse>("/api/admin/users", { query });
      users.value = res.data ?? [];
      meta.value = res.meta;
    } catch (e) {
      console.error(e); // atau tampilkan toast
    }
  }

  // sengaja tidak try/catch: biar pemanggil bisa menampilkan pesan error
  async function updateUser(
    id: number | string,
    payload: Partial<UpdateUserByAdminPayload>,
  ) {
    const res = await $api<UpdateUserByAdminResponse>(
      `/api/admin/users/${id}`,
      {
        method: "PATCH",
        body: payload,
      },
    );
    const i = users.value.findIndex((u) => u.id === res.data.id);
    if (i !== -1) users.value[i] = res.data; // sinkronkan baris tabel
    return res.data;
  }

  return { users, meta, fetchUsers, updateUser };
});
