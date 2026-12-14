// https://nuxt.com/docs/api/configuration/nuxt-config

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  components: [{ path: "~/components", pathPrefix: false }],
  modules: [
    "@nuxtjs/tailwindcss",
    "shadcn-nuxt",
    "@nuxt/image",
    "@vueuse/nuxt",
    "@pinia/nuxt",
  ],
  shadcn: {
    prefix: "SV-",
    componentDir: "@/components/ui",
  },
  runtimeConfig: {
    public: {
      apiBase: process.env.BASE_API || "",
    },
  },
});
