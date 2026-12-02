// @lovable.dev/vite-tanstack-config already includes the core plugins — do NOT add them manually.
// Never set ssr.external or resolve.external, and never add compression plugins.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
  vite: {
    plugins: [
      VitePWA({
        outDir: "dist/client",
        filename: "sw.js",
        registerType: "autoUpdate",
        injectRegister: null,
        manifest: false,
        devOptions: { enabled: false },
        workbox: {
          navigateFallback: null,
          globPatterns: ["**/*.{js,css,ico,png,svg,woff2}"],
          maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
          importScripts: ["/push-sw.js"],
          runtimeCaching: [
            {
              urlPattern: ({ request, url }) =>
                request.mode === "navigate" && !url.pathname.startsWith("/~oauth") && !url.pathname.startsWith("/api/"),
              handler: "NetworkFirst",
            },
          ],
        },
      }),
    ],
  },
});
