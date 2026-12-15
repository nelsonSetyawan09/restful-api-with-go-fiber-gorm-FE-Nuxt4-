import type { RefreshTokenResponse } from "~/types/auth";

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event);

  console.log("Cookie header:", getHeader(event, "cookie"));

  const refreshToken = getCookie(event, "refresh_token");

  console.log("Refresh token:", refreshToken ? "Tersedia" : "Tidak tersedia");

  if (!refreshToken) {
    throw createError({
      statusCode: 401,
      statusMessage: "Refresh token tidak tersedia",
    });
  }

  try {
    const response = await $fetch<RefreshTokenResponse>(
      `${config.public.apiBase}/auth/refresh`,
      {
        method: "POST",
        body: {
          refresh_token: refreshToken,
        },
      },
    );

    setCookie(event, "access_token", response.data.access_token, {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
      maxAge: response.data.expires_in,
    });

    setCookie(event, "refresh_token", response.data.refresh_token, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      path: "/",
      maxAge: response.data.refresh_expires_in,
    });

    return {
      message: "Token berhasil diperbarui",
    };
  } catch (err: any) {
    deleteCookie(event, "access_token", { path: "/" });
    deleteCookie(event, "refresh_token", { path: "/" });

    throw createError({
      statusCode: 401,
      statusMessage: err.message,
    });
  }
});
