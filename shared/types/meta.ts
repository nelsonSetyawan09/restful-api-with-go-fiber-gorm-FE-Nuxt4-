import type { SortOrder } from "../utils/sort";

export interface MetaPagination {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}
