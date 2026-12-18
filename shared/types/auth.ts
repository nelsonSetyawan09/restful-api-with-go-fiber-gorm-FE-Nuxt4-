import type { User } from "./user";
import type { BaseResponse } from "./base-error";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse extends BaseResponse {
  data: {
    access_token: string;
    refresh_token: string;
    token_type: string;
    expires_in: number;
    refresh_expires_in: number;
    user: User;
  };
}

export interface RefreshTokenResponse extends BaseResponse {
  data: {
    access_token: string;
    refresh_token: string;
    token_type: string;
    expires_in: number;
    refresh_expires_in: number;
  };
}

export interface MeResponse extends BaseResponse {
  data: User;
}

export interface SessionTokens {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  accessExpiresAt: number; // epoch ms
  refreshExpiresAt: number; // epoch ms
}
