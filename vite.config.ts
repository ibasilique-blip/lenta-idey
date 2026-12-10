import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

const base = "/lenta-idey/";

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      // autoUpdate + skipWaiting: новая версия ставится сама и подхватывается при следующем открытии.
      registerType: "autoUpdate",
      injectRegister: null,
      includeAssets: ["favicon.ico", "favicon-32.png", "apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png"],
      manifest: {
        name: "Лента идей",
        short_name: "Лента идей",
        description: "Книги по одной мысли. Короткие колоды на пару минут.",
        lang: "ru",
        dir: "ltr",
        start_url: base,
        scope: base,
        display: "standalone",
        orientation: "portrait",
        background_color: "#FF6B43",
        theme_color: "#FF6B43",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "icons/icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
          { src: "icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        globPatterns: ["**/*.{js,css,html,svg,png,webmanifest}"],
        navigateFallback: "index.html",
        navigateFallbackDenylist: [/^\/lenta-idey\/assets\//],
      },
    }),
  ],
});
