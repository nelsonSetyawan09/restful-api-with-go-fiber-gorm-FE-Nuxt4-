// Proteksi CSRF: tolak request pengubah data (POST/PUT/PATCH/DELETE) ke /api/*
// jika header Origin tidak ada atau berbeda dengan host aplikasi.
const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

export default defineEventHandler((event) => {
  if (SAFE_METHODS.includes(event.method)) return;

  const url = getRequestURL(event);
  if (!url.pathname.startsWith("/api/")) return;

  const forbidden = () =>
    createError({ statusCode: 403, statusMessage: "Origin tidak valid" });

  // browser selalu mengirim Origin pada POST/PUT/PATCH/DELETE
  const origin = getRequestHeader(event, "origin");
  if (!origin) throw forbidden();

  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    throw forbidden(); // mis. "null" atau nilai rusak
  }

  // Jika di belakang reverse proxy (Nginx/Cloudflare) dan semua POST jadi 403
  // setelah deploy, ganti baris di bawah menjadi:
  // const host = getRequestHost(event, { xForwardedHost: true });
  const host = url.host;

  if (originHost !== host) throw forbidden();
});
