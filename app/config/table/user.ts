/* app/config/tables/users.ts */

import type { TableColumn } from "@/types/table";

export const userColumns: TableColumn<User>[] = [
  { key: "select", label: "", width: 48, sticky: "left", align: "center" },
  { key: "id", label: "ID", width: 150, sticky: "left" },
  { key: "name", label: "Name", width: 360, sortable: true },
  { key: "email", label: "Email", width: 300 },
  { key: "address", label: "Address", width: 300 },
  { key: "phone", label: "Phone", width: 300 },
  { key: "status", label: "Status", width: 300 },
  { key: "product_count", label: "Product Count", width: 160 },

  { key: "created_at", label: "Created", width: 300, sortable: true },
  { key: "updated_at", label: "Updated", width: 300 },
  {
    key: "actions",
    label: "Actions",
    width: 160,
    sticky: "right",
    align: "center",
  },
];

export const userSortableKeys = userColumns
  .filter((c) => c.sortable)
  .map((c) => c.key) as (keyof User)[];
