// Configuración de Vite. La wiki vive fuera de app/ (en ../wiki), por eso se permite leer la carpeta padre.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { port: 5174, fs: { allow: [".."] } },
});
