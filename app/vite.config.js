// Configuración de Vite. La wiki y las fuentes viven fuera de app/ (en ../wiki y ../raw), por eso se permite leer la carpeta padre.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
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

export default defineConfig({
  plugins: [react(), pdfsOficiales()],
  server: { port: 5174, fs: { allow: [".."] } },
});
