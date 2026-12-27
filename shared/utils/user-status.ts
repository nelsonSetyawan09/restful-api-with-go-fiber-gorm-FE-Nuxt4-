export const STATUS_USER_OPTIONS = [
  { label: "All status", value: "all" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
  { label: "Pending", value: "pending" },
] as const;

export type StatusUserFilter = (typeof STATUS_USER_OPTIONS)[number]["value"];

export type UserStatus = Exclude<StatusUserFilter, "all">;
