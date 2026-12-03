// El Cuaderno PAU 2027: itinerario → asignatura → concepto.
// Los datos son estáticos (public/datos/*.json), generados por los scripts de scraping.
// "Pregúntale a Claude" guarda la pregunta en Firestore y la responde Claude desde /admin.
import { db, collection, addDoc, query, where, onSnapshot, serverTimestamp } from "./firebase.js";
import { esc } from "./estado.js";

const json = (url, vacio) => fetch(url).then((r) => (r.ok ? r.json() : vacio)).catch(() => vacio);
const [catalogo, conceptos, wiki] = await Promise.all([
  json("datos/asignaturas.json", { itinerarios: [] }),
  json("datos/conceptos.json", {}), // Matemáticas, desde matesenaccion.com
  json("datos/wiki.json", {}),      // El resto: la wiki compilada (scripts/compilar-wiki.mjs)
]);
for (const [asig, lista] of Object.entries(wiki)) conceptos[asig] = [...(conceptos[asig] ?? []), ...lista];

const asignaturas = new Map(catalogo.itinerarios.flatMap((i) => i.asignaturas.map((a) => [a.id, { ...a, itinerario: i.id }])));
const ITINERARIOS_ALUMNO = { ciencias: "Ciencias y Tecnología", ccss: "Humanidades y Ciencias Sociales" };

let ctx, el, claudeActivo = false, misPreguntas = [];

export function iniciarCuaderno(contenedor, contexto) {
  el = contenedor; ctx = contexto;
  addEventListener("hashchange", pintar);
  onSnapshot(query(collection(db, "preguntas"), where("uid", "==", ctx.uid)), (s) => {
    misPreguntas = s.docs.map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.creada?.seconds ?? 9e9) - (a.creada?.seconds ?? 9e9));
    if (location.hash.includes("/c/")) pintarPreguntas();
  });
  pintar();
}

export function setClaudeActivo(v) {
  if (claudeActivo === v) return;
  claudeActivo = v;
  if (location.hash.includes("/c/")) pintar();
}

function pintar() {
  const [, , asig, , concepto] = location.hash.split("/"); // #/a/<asig>/c/<concepto>
  if (asig && concepto) return pintarConcepto(asignaturas.get(asig), concepto);
  if (asig) return pintarAsignatura(asignaturas.get(asig));
  pintarInicio();
}

// ---------- Inicio: elegir itinerario ----------
function pintarInicio() {
  const it = localStorage.getItem("itinerario");
  const botones = Object.entries(ITINERARIOS_ALUMNO).map(([id, n]) =>
    `<button data-it="${id}" class="${id === it ? "" : "secundario"}">${n}</button>`).join("");
  let html = `<div class="tarjeta"><div class="etiqueta">Tu itinerario</div><div class="opciones dos">${botones}</div></div>`;
  if (it) {
    for (const grupo of catalogo.itinerarios.filter((g) => g.id === "comunes" || g.id === it)) {
      html += `<div class="etiqueta grupo">${esc(grupo.nombre)}</div><div class="rejilla">`;
      for (const a of grupo.asignaturas) {
        const n = (conceptos[a.id] ?? []).length;
        const ex = a.examenes.reduce((m, e) => m + e.archivos.length, 0);
        html += `<a class="tarjeta asignatura" href="#/a/${a.id}"><strong>${esc(a.nombre)}</strong>
          <span class="suave">${n ? `${n} conceptos · ` : ""}${ex} PDF de la PAU</span></a>`;
      }
      html += `</div>`;
    }
    html += `<p class="suave fuente">Exámenes: <a href="${esc(catalogo.fuente)}" target="_blank" rel="noopener">web oficial de la Junta de Andalucía</a> (actualizado ${esc(catalogo.actualizado ?? "")}).</p>`;
  } else {
    html += `<p class="suave">Elige tu itinerario para ver tus asignaturas.</p>`;
  }
  el.innerHTML = html;
  el.querySelectorAll("[data-it]").forEach((b) => (b.onclick = () => { localStorage.setItem("itinerario", b.dataset.it); pintarInicio(); }));
}

// ---------- Asignatura ----------
function nombreArchivo(f, asignatura) {
  const base = asignatura.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z0-9]+/g, "-");
  return f.replace(base, "").replace(/[-_]+/g, " ").trim() || f;
}

function pintarAsignatura(a) {
  if (!a) { location.hash = "#/"; return; }
  const lista = conceptos[a.id] ?? [];
  let html = `<a href="#/" class="volver">← Asignaturas</a><h2 class="titulo-pagina">${esc(a.nombre)}</h2>`;
  html += `<div class="tarjeta"><div class="etiqueta">Conceptos</div>`;
  const enlace = (c) => `<a href="#/a/${a.id}/c/${c.id}">${esc(c.titulo)}${c.videos?.length ? ` <span class="suave">▶ ${c.videos.length}</span>` : ""}</a>`;
  const bloques = [...new Set(lista.map((c) => c.bloque ?? ""))];
  html += !lista.length
    ? `<p class="suave">La wiki de esta asignatura se está construyendo con Claude. Mientras tanto, practica con los exámenes.</p>`
    : bloques.map((b) => `${b ? `<div class="subbloque">${esc(b)}</div>` : ""}<div class="lista">${lista.filter((c) => (c.bloque ?? "") === b).map(enlace).join("")}</div>`).join("");
  html += `</div><div class="tarjeta"><div class="etiqueta">Exámenes PAU para practicar</div>`;
  if (a.orientaciones) html += `<p><a href="${a.orientaciones}" target="_blank" rel="noopener">📄 Orientaciones 2026-2027 (qué entra)</a></p>`;
  for (const e of [...a.examenes].reverse()) {
    html += `<details><summary>${e.año} · ${e.archivos.length} PDF</summary><div class="lista">
      ${e.archivos.map((f) => `<a href="${f.ruta}" target="_blank" rel="noopener">${esc(nombreArchivo(f.nombre, a.nombre))}</a>`).join("")}</div></details>`;
  }
  if (!a.examenes.length) html += `<p class="suave">Descargando exámenes…</p>`;
  html += `</div>`;
  el.innerHTML = html;
  scrollTo(0, 0);
}

// ---------- Concepto ----------
function incrustar(url) {
  const id = url.match(/(?:youtu\.be\/|shorts\/)([\w-]+)/)?.[1];
  if (!id) return "";
  const vertical = url.includes("/shorts/");
  return `<div class="video ${vertical ? "vertical" : ""}"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="Vídeo" loading="lazy" allowfullscreen></iframe></div>`;
}

let conceptoActual = null;
function pintarConcepto(a, id) {
  const c = (conceptos[a?.id] ?? []).find((x) => x.id === id);
  if (!a || !c) { location.hash = a ? `#/a/${a.id}` : "#/"; return; }
  conceptoActual = { a, c };
  const horizontales = (c.videos ?? []).filter((v) => !v.includes("/shorts/"));
  let html = `<a href="#/a/${a.id}" class="volver">← ${esc(a.nombre)}</a><h2 class="titulo-pagina">${esc(c.titulo)}</h2>
    <div class="tarjeta">${c.bloque ? `<div class="etiqueta">${esc(c.bloque)}</div>` : ""}<p class="entradilla">${esc(c.descripcion ?? "")}</p>
    ${c.cuerpo ? `<div class="wiki">${markdown(c.cuerpo, a.id)}</div>` : ""}
    ${c.enlazadoDesde?.length ? `<p class="suave enlazado">Enlazado desde: ${c.enlazadoDesde.map((id) => tituloDe(a.id, id)).join(" · ")}</p>` : ""}
    ${c.fuente ? `<p class="suave fuente">Fuente: ${esc(c.fuente)}. Explicación redactada con Claude a partir de ella: si ves un error, dínoslo.</p>` : ""}
    ${c.apartados?.length ? `<ol class="apartados">${c.apartados.filter((x) => !x.startsWith("¿")).map((x) => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}
    ${c.url ? `<a class="boton" href="${esc(c.url)}" target="_blank" rel="noopener">Explicación completa con animaciones ↗</a>` : ""}</div>`;
  if (horizontales.length) html += `<div class="tarjeta"><div class="etiqueta">Animación</div>${incrustar(horizontales[0])}</div>`;
  html += `<div class="tarjeta"><div class="etiqueta">Pregúntale a Claude</div>`;
  html += claudeActivo
    ? `<textarea id="pregunta" maxlength="500" placeholder="¿Qué no entiendes de «${esc(c.titulo)}»? Pide también un ejercicio para practicar."></textarea>
       <div class="fila" style="justify-content:flex-end;margin-top:8px"><button id="preguntar">Preguntar</button></div>`
    : `<p class="suave">Disponible durante la charla. En casa, pregúntale a tu IA con este contexto: «Soy alumno de 2º de Bachillerato en Andalucía y preparo la PAU 2027 de ${esc(a.nombre)}. Explícame ${esc(c.titulo)} con un ejemplo y ponme un ejercicio tipo PAU.»</p>`;
  html += `<div id="respuestas"></div></div>
    <div class="tarjeta"><div class="etiqueta">Practica</div><a href="#/a/${a.id}">Exámenes PAU de ${esc(a.nombre)} (2024–2026) →</a></div>`;
  el.innerHTML = html;
  scrollTo(0, 0);
  pintarPreguntas();
  el.querySelector("#preguntar")?.addEventListener("click", preguntar);
}

async function preguntar() {
  const t = el.querySelector("#pregunta");
  const texto = t.value.trim();
  if (!texto) return;
  el.querySelector("#preguntar").disabled = true;
  try {
    await addDoc(collection(db, "preguntas"), {
      uid: ctx.uid, asignatura: conceptoActual.a.nombre, concepto: conceptoActual.c.titulo,
      texto, estado: "pendiente", creada: serverTimestamp(),
    });
    t.value = "";
  } catch { alert("No se ha podido enviar la pregunta."); }
  el.querySelector("#preguntar").disabled = false;
}

function pintarPreguntas() {
  const cont = el.querySelector("#respuestas");
  if (!cont || !conceptoActual) return;
  const mias = misPreguntas.filter((p) => p.concepto === conceptoActual.c.titulo);
  cont.innerHTML = mias.map((p) => `<div class="qa"><p class="q">${esc(p.texto)}</p>
    ${p.estado === "respondida" ? `<div class="a">${formato(p.respuesta)}</div>` : `<p class="suave">Claude está pensando… ⏳</p>`}</div>`).join("");
}

// ---------- Markdown de la wiki ----------
// Mínimo y seguro: se escapa TODO primero y luego se aplican títulos, listas, negritas y [[enlaces]].
function tituloDe(asig, id) {
  const c = (conceptos[asig] ?? []).find((x) => x.id === id);
  return `<a href="#/a/${asig}/c/${id}">${esc(c?.titulo ?? id)}</a>`;
}
function enLinea(t, asig) {
  return t.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g, (_, id, txt) => {
      const c = (conceptos[asig] ?? []).find((x) => x.id === id);
      return `<a href="#/a/${asig}/c/${id}">${txt ?? esc(c?.titulo ?? id)}</a>`;
    });
}
function markdown(md, asig) {
  let html = "", lista = null;
  const cerrar = () => { if (lista) { html += lista.items.map((i) => `<li>${i.t}${i.sub.length ? `<ul>${i.sub.map((x) => `<li>${x}</li>`).join("")}</ul>` : ""}</li>`).join("") + `</${lista.tipo}>`; lista = null; } };
  for (const crudo of esc(md).split("\n")) {
    const l = crudo.trimEnd();
    let m;
    if (!l.trim()) { cerrar(); continue; }
    if ((m = l.match(/^#{2,3} (.+)/))) { cerrar(); html += `<h3>${enLinea(m[1], asig)}</h3>`; continue; }
    if ((m = l.match(/^ {2,}- (.+)/)) && lista) { lista.items.at(-1).sub.push(enLinea(m[1], asig)); continue; }
    if ((m = l.match(/^(- |\d+\. )(.+)/))) {
      const tipo = m[1] === "- " ? "ul" : "ol";
      if (lista?.tipo !== tipo) { cerrar(); lista = { tipo, items: [] }; html += `<${tipo}>`; }
      lista.items.push({ t: enLinea(m[2], asig), sub: [] });
      continue;
    }
    cerrar();
    html += `<p>${enLinea(l, asig)}</p>`;
  }
  cerrar();
  return html;
}

// Formato mínimo y seguro para las respuestas: escapamos y luego **negrita** y saltos de línea.
function formato(t = "") {
  return esc(t).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br>");
}
