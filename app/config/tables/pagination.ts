export interface PaginationConfig {
  defaultPageSize: number;
  pageSizeOptions: number[];
}

export const paginationConfig = {
  users: {
    defaultPageSize: 10,
    pageSizeOptions: [5, 10, 25, 50, 100],
  },

  products: {
    defaultPageSize: 10,
    pageSizeOptions: [10, 25, 50, 100, 250],
  },

  orders: {
    defaultPageSize: 25,
    pageSizeOptions: [25, 50, 100, 250, 500],
  },
} satisfies Record<string, PaginationConfig>;
