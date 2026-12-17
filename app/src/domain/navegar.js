// «Llévame a…» desde el chat. Plati no inventa direcciones: solo dice QUÉ busca con una marca [[ir: …]] y aquí se
// busca la página de verdad (secciones de la app, asignaturas, temas, exámenes y, si no, el buscador de la wiki).
import { paginas, rutaDe } from "./wiki.js";
import { asignaturas } from "./datos.js";
import { buscar } from "./buscador.js";

const normal = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const palabrasDe = (t) => normal(t).split(/[^a-z0-9ñ]+/).filter((w) => w.length > 1 && !RELLENO.has(w));
const RELLENO = new Set(("los las una unos unas del por para con que tema temas temario pagina apartado punto sobre parte seccion de el la "
  + "mi mis tu al lo en un y o a me ir ver abre abrir llevame").split(" "));
// Raíz sencilla para que el plural encuentre el singular: «integrales» → «integral», «matrices» → «matric».
const raiz = (w) => (w.length > 4 ? w.replace(/(es|s)$/, "") : w);

/** Marca que escribe Plati al final de la respuesta: [[ir: matrices]]. */
export const MARCA_IR = /\[\[\s*ir\s*:\s*([^\]]{1,80})\]\]/i;
/** Quita la marca (también a medias, mientras llega el streaming) para no enseñarla. */
export const sinMarca = (texto) => texto.replace(/\[\[\s*ir\s*:[^\]]*(\]\])?\s*$/i, "").replace(MARCA_IR, "").trimEnd();

const SECCIONES = [
  { claves: ["inicio", "portada", "principal"], ruta: "#/", titulo: "Inicio" },
  { claves: ["agenda", "calendario"], ruta: "#/agenda", titulo: "Agenda" },
  { claves: ["progreso"], ruta: "#/progreso", titulo: "Progreso" },
  { claves: ["notas", "nota", "calculadora", "media"], ruta: "#/notas", titulo: "Mis notas" },
  { claves: ["wiki", "conceptos"], ruta: "#/wiki", titulo: "Wiki" },
  { claves: ["examenes", "examen", "pau"], ruta: "#/examenes", titulo: "Exámenes PAU" },
  { claves: ["temario"], ruta: "#/temario", titulo: "Temario" },
];

/** La asignatura que se nombra en la consulta («mates», «física», «inglés»…), o null. */
function asignaturaEn(consulta) {
  const q = ` ${normal(consulta)} `;
  const alias = { "mates": "matematicas-ii", "matematicas": "matematicas-ii", "ingles": "lengua-extranjera-ingles-ii", "frances": "lengua-extranjera-frances-ii",
    "lengua": "lengua-castellana-y-literatura-ii", "filosofia": "historia-de-la-filosofia", "historia": "historia-de-espana", "arte": "historia-del-arte",
    "empresa": "empresa-y-diseno-de-modelos-de-negocio", "dibujo": "dibujo-tecnico-ii", "tecnologia": "tecnologia-e-ingenieria-ii", "geologia": "geologia-y-ciencias-ambientales" };
  // Primero el nombre completo (gana el más largo: «matemáticas aplicadas…» antes que «matemáticas»).
  const completa = [...asignaturas].sort((a, b) => b.nombre.length - a.nombre.length)
    .find((a) => q.includes(` ${normal(a.nombre).replace(/^lengua extranjera: /, "")} `) || q.includes(` ${normal(a.nombre)} `));
  if (completa) return completa.id;
  if (/aplicadas|ccss|sociales/.test(q) && /matem|mates/.test(q)) return "matematicas-aplicadas-a-las-cc-sociales-ii";
  const sencilla = asignaturas.find((a) => q.includes(` ${normal(a.nombre).split(/[ ,]/)[0]} `) && normal(a.nombre).split(" ").length === 1);
  if (sencilla) return sencilla.id;
  const clave = Object.keys(alias).find((k) => q.includes(` ${k} `));
  return clave ? alias[clave] : null;
}

/** De «matrices» a { ruta, titulo } de una página que existe, o null si no hay nada parecido. */
export function resolverDestino(consulta) {
  const q = normal(consulta);
  const asig = asignaturaEn(consulta);
  const quiereExamen = /\bexamen(es)?\b|\bpau\b/.test(q);
  const palabras = palabrasDe(consulta).filter((w) => !asig || !normal(asignaturas.find((a) => a.id === asig)?.nombre ?? "").includes(w));

  // 1. Exámenes de una asignatura.
  if (quiereExamen && asig && asignaturas.some((a) => a.id === asig)) return { ruta: `#/examenes/${asig}`, titulo: `Exámenes de ${asignaturas.find((a) => a.id === asig).nombre}` };

  // 2. Un tema por su título (de la asignatura nombrada, si la hay).
  if (palabras.length) {
    const temas = Object.values(paginas).filter((p) => p.tipo === "tema" && (!asig || p.asignatura === asig));
    const puntua = (p) => palabras.filter((w) => new RegExp(`(^|[^a-z0-9ñ])${raiz(w)}`).test(normal(p.titulo))).length;
    const mejor = temas.map((p) => ({ p, n: puntua(p) })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n || a.p.nombre.localeCompare(b.p.nombre))[0];
    if (mejor) return { ruta: rutaDe(mejor.p), titulo: mejor.p.titulo };
  }

  // 3. La asignatura entera.
  if (asig && paginas[asig] && !palabras.length) return { ruta: rutaDe(paginas[asig]), titulo: paginas[asig].titulo };

  // 4. Una sección de la app (agenda, notas…).
  const seccion = SECCIONES.find((s) => s.claves.some((c) => new RegExp(`\\b${c}\\b`).test(q)));
  if (seccion && palabras.every((w) => seccion.claves.includes(w) || ["mis", "mi"].includes(w))) return { ruta: seccion.ruta, titulo: seccion.titulo };

  // 5. Lo que encuentre el buscador de la wiki.
  const r = buscar(consulta, { asignatura: asig })[0];
  if (r) return { ruta: r.enlace.startsWith("#") ? r.enlace : `#/${r.enlace}`, titulo: r.titulo };
  if (asig && paginas[asig]) return { ruta: rutaDe(paginas[asig]), titulo: paginas[asig].titulo };
  if (seccion) return { ruta: seccion.ruta, titulo: seccion.titulo };
  return null;
}
