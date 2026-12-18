export const isAdmin = (user?: { role?: string } | null) =>
  user?.role?.toLowerCase() === "admin";
