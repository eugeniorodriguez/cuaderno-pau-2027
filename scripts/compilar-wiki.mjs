// Compila la wiki (patrón LLM Wiki de Karpathy): wiki/<asignatura>/*.md  →  public/datos/wiki.json
//
// Cada concepto es un .md con una cabecera sencilla:
//   ---
//   titulo: La Constitución de 1812
//   bloque: Bloque 5 · La crisis del Antiguo Régimen
//   orden: 2
//   descripcion: Una frase que resume el concepto.
//   fuente: Orientaciones PAU 2026-2027 (Junta de Andalucía)
//   ---
//   Cuerpo en Markdown. Los enlaces entre conceptos se escriben [[id-del-concepto]] o [[id|texto]].
//
// El script comprueba que cada [[enlace]] existe y calcula los "enlazado desde" (backlinks).
// Uso: node scripts/compilar-wiki.mjs
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, basename } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = fileURLToPath(new URL("..", import.meta.url));
const WIKI = join(RAIZ, "wiki");
const SALIDA = join(RAIZ, "public/datos/wiki.json");

function leer(texto, archivo) {
  const m = texto.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`${archivo}: falta la cabecera ---`);
  const meta = Object.fromEntries(m[1].split("\n").filter(Boolean).map((l) => {
    const i = l.indexOf(":");
    return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
  }));
  return { meta, cuerpo: m[2].trim() };
}

const wiki = {};
const errores = [];
for (const asig of (await readdir(WIKI, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name)) {
  const archivos = (await readdir(join(WIKI, asig))).filter((f) => f.endsWith(".md")).sort();
  const conceptos = [];
  for (const f of archivos) {
    const { meta, cuerpo } = leer(await readFile(join(WIKI, asig, f), "utf8"), `${asig}/${f}`);
    if (!meta.titulo) errores.push(`${asig}/${f}: falta titulo`);
    conceptos.push({
      id: basename(f, ".md"),
      titulo: meta.titulo,
      bloque: meta.bloque ?? "",
      orden: Number(meta.orden ?? 99),
      descripcion: meta.descripcion ?? "",
      fuente: meta.fuente ?? "",
      cuerpo,
      enlaces: [...new Set([...cuerpo.matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g)].map((x) => x[1].trim()))],
    });
  }
  const ids = new Set(conceptos.map((c) => c.id));
  for (const c of conceptos) {
    for (const e of c.enlaces) if (!ids.has(e)) errores.push(`${asig}/${c.id}: enlace roto [[${e}]]`);
    c.enlazadoDesde = conceptos.filter((o) => o.enlaces.includes(c.id)).map((o) => o.id);
  }
  // Orden: el de los bloques tal y como aparecen, y dentro de cada bloque, por "orden".
  const bloques = [...new Set(conceptos.sort((a, b) => a.orden - b.orden).map((c) => c.bloque))];
  conceptos.sort((a, b) => bloques.indexOf(a.bloque) - bloques.indexOf(b.bloque) || a.orden - b.orden);
  wiki[asig] = conceptos;
  console.log(`✔ ${asig}: ${conceptos.length} conceptos`);
}

if (errores.length) { console.error(errores.map((e) => "✗ " + e).join("\n")); process.exit(1); }
await writeFile(SALIDA, JSON.stringify(wiki, null, 1));
console.log(`→ ${SALIDA.replace(RAIZ, "")}`);
