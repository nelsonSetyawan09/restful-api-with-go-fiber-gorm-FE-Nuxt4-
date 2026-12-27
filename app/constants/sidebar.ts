import type { MenuItem } from "~/types/menu";
export const MENU_ITEMS: MenuItem[] = [
  {
    title: "Users Table",
    path: "/users",
    icon: "majesticons:users",
  },
  {
    title: "Product Table",
    path: "/products",
    icon: "lucide:package",
  },
] as const;
