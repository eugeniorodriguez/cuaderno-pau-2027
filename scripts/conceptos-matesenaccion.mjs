// Trae los conceptos de Matemáticas de 2º de Bachillerato desde matesenaccion.com
// (explicación, animaciones y vídeos por concepto) y los guarda en raw/matesenaccion/conceptos.json.
//
//   node scripts/conceptos-matesenaccion.mjs

import { writeFile, readFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const SITIO = "https://matesenaccion.com";
const RAIZ = path.resolve(import.meta.dirname, "..");
const SALIDA = path.join(RAIZ, "raw", "matesenaccion", "conceptos.json");
const CURSOS = { "2bach": "matematicas-ii", "2ccss": "matematicas-aplicadas-a-las-cc-sociales-ii" };

const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
const texto = (s = "") => s.replace(/<small>.*?<\/small>/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()
  .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

const sitemap = await (await fetch(`${SITIO}/sitemap.xml`)).text();
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  .filter((u) => /\/(2bach|2ccss)\/[^/]+\/$/.test(u) && !u.includes("/glosario/"));

// Mantenemos lo que ya existía (p. ej. conceptos de otras asignaturas añadidos a la wiki).
const salida = existsSync(SALIDA) ? JSON.parse(await readFile(SALIDA, "utf8")) : {};
for (const id of Object.values(CURSOS)) salida[id] = [];

for (const url of urls) {
  const curso = url.split("/")[3];
  const html = await (await fetch(url)).text();
  const titulo = texto(html.match(/<h1[^>]*>(.*?)<\/h1>/s)?.[1]);
  const descripcion = texto(html.match(/<meta name="description" content="([^"]*)"/)?.[1]);
  const apartados = [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/gs)].map((m) => texto(m[1]))
    .filter((h) => h && !["Preguntas frecuentes", "Problemas resueltos", "Relacionados"].includes(h));
  const videos = [...new Set([...html.matchAll(/https:\/\/(?:youtu\.be\/[\w-]+|(?:www\.)?youtube\.com\/shorts\/[\w-]+)/g)].map((m) => m[0]))];
  salida[CURSOS[curso]].push({
    id: url.split("/")[4], titulo, descripcion, apartados, videos, url, fuente: "matesenaccion",
  });
  console.log(`  ✓ ${curso} · ${titulo} (${videos.length} vídeos)`);
  await pausa(300);
}

await mkdir(path.dirname(SALIDA), { recursive: true });
await writeFile(SALIDA, JSON.stringify(salida, null, 2));
console.log(`✔ ${urls.length} conceptos → raw/matesenaccion/conceptos.json`);
