import type { RefreshTokenResponse } from "~/types/auth";

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event);

  let accessToken = getCookie(event, "access_token");
  const refreshToken = getCookie(event, "refresh_token");

  console.log("=== ME DEBUG ===");
  console.log("Access token:", accessToken ? "ADA" : "TIDAK ADA");
  console.log("Refresh token:", refreshToken ? "ADA" : "TIDAK ADA");

  // Mengambil data user dari backend
  const requestMe = async (token: string) => {
    return await $fetch(`${config.public.apiBase}/auth/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  };

  // Menghapus cookie autentikasi
  const clearAuthCookies = () => {
    deleteCookie(event, "access_token", { path: "/" });
    deleteCookie(event, "refresh_token", { path: "/" });
  };

  // Refresh access token
  const refreshAccessToken = async (): Promise<string> => {
    if (!refreshToken) {
      throw createError({
        statusCode: 401,
        statusMessage: "Unauthorized",
        message: "Refresh token tidak tersedia",
      });
    }

    console.log("=== REFRESH TOKEN ===");
    console.log("Mencoba refresh token...");

    const response = await $fetch<RefreshTokenResponse>(
      `${config.public.apiBase}/auth/refresh`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: {
          refresh_token: refreshToken,
        },
      },
    );

    console.log("Refresh berhasil");

    const newAccessToken = response.data.access_token;
    const newRefreshToken = response.data.refresh_token;
    console.log("newAccessToken", newAccessToken);
    console.log("newRefreshToken", newRefreshToken);

    // Simpan access token baru
    setCookie(event, "access_token", newAccessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
      maxAge: response.data.expires_in,
    });

    // Simpan refresh token baru (rotation)
    setCookie(event, "refresh_token", newRefreshToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
      maxAge: response.data.refresh_expires_in,
    });

    console.log("ACCESS TOKEN COOKIE SET");
    console.log("REFRESH TOKEN COOKIE SET");

    return newAccessToken;
  };

  try {
    // 1. Jika access token tersedia, coba gunakan
    if (accessToken) {
      try {
        return await requestMe(accessToken);
      } catch (error: any) {
        const status = error.statusCode ?? error.status;

        // Jangan refresh jika error bukan 401
        if (status !== 401) {
          throw error;
        }

        console.log("Access token expired/invalid, mencoba refresh...");
      }
    }

    // 2. Access token tidak tersedia atau sudah expired
    accessToken = await refreshAccessToken();

    // 3. Request ulang menggunakan access token baru
    try {
      return await requestMe(accessToken);
    } catch (error: any) {
      const status = error.statusCode ?? error.status;

      // Jika access token baru ditolak backend
      if (status === 401) {
        clearAuthCookies();
      }

      throw error;
    }
  } catch (error: any) {
    console.log("=== ME ERROR ===");
    console.log("Status:", error.statusCode ?? error.status);
    console.log("Message:", error.data?.message ?? error.message);

    // Hapus cookie jika refresh token ditolak
    const status = error.statusCode ?? error.status;

    if (status === 401) {
      clearAuthCookies();
    }

    throw createError({
      statusCode: status ?? 500,
      statusMessage: error.statusMessage ?? "Authentication Error",
      message: error.data?.message ?? error.message ?? "Authentication failed",
    });
  }
});
