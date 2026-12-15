import type { User } from "~/types/user";

interface BaseResponse {
  status: number;
  message: string;
}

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

export interface ErrorResponse {
  statusCode: number;
  statusMessage: string;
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
