export default defineEventHandler(async (event): Promise<UsersResponse> => {
  const query = getQuery<UsersQuery>(event);
  return await authedBackend<UsersResponse>(event, "/admin/users", { query });
});
