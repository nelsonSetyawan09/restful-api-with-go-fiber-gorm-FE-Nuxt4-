export const useUsersStore = defineStore("useUsers", () => {
  const { $api } = useNuxtApp();

  async function fetchUsers(query: UsersQuery = {}) {
    try {
      const res = await $api<UsersResponse>("/api/admin/users", { query });
      return res;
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
    return res;
  }

  return { fetchUsers, updateUser };
});
