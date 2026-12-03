// Vista del móvil de los alumnos.
import { db, doc, setDoc, onSnapshot, serverTimestamp, usuarioAnonimo, codigoDe } from "./firebase.js";
import { SLIDES, TAREA_JUEGO } from "./slides.js";
import { escucharEstado, vigilarRecarga, quitarHtml, esc } from "./estado.js";
import { MODULOS } from "./modulos/index.js";
import { iniciarCuaderno, setClaudeActivo } from "./cuaderno.js";

const $ = (id) => document.getElementById(id);
const user = await usuarioAnonimo();
const ctx = { uid: user.uid, codigo: codigoDe(user.uid), esAdmin: false };
$("codigo").innerHTML = `Tu código: <strong>${ctx.codigo}</strong>`;

vigilarRecarga();

// ---------- Pestañas: "Charla en directo" (solo mientras dura) y "Cuaderno" ----------
function verPestana(p) {
  $("charla").hidden = p !== "charla";
  $("cuaderno").hidden = p !== "cuaderno";
  document.querySelectorAll("#pestanas button").forEach((b) => b.classList.toggle("activa", b.dataset.p === p));
}
$("pestanas").onclick = (e) => { const b = e.target.closest("button"); if (b) verPestana(b.dataset.p); };
addEventListener("hashchange", () => verPestana("cuaderno"));
iniciarCuaderno($("cuaderno"), ctx);
let directoAnterior = null;

// ---------- Lo que está en pantalla + encuesta activa ----------
let pararVoto = null;
escucharEstado(({ slide, enDirecto, claude }) => {
  setClaudeActivo(claude);
  $("pestanas").hidden = !enDirecto;
  if (enDirecto !== directoAnterior) { verPestana(enDirecto && !location.hash.startsWith("#/a/") ? "charla" : "cuaderno"); directoAnterior = enDirecto; }
  const s = SLIDES[slide];
  pararVoto?.(); pararVoto = null;
  let html = `<div class="tarjeta"><div class="etiqueta">En pantalla</div><h2>${esc(quitarHtml(s.titulo))}</h2>`;
  if (s.tipo === "encuesta") html += `<div class="opciones" id="opciones"></div>`;
  html += `</div>`;
  $("pantalla").innerHTML = html;
  if (s.tipo === "encuesta") pintarEncuesta(s.encuesta);
  pintarJuego(s.tipo === "corrector");
});

function pintarEncuesta({ id, opciones }) {
  const ref = doc(db, "encuestas", id, "votos", ctx.uid);
  const cont = $("opciones");
  cont.innerHTML = opciones.map((o, i) => `<button data-i="${i}">${esc(o)}</button>`).join("");
  cont.onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    setDoc(ref, { opcion: Number(b.dataset.i), t: serverTimestamp() });
  };
  pararVoto = onSnapshot(ref, (s) => {
    const elegida = s.data()?.opcion;
    cont.querySelectorAll("button").forEach((b) => b.classList.toggle("elegida", Number(b.dataset.i) === elegida));
  });
}

// ---------- Juego del prompt corrector ----------
const refPrompt = doc(db, "prompts", ctx.uid);
let miPrompt = null;
let juegoAbierto = false;
onSnapshot(refPrompt, (s) => { miPrompt = s.data() || null; pintarJuego(juegoAbierto); });

function pintarJuego(abierto) {
  juegoAbierto = abierto;
  const p = miPrompt;
  let html = "";
  if (abierto) {
    const intentos = p?.intentos ?? 0;
    const quedan = 3 - intentos;
    html += `<div class="tarjeta"><div class="etiqueta">El juego · Tarea</div>
      <p>${esc(TAREA_JUEGO)}</p>
      <textarea id="txt" maxlength="800" placeholder="Escribe aquí tu prompt…">${esc(p?.texto ?? "")}</textarea>
      <div class="fila" style="margin-top:8px;justify-content:space-between">
        <span class="suave" id="cuenta">${quedan} intento${quedan === 1 ? "" : "s"}</span>
        <button id="enviar" ${quedan <= 0 ? "disabled" : ""}>Enviar al corrector</button>
      </div></div>`;
  }
  if (p) {
    const corregido = p.estado === "corregido";
    html += `<div class="tarjeta"><div class="etiqueta">Tu nota</div>
      ${corregido
        ? `<div class="nota-grande">${Number(p.nota).toFixed(1)}</div><p>${esc(p.comentario ?? "")}</p>`
        : `<p class="suave">Corrigiendo tu prompt… ⏳</p>`}</div>`;
  }
  // No repintamos si el alumno está escribiendo (para no borrarle el texto).
  if (document.activeElement?.id === "txt") return;
  $("juego").innerHTML = html;
  $("enviar")?.addEventListener("click", enviar);
}

async function enviar() {
  const texto = $("txt").value.trim();
  if (!texto) return;
  $("enviar").disabled = true;
  try {
    await setDoc(refPrompt, {
      texto, enviado: serverTimestamp(), estado: "pendiente", intentos: (miPrompt?.intentos ?? 0) + 1,
    });
  } catch (e) {
    alert("No se ha podido enviar. ¿Te quedan intentos?");
    $("enviar").disabled = false;
  }
}

// ---------- Módulos construidos en directo ----------
for (const m of MODULOS) {
  const el = document.createElement("div");
  el.className = "tarjeta";
  el.innerHTML = `<div class="etiqueta">${esc(m.titulo)}</div><div></div>`;
  $("modulos").append(el);
  m.alumno?.(el.lastElementChild, ctx);
}
