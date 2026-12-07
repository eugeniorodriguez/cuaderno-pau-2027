// Scraping de los exámenes PAU de Andalucía (web oficial de la Junta).
//
//   node scripts/scraping-examenes.mjs            → descarga lo que falte y regenera el catálogo
//   node scripts/scraping-examenes.mjs --solo-catalogo   → no descarga nada nuevo
//
// Buenas prácticas: una petición cada vez, con pausa entre descargas, y solo lo que falta.
// La fuente se cita en la app. Ruta permitida por https://www.juntadeandalucia.es/robots.txt.

import { mkdir, writeFile, readFile, readdir, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";

const FUENTE = "https://www.juntadeandalucia.es/economiaconocimientoempresasyuniversidad/sguit/g_b_examenes_anteriores.php";
const BASE = new URL(".", FUENTE).href;
const AÑOS = ["2024", "2025", "2026"];
const RAIZ = path.resolve(import.meta.dirname, "..");
const DESTINO = path.join(RAIZ, "raw", "pau");
const CATALOGO = path.join(RAIZ, "raw", "pau", "catalogo.json");
const soloCatalogo = process.argv.includes("--solo-catalogo");

// Asignaturas por itinerario (nombre tal como aparece en la tabla de la Junta).
const ITINERARIOS = {
  comunes: {
    nombre: "Comunes (fase de acceso)",
    asignaturas: ["Lengua Castellana y Literatura II", "Historia de España", "Historia de la Filosofía", "Lengua Extranjera: Inglés II", "Lengua Extranjera: Francés II"],
  },
  ciencias: {
    nombre: "Ciencias y Tecnología",
    asignaturas: ["Matemáticas II", "Física", "Química", "Biología", "Dibujo Técnico II", "Tecnología e Ingeniería II", "Geología y Ciencias Ambientales"],
  },
  ccss: {
    nombre: "Humanidades y Ciencias Sociales",
    asignaturas: ["Matemáticas Aplicadas a las CC. Sociales II", "Empresa y Diseño de Modelos de Negocio", "Geografía", "Historia del Arte", "Latín II", "Griego II"],
  },
};

const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
// fetch con reintentos: si la web tarda o corta, esperamos y probamos otra vez.
async function pedir(url, intentos = 4) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": "PreparacionPAU2027 (proyecto educativo)" }, signal: AbortSignal.timeout(120000) });
      if (!r.ok) throw new Error(`${url}: ${r.status}`);
      return r;
    } catch (e) {
      if (i >= intentos) throw e;
      console.warn(`  … reintento ${i} (${e.cause?.code ?? e.message})`);
      await pausa(5000 * i);
    }
  }
}
const limpiar = (s) => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

const COPIA = path.join(RAIZ, "raw", "pau", "tabla-junta.html");

async function leerTabla() {
  let bytes;
  try {
    bytes = Buffer.from(await (await pedir(FUENTE, 2)).arrayBuffer());
    await mkdir(path.dirname(COPIA), { recursive: true });
    await writeFile(COPIA, bytes); // copia local por si la web no responde otro día
  } catch (e) {
    if (!existsSync(COPIA)) throw e;
    console.warn("⚠️  La web no responde: uso la copia guardada en raw/pau/tabla-junta.html");
    bytes = await readFile(COPIA);
  }
  const html = new TextDecoder("latin1").decode(bytes); // la página está en ISO-8859-1
  const filas = [...html.matchAll(/<tr>\s*<td>(.*?)<\/td>(.*?)<\/tr>/gs)];
  const tabla = new Map();
  for (const [, nombre, resto] of filas) {
    const enlaces = [...resto.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    const orientaciones = enlaces.find((h) => /Orientaciones/i.test(h));
    const examenes = {};
    for (const h of enlaces) {
      const m = h.match(/sel_(\d{4})_([a-z0-9_]+)\.zip$/i);
      if (m && AÑOS.includes(m[1])) examenes[m[1]] = h;
    }
    tabla.set(limpiar(nombre), { orientaciones, examenes });
  }
  return tabla;
}

const slug = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function descargar(url, fichero) {
  if (existsSync(fichero)) return false;
  if (soloCatalogo) return false;
  const r = await pedir(new URL(url, BASE));
  await mkdir(path.dirname(fichero), { recursive: true });
  await writeFile(fichero, Buffer.from(await r.arrayBuffer()));
  await pausa(4000); // no saturar la web: la vez anterior nos bloquearon
  return true;
}

async function pdfsDe(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const f of await readdir(dir, { recursive: true })) {
    if (/\.pdf$/i.test(f) && !f.includes("__MACOSX")) out.push(f);
  }
  return out.sort();
}

let pendientes = 0;
const tabla = await leerTabla();
console.log(`Tabla leída: ${tabla.size} asignaturas en la web oficial.`);
const catalogo = { fuente: FUENTE, actualizado: new Date().toISOString().slice(0, 10), años: AÑOS, itinerarios: [] };

for (const [id, it] of Object.entries(ITINERARIOS)) {
  const asignaturas = [];
  for (const nombre of it.asignaturas) {
    const fila = tabla.get(nombre);
    if (!fila) { console.warn(`⚠️  No encuentro "${nombre}" en la web`); continue; }
    const s = slug(nombre);
    const dir = path.join(DESTINO, s);
    const a = { id: s, nombre, orientaciones: null, examenes: [] };

    if (fila.orientaciones) {
      const f = path.join(dir, "orientaciones-2026-2027.pdf");
      try { if (await descargar(fila.orientaciones, f)) console.log(`  ↓ ${nombre}: orientaciones`); }
      catch (e) { console.warn(`  ✗ ${nombre} orientaciones: ${e.cause?.code ?? e.message}`); pendientes++; }
      if (existsSync(f)) a.orientaciones = `raw/pau/${s}/orientaciones-2026-2027.pdf`;
    }
    for (const año of AÑOS) {
      const url = fila.examenes[año];
      if (!url) continue;
      const dirAño = path.join(dir, año);
      const zip = path.join(dir, `${año}.zip`);
      if (!existsSync(dirAño) && !soloCatalogo) {
        try { await descargar(url, zip); } catch (e) { console.warn(`  ✗ ${nombre} ${año}: ${e.cause?.code ?? e.message}`); pendientes++; continue; }
        execFileSync("python3", ["-I", path.join(RAIZ, "scripts", "descomprimir.py"), zip, dirAño]);
        await rm(zip);
        console.log(`  ↓ ${nombre}: ${año}`);
      }
      const archivos = await pdfsDe(dirAño);
      if (archivos.length) {
        a.examenes.push({ año, archivos: archivos.map((f) => ({ nombre: path.basename(f, ".pdf"), ruta: `raw/pau/${s}/${año}/${f}` })) });
      }
    }
    asignaturas.push(a);
  }
  catalogo.itinerarios.push({ id, nombre: it.nombre, asignaturas });
}

await mkdir(path.dirname(CATALOGO), { recursive: true });
await writeFile(CATALOGO, JSON.stringify(catalogo, null, 2));
const total = catalogo.itinerarios.flatMap((i) => i.asignaturas).reduce((n, a) => n + a.examenes.reduce((m, e) => m + e.archivos.length, 0), 0);
console.log(`✔ Catálogo: ${total} PDFs → raw/pau/catalogo.json`);
if (pendientes) { console.log(`⏳ Faltan ${pendientes} descargas: vuelve a ejecutar el script más tarde.`); process.exit(3); }
