export const UserRole = {
  ADMIN: "admin",
  USER: "user",
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const isAdmin = (user?: { role?: string } | null) =>
  user?.role?.toLowerCase() === UserRole.ADMIN;
