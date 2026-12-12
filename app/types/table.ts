/* app/types/table.ts */

export interface TableColumn<T> {
  key: keyof T | "select" | "actions";
  label: string;
  width?: number;
  minWidth?: number;
  sortable?: boolean;
  sticky?: "left" | "right";
  align?: "left" | "center" | "right";
}

export type SortDirection = "asc" | "desc";

export interface TableSort {
  key: string;
  direction: SortDirection;
}

export interface TablePagination {
  page: number;
  limit: number;
  total: number;
}
