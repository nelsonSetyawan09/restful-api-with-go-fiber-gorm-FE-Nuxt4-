export interface User {
  id: string;
  name: string;
  email: string;
  address?: string;
  phone?: string;
  role: string;
  status: UserStatus;
  product_count: number;
  created_at: string;
  updated_at: string;
}

export type UserOption = Pick<User, "id" | "name">;

export interface UsersQuery {
  search?: string;
  sort_by?: string;
  sort_order?: SortOrder;
  status?: string;
  page?: number;
  limit?: number;
}

export interface UsersResponse extends BaseResponse {
  data: User[] | null;
  meta: MetaPagination | null;
}

export interface UpdateUserByAdminPayload {
  name: string;
  address?: string | null;
  status?: string | null;
}

export interface UpdateUserByAdminResponse extends BaseResponse {
  data: User;
}
