/* app/config/tables/users.ts */

import type { TableColumn } from "@/types/table";
import type { User } from "@/types/user";

export const userColumns: TableColumn<User>[] = [
  { key: "select", label: "", width: 148, sticky: "left", align: "center" },
  { key: "id", label: "ID", width: 180, sticky: "left" },
  { key: "img", label: "Image", width: 300 },
  { key: "userName", label: "Name", width: 360, sortable: true },
  { key: "email", label: "Email", width: 300 },
  { key: "address", label: "Address", width: 300 },
  { key: "phone", label: "Phone", width: 300 },
  { key: "status", label: "Status", width: 300 },
  { key: "country", label: "Country", width: 300 },
  { key: "company", label: "Company", width: 330 },
  {
    key: "actions",
    label: "Actions",
    width: 310,
    sticky: "right",
    align: "center",
  },
];
