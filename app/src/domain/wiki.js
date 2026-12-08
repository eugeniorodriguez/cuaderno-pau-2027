// La wiki dentro de la app: importa todos los .md de ../wiki con import.meta.glob.
// No hay copia ni sincronización: lo que se escribe en wiki/ aparece al recargar, y en el build va empaquetado.
const archivos = import.meta.glob("../../../wiki/**/*.md", { query: "?raw", import: "default", eager: true });

/** "Hola, Qué tal" → "hola-que-tal" (para enlaces a secciones y nombres de archivo). */
export const slug = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function leerFrontmatter(texto) {
  const m = texto.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { meta: {}, cuerpo: texto };
  const meta = Object.fromEntries(m[1].split("\n").filter((l) => l.includes(":")).map((l) => {
    const i = l.indexOf(":");
    return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
  }));
  return { meta, cuerpo: m[2] };
}

/** Todas las páginas, por nombre (los nombres son únicos en toda la wiki). */
export const paginas = Object.fromEntries(Object.entries(archivos).map(([ruta, texto]) => {
  const nombre = ruta.split("/").pop().replace(/\.md$/, "");
  const carpeta = ruta.replace(/^.*\/wiki\//, "").split("/").slice(0, -1).join("/");
  const { meta, cuerpo } = leerFrontmatter(texto);
  const titulo = cuerpo.match(/^# (.+)$/m)?.[1] ?? nombre;
  const enlaces = [...cuerpo.matchAll(/\[\[([^\]|#]+)/g)].map((x) => x[1].trim());
  const asignatura = meta.tipo === "asignatura" ? nombre : carpeta.split("/")[1] ?? null;
  return [nombre, { nombre, carpeta, meta, tipo: meta.tipo, asignatura, cuerpo, titulo, enlaces }];
}));

/** Dónde se abre cada página: los temas y las asignaturas en Temario; el resto, en Wiki. */
export function rutaDe(p) {
  if (p.tipo === "tema") return `#/temario/${p.asignatura}/${p.nombre}`;
  if (p.tipo === "asignatura") return `#/temario/${p.nombre}`;
  return `#/wiki/${encodeURIComponent(p.nombre)}`;
}

/** Temas de una asignatura, en orden (el número tNN va en el nombre). */
export const temasDe = (asig) => Object.values(paginas)
  .filter((p) => p.tipo === "tema" && p.asignatura === asig)
  .sort((a, b) => a.nombre.localeCompare(b.nombre));

/** Parte el cuerpo por sus títulos «## …»: [{ titulo, id, md }]. Lo de antes del primer título va con titulo "". */
export function secciones(cuerpo) {
  const partes = cuerpo.split(/^## (.+)$/m);
  const lista = [{ titulo: "", id: "", md: partes[0] }];
  for (let i = 1; i < partes.length; i += 2) lista.push({ titulo: partes[i].trim(), id: slug(partes[i]), md: partes[i + 1] });
  return lista;
}

/** Páginas que enlazan a la página dada (enlaces entrantes). */
export const enlazadoDesde = (nombre) => Object.values(paginas).filter((p) => p.enlaces.includes(nombre));

const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function enLinea(t) {
  return t
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/\[\[([^\]|#]+)(?:#([^\]|]+))?(?:\|([^\]]+))?\]\]/g, (_, nombre, seccion, texto) => {
      const p = paginas[nombre.trim()];
      const destino = p ? rutaDe(p) + (seccion ? "/" + slug(seccion) : "") : "";
      return p ? `<a href="${destino}">${texto ?? esc(p.titulo)}</a>` : `<span class="roto" title="Enlace roto">${texto ?? nombre}</span>`;
    });
}

/**
 * Markdown mínimo y seguro: se escapa TODO primero y luego títulos, listas (anidadas), citas, negritas, [[wikilinks]]
 * y bloques de código entre tres comillas invertidas. Un bloque de lenguaje `anim` con un nombre dentro deja un
 * marcador `<div class="anim" data-anim="nombre">` que luego monta la animación (ver anim/montar.js).
 */
export function aHtml(md) {
  let html = "", parrafo = [];
  let bloque = null; // bloque de código abierto: { lenguaje, lineas }
  let tabla = [];    // filas de una tabla Markdown (| a | b |) pendientes de pintar
  // Celdas de una fila: parte por «|», pero no dentro de un [[enlace|texto]].
  const celdas = (fila) => fila.trim().replace(/^\||\|$/g, "").split(/\|(?![^\[]*\]\])/).map((c) => c.trim());
  const cerrarTabla = () => {
    if (!tabla.length) return;
    const filas = tabla.map(celdas);
    tabla = [];
    const conCabecera = filas.length > 1 && filas[1].every((c) => /^:?-{3,}:?$/.test(c));
    const cabecera = conCabecera ? `<thead><tr>${filas[0].map((c) => `<th>${enLinea(c)}</th>`).join("")}</tr></thead>` : "";
    const cuerpo = (conCabecera ? filas.slice(2) : filas).map((f) => `<tr>${f.map((c) => `<td>${enLinea(c)}</td>`).join("")}</tr>`).join("");
    html += `<div class="tabla-wiki"><table>${cabecera}<tbody>${cuerpo}</tbody></table></div>`;
  };
  const pila = []; // listas abiertas: [{ tipo, nivel }]
  const cerrarListas = (hasta = -1) => { while (pila.length && pila.at(-1).nivel > hasta) html += `</li></${pila.pop().tipo}>`; };
  const cerrarParrafo = () => { if (parrafo.length) { html += `<p>${enLinea(parrafo.join(" "))}</p>`; parrafo = []; } };
  const cerrarBloque = () => {
    const { lenguaje, lineas } = bloque;
    bloque = null;
    if (lenguaje === "anim") {
      // El texto ya está escapado, así que puede ir tal cual en el atributo; si el nombre no existe, se avisa al montar.
      const nombre = lineas.map((x) => x.trim()).find(Boolean) ?? "";
      html += `<div class="anim" data-anim="${nombre}"></div>`;
    } else {
      html += `<pre${lenguaje ? ` data-lenguaje="${lenguaje}"` : ""}><code>${lineas.join("\n")}</code></pre>`;
    }
  };
  for (const crudo of esc(md).split("\n")) {
    const l = crudo.trimEnd();
    let m;
    // Bloques de código: dentro no se interpreta nada (ni títulos, ni listas, ni negritas).
    if (bloque) {
      if (/^ *```\s*$/.test(l)) cerrarBloque(); else bloque.lineas.push(crudo);
      continue;
    }
    if ((m = l.match(/^ *```\s*([\w-]*)\s*$/))) {
      cerrarParrafo(); cerrarListas();
      bloque = { lenguaje: m[1].toLowerCase(), lineas: [] };
      continue;
    }
    if (/^ *\|/.test(l)) { cerrarParrafo(); cerrarListas(); tabla.push(l); continue; }
    cerrarTabla();
    if (!l.trim()) { cerrarParrafo(); cerrarListas(); continue; }
    if ((m = l.match(/^(#{1,4}) (.+)/))) {
      cerrarParrafo(); cerrarListas();
      const n = Math.min(m[1].length + 1, 4);
      html += `<h${n} id="${slug(m[2])}">${enLinea(m[2])}</h${n}>`;
      continue;
    }
    if ((m = l.match(/^&gt; (.+)/))) { cerrarParrafo(); cerrarListas(); html += `<blockquote>${enLinea(m[1])}</blockquote>`; continue; }
    if ((m = l.match(/^( *)(- |\d+\. )(.+)/))) {
      cerrarParrafo();
      const nivel = Math.floor(m[1].length / 2), tipo = m[2] === "- " ? "ul" : "ol";
      if (pila.length && pila.at(-1).nivel === nivel && pila.at(-1).tipo !== tipo) cerrarListas(nivel - 1);
      if (!pila.length || pila.at(-1).nivel < nivel) { html += `<${tipo}><li>`; pila.push({ tipo, nivel }); }
      else { cerrarListas(nivel); html += `</li><li>`; }
      html += enLinea(m[3]);
      continue;
    }
    cerrarListas();
    parrafo.push(l.trim());
  }
  if (bloque) cerrarBloque(); // bloque sin cerrar: se cierra al final
  cerrarTabla(); cerrarParrafo(); cerrarListas();
  return html;
}
