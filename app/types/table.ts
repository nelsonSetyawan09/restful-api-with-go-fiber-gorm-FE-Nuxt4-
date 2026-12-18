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

export interface TableSort {
  key: string;
  direction: SortOrder;
}

export interface TablePagination {
  page: number;
  limit: number;
  total: number;
}
