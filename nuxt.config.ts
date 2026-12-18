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
  ],
  shadcn: {
    prefix: "SV-",
    componentDir: "@/components/ui",
  },
  runtimeConfig: {
    apiBase: process.env.NUXT_API_BASE || "",
    public: {},
  },
});
