export const STATUS_PRODUCT_OPTIONS = [
  { label: "All status", value: "all" },
  { label: "Draft", value: "draft" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
  { label: "Suspend", value: "suspend" },
] as const;

export type StatusProductFilter =
  (typeof STATUS_PRODUCT_OPTIONS)[number]["value"];

export type ProductStatus = Exclude<StatusProductFilter, "all">;
