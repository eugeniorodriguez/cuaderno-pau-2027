// Configuración de Vite. La wiki y las fuentes viven fuera de app/ (en ../wiki y ../raw), por eso se permite leer la carpeta padre.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { createReadStream, existsSync, statSync } from "node:fs";
import { cp } from "node:fs/promises";
import path from "node:path";

const PAU = path.resolve(import.meta.dirname, "../raw/pau");

/** Sirve los PDF oficiales de raw/pau en /pau/… (desarrollo) y los copia a dist/pau (build). */
function pdfsOficiales() {
  return {
    name: "pdfs-oficiales",
    configureServer(server) {
      server.middlewares.use("/pau", (req, res, next) => {
        const ruta = path.join(PAU, decodeURIComponent(req.url.split("?")[0]));
        if (!ruta.startsWith(PAU) || !ruta.endsWith(".pdf") || !existsSync(ruta) || !statSync(ruta).isFile()) return next();
        res.setHeader("Content-Type", "application/pdf");
        createReadStream(ruta).pipe(res);
      });
    },
    async writeBundle(opciones) {
      await cp(PAU, path.join(opciones.dir, "pau"), { recursive: true, filter: (f) => statSync(f).isDirectory() || f.endsWith(".pdf") });
    },
  };
}

/** PWA: se instala en el móvil; el temario y la wiki funcionan sin conexión. Nunca se actualiza sola (registerType: prompt). */
const pwa = VitePWA({
  registerType: "prompt",
  includeAssets: ["favicon.ico", "apple-touch-icon-180x180.png", "icono.svg"],
  manifest: {
    name: "Cuaderno PAU 2027",
    short_name: "Cuaderno PAU",
    description: "Temario, exámenes y wiki para preparar la PAU de Andalucía.",
    lang: "es",
    theme_color: "#d6453b",
    background_color: "#f6f5f1",
    display: "standalone",
    start_url: "/",
    icons: [
      { src: "pwa-64x64.png", sizes: "64x64", type: "image/png" },
      { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
      { src: "pwa-512x512.png", sizes: "512x512", type: "image/png" },
      { src: "maskable-icon-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  },
  workbox: {
    globPatterns: ["**/*.{js,css,html,ico,png,svg,webmanifest}"],
    globIgnores: ["pau/**"],
    maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
    navigateFallbackDenylist: [/^\/pau\//, /^\/__\//],
    runtimeCaching: [{
      // Los PDF oficiales se guardan al abrirlos (no se precargan: son cientos de megas).
      urlPattern: ({ url }) => url.pathname.startsWith("/pau/"),
      handler: "CacheFirst",
      options: { cacheName: "pdfs-pau", expiration: { maxEntries: 80 } },
    }],
  },
});

export default defineConfig({
  plugins: [react(), pdfsOficiales(), pwa],
  server: { port: 5174, fs: { allow: [".."] } },
});
