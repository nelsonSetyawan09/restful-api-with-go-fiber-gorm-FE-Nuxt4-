export type UserEditForm = Pick<User, "name" | "address" | "status">;
export type UserEditItem = UserEditForm & Pick<User, "id">;
