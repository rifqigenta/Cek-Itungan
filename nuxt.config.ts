import { defineNuxtConfig } from "nuxt/config";

export default defineNuxtConfig({
  ssr: false, // SPA mode

  modules: ["@pinia/nuxt", "@nuxtjs/tailwindcss"],

  css: ["~/assets/css/main.css"],

  typescript: {
    strict: true,
    typeCheck: true,
  },

  devtools: { enabled: true },
});
