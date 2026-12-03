import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { respondToPhotos } from "./api/photos.js";

function mountPhotoApi(server) {
  server.middlewares.use("/api/photos", (req, res) => {
    const { status, body } = req.method === "GET"
      ? respondToPhotos(new URL(req.url || "/", "http://localhost"))
      : { status: 405, body: { error: "Use GET." } };
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify(body));
  });
}

export default defineConfig({
  build: { rollupOptions: { output: { onlyExplicitManualChunks: true, manualChunks(id) {
    if (id.includes("/node_modules/@firebase/firestore") || id.includes("/node_modules/firebase/firestore")) return "firestore";
    if (id.includes("/node_modules/@firebase/") || id.includes("/node_modules/firebase/")) return "firebase-core";
  } } } },
  plugins: [
    react(),
    { name: "contact-sheet-photo-api", configureServer: mountPhotoApi, configurePreviewServer: mountPhotoApi },
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["offline.html", "icons/*.png", "photos/{after-hours-01,first-light-02,studio-objects-01,blue-hour-03}.jpg"],
      manifest: {
        name: "Contact Sheet", short_name: "Contact Sheet", start_url: "/", scope: "/", display: "standalone",
        background_color: "#f0eee8", theme_color: "#f0eee8",
        icons: [192, 512].map((size) => ({ src: "/icons/contact-" + size + ".png", sizes: size + "x" + size, type: "image/png" })),
      },
      workbox: {
        navigateFallback: null,
        runtimeCaching: [
          {
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname === "/api/photos",
            handler: "NetworkFirst",
            options: { cacheName: "contact-public-api", networkTimeoutSeconds: 3, expiration: { maxEntries: 70, maxAgeSeconds: 604800 } },
          },
          {
            urlPattern: ({ request, url, sameOrigin }) => sameOrigin && request.destination === "image" && url.pathname.startsWith("/photos/"),
            handler: "CacheFirst",
            options: { cacheName: "contact-photo-thumbnails", expiration: { maxEntries: 100, maxAgeSeconds: 604800 } },
          },
          {
            urlPattern: ({ request, url, sameOrigin }) => sameOrigin && request.mode === "navigate"
              && /^\/(?:photos(?:\/\d+)?|about|projects|dashboard)\/?$/.test(url.pathname),
            handler: "NetworkFirst",
            options: { cacheName: "contact-app-pages", networkTimeoutSeconds: 3, precacheFallback: { fallbackURL: "/index.html" } },
          },
          {
            urlPattern: ({ request, sameOrigin }) => sameOrigin && request.mode === "navigate",
            handler: "NetworkOnly",
            options: { precacheFallback: { fallbackURL: "/offline.html" } },
          },
        ],
      },
    }),
  ],
});
