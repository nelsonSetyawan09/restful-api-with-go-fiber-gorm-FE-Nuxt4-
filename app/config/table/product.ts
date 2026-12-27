/* app/config/tables/users.ts */

import type { TableColumn } from "@/types/table";

export const productColumns: TableColumn<Product>[] = [
  { key: "select", label: "", width: 48, sticky: "left", align: "center" },
  { key: "id", label: "ID", width: 160, sticky: "left" },
  { key: "name", label: "Name", width: 360, sortable: true },
  { key: "image_url", label: "Image URL", width: 360, sortable: true },
  { key: "description", label: "Description", width: 360, sortable: true },
  { key: "status", label: "Status", width: 300 },
  { key: "user_id", label: "User ID", width: 180 },
  { key: "user_name", label: "User Name", width: 220 },
  { key: "user_email", label: "User Email", width: 220 },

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

export const productSortableKeys = productColumns
  .filter((c) => c.sortable)
  .map((c) => c.key) as (keyof User)[];
