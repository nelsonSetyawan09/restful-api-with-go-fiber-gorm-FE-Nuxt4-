import type { LoginPayload, LoginResponse } from "~/types/auth";

export const authService = {
  // Login
  async login(payload: LoginPayload): Promise<LoginResponse> {
    return $fetch<LoginResponse>("/api/auth/login", {
      method: "POST",
      body: payload,
    });
  },

  refresh(): Promise<{ status: number; message: string }> {
    return $fetch("/api/auth/refresh", {
      method: "POST",
    });
  },
};
