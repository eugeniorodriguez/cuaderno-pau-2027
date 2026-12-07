// Buscador local por secciones de toda la wiki: el plan B del bot (sin conexión, sin clave o si la IA falla).
import { paginas, secciones, rutaDe, slug } from "./wiki.js";

const normal = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const VACIAS = new Set("el la los las un una unos unas de del al y o en que es por para con como se lo su sus a e me mi te tu".split(" "));

// Índice: una entrada por sección «## …» de cada página.
// (sin las secciones de trámite, que solo meten ruido)
const TRAMITE = /^(registro de iteraciones|dudas abiertas|relacionado)$/i;
const indice = Object.values(paginas).flatMap((p) => secciones(p.cuerpo).filter((s) => s.md.trim() && !TRAMITE.test(s.titulo)).map((s) => ({
  pagina: p, titulo: s.titulo || p.titulo, id: s.id, texto: s.md,
  buscable: normal(`${p.titulo} ${s.titulo} ${s.md}`),
})));

/** Las 5 secciones que más coinciden con la pregunta, con un fragmento y su enlace. */
export function buscar(pregunta, { asignatura } = {}) {
  const palabras = normal(pregunta).split(/[^a-z0-9ñ]+/).filter((w) => w.length > 2 && !VACIAS.has(w));
  if (!palabras.length) return [];
  // Cada palabra cuenta si aparece al principio de una palabra del texto («sal» → «sales», pero no «salud»).
  const patrones = palabras.map((w) => new RegExp(`(^|[^a-z0-9ñ])${w}(es|s)?([^a-z0-9ñ]|$)`, "g"));
  const enTitulo = palabras.map((w) => new RegExp(`(^|[^a-z0-9ñ])${w}`));
  return indice.map((e) => {
    let puntos = 0, distintas = 0;
    patrones.forEach((re, k) => {
      const n = (e.buscable.match(re) ?? []).length;
      if (!n) return;
      distintas++;
      puntos += 1 + Math.min(n, 5) * 0.2 + (enTitulo[k].test(normal(e.titulo)) ? 2 : 0);
    });
    puntos *= distintas; // premia las secciones que tienen todas las palabras
    if (asignatura && e.pagina.asignatura === asignatura) puntos *= 1.3;
    return { e, puntos };
  }).filter((x) => x.puntos > 0).sort((a, b) => b.puntos - a.puntos)
    .filter((x, _, todos) => x.puntos >= todos[0].puntos * 0.35).slice(0, 5).map(({ e }) => {
    const limpio = e.texto.replace(/\[\[([^\]|]+)\|?([^\]]*)\]\]/g, (_, n, t) => t || paginas[n]?.titulo || n).replace(/[*>#`]/g, "").replace(/\s+/g, " ").trim();
    const i = Math.max(0, normal(limpio).indexOf(palabras[0]) - 60);
    return {
      titulo: `${e.pagina.titulo}${e.titulo !== e.pagina.titulo ? ` · ${e.titulo}` : ""}`,
      fragmento: (i ? "…" : "") + limpio.slice(i, i + 220) + "…",
      enlace: rutaDe(e.pagina) + (e.id && e.pagina.tipo === "tema" ? `/${e.id}` : ""),
    };
  });
}

/** Material para el bot: la página abierta, su tema con los ejercicios y el resto de la asignatura, hasta el límite. */
export function materialPara(ruta, limite = 24000) {
  const [seccion, a, b] = ruta;
  let abierta = null;
  if (seccion === "temario" && b) abierta = paginas[b];
  else if (seccion === "temario" && a) abierta = paginas[a];
  else if (seccion === "wiki") abierta = paginas[a ?? "index"];
  const asig = abierta?.asignatura ?? (seccion === "examenes" ? a : null);
  const partes = [];
  if (abierta) partes.push(`# PÁGINA ABIERTA: ${abierta.titulo}\n${abierta.cuerpo}`);
  if (asig && paginas[asig] && paginas[asig] !== abierta) partes.push(`# ASIGNATURA: ${paginas[asig].titulo}\n${paginas[asig].cuerpo}`);
  if (asig) for (const t of Object.values(paginas).filter((p) => p.tipo === "tema" && p.asignatura === asig && p !== abierta)) {
    partes.push(`# TEMA: ${t.titulo}\n${t.cuerpo}`);
  }
  let total = "";
  for (const p of partes) { if (total.length + p.length > limite) { total += `\n\n${p.slice(0, Math.max(0, limite - total.length))}`; break; } total += `\n\n${p}`; }
  return { material: total.trim(), asignatura: asig };
}
export { slug };
