// https://nuxt.com/docs/api/configuration/nuxt-config

export default defineNuxtConfig({
  ssr: false,
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  components: [{ path: "~/components", pathPrefix: false }],
  modules: [
    "@nuxtjs/tailwindcss",
    "shadcn-nuxt",
    "@nuxt/image",
    "@vueuse/nuxt",
    "@pinia/nuxt",
    "nuxt-auth-utils",
    "@nuxt/icon/module",
  ],
  icon: {
    mode: "svg",
    clientBundle: {
      scan: true,
      // nama icon yang ditulis di file .ts tidak ikut ter-scan
      icons: ["majesticons:users", "lucide:package"],
    },
  },
  shadcn: {
    prefix: "SV-",
    componentDir: "@/components/ui",
  },
  runtimeConfig: {
    apiBase: process.env.NUXT_API_BASE || "",
    session: {
      name: "nuxt-session",
      maxAge: 60 * 60 * 24 * 7, // 7 hari: samakan dengan refresh_expires_in dari backend
      cookie: {
        httpOnly: true, // tidak bisa dibaca JavaScript (mencegah pencurian via XSS)
        secure: process.env.NODE_ENV === "production", // hanya lewat HTTPS di production
        sameSite: "lax",
        path: "/",
      },
    },
    public: {},
  },
  imports: {
    dirs: ["composables/**"],
  },
});
