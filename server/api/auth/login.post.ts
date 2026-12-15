import type { LoginPayload, LoginResponse } from "~/types/auth";

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const body = await readBody<LoginPayload>(event);

  try {
    const response = await $fetch<LoginResponse>(
      `${config.public.apiBase}/auth/login`,
      {
        method: "POST",
        body,
      },
    );

    // Access Token
    setCookie(event, "access_token", response.data.access_token, {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
      maxAge: response.data.expires_in,
    });

    // Refresh Token
    setCookie(event, "refresh_token", response.data.refresh_token, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      path: "/",
      maxAge: response.data.refresh_expires_in,
    });

    return {
      status: response.status,
      message: response.message,
      data: {
        user: response.data.user,
      },
    };
  } catch (error: any) {
    throw createError({
      statusCode: error.status || 401,
      statusMessage: error.message || "Login gagal",
      data: null,
    });
  }
});
