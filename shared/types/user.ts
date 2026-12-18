import type { SortOrder } from "../utils/sort";

export interface User {
  id: number;
  name: string;
  email: string;
  address?: string;
  phone?: string;
  role: string;
  created_at: string;
  updated_at: string;
}

export interface UsersQuery {
  search?: string;
  sort_by?: string;
  sort_order?: SortOrder;
  page?: number;
  limit?: number;
}

export interface MetaPagination {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface UsersResponse extends BaseResponse {
  data: User[] | null;
  meta: MetaPagination | null;
}
