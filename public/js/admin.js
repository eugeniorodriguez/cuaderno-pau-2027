// Panel del presentador: control de diapositivas, notas, juego del corrector y moderación.
import {
  db, collection, doc, onSnapshot, updateDoc, getDocs, writeBatch,
  usuarioActual, entrarComoAdmin, salir, codigoDe,
} from "./firebase.js";
import { SLIDES } from "./slides.js";
import { escucharEstado, siguiente, irA, recargarMoviles, cambiar, soyAdmin, quitarHtml, esc } from "./estado.js";
import { corregir, responderPregunta } from "./corrector.js";
import { MODULOS } from "./modulos/index.js";

const $ = (id) => document.getElementById(id);
const user = await usuarioActual();
const admin = await soyAdmin(user);

if (!user || user.isAnonymous) {
  $("sesion").innerHTML = `<button id="entrar">Entrar con Google</button>`;
  $("entrar").onclick = async () => { await entrarComoAdmin(); location.reload(); };
} else if (!admin) {
  $("sesion").innerHTML = `<p>Has entrado como <strong>${esc(user.email ?? user.uid)}</strong>, pero aún no eres admin.</p>
    <p>En la consola de Firebase → Firestore, crea la colección <code>admins</code> con un documento cuyo ID sea:</p>
    <p class="mono"><strong>${user.uid}</strong></p>
    <button class="secundario" id="salir">Salir</button>`;
  $("salir").onclick = async () => { await salir(); location.reload(); };
} else {
  $("sesion").innerHTML = `<div class="fila" style="justify-content:space-between">
    <span>Admin: <strong>${esc(user.email ?? user.uid)}</strong></span><button class="secundario" id="salir">Salir</button></div>`;
  $("salir").onclick = async () => { await salir(); location.reload(); };
  $("panel").hidden = false;
  iniciarPanel();
}

function iniciarPanel() {
  // ---------- Control de la charla ----------
  let actual = { slide: 0, paso: 0 };
  $("saltar").innerHTML = SLIDES.map((s, i) => `<option value="${i}">${i + 1}. ${esc(quitarHtml(s.titulo))}</option>`).join("");
  $("atras").onclick = () => irA(siguiente(actual, -1));
  $("alante").onclick = () => irA(siguiente(actual, +1));
  $("saltar").onchange = (e) => irA({ slide: Number(e.target.value), paso: 0 });
  $("recargar").onclick = async () => { await recargarMoviles(); $("recargar").textContent = "¡Recargados!"; setTimeout(() => ($("recargar").textContent = "Recargar móviles"), 1500); };
  escucharEstado((e) => {
    actual = e;
    const s = SLIDES[e.slide];
    $("saltar").value = e.slide;
    $("titulo").textContent = `${e.slide + 1}. ${quitarHtml(s.titulo)}${s.pasos ? ` · paso ${e.paso}/${s.pasos}` : ""}`;
    $("notas").innerHTML = s.nota ? esc(s.nota) : `<span class="suave">Sin notas.</span>`;
    $("enDirecto").checked = e.enDirecto;
    $("claude").checked = e.claude;
  });
  $("enDirecto").onchange = () => cambiar("enDirecto", $("enDirecto").checked);
  $("claude").onchange = () => {
    if ($("claude").checked && !$("clave").value.trim()) { alert("Pega antes la clave de la API de Claude (más abajo)."); $("claude").checked = false; return; }
    cambiar("claude", $("claude").checked);
    $("autoPreg").checked = $("claude").checked;
  };

  // ---------- Pregúntale a Claude ----------
  let preguntasPend = [];
  const respondiendo = new Set();
  onSnapshot(collection(db, "preguntas"), (snap) => {
    const lista = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.creada?.seconds ?? 9e9) - (a.creada?.seconds ?? 9e9));
    preguntasPend = lista.filter((p) => p.estado === "pendiente");
    $("estadoPreg").textContent = `${lista.length} preguntas · ${preguntasPend.length} pendientes`;
    $("preguntas").innerHTML = lista.slice(0, 50).map((p) => `<tr><td>${esc(p.concepto)}<br><span class="suave">${esc(p.asignatura)}</span></td>
      <td>${esc(p.texto)}</td><td>${p.estado === "respondida" ? esc(p.respuesta).slice(0, 300) : respondiendo.has(p.id) ? "⏳" : "—"}</td></tr>`).join("");
    if ($("autoPreg").checked) responderPendientes();
  });
  async function responderPendientes() {
    const clave = $("clave").value.trim();
    if (!clave) return;
    const tanda = preguntasPend.filter((p) => !respondiendo.has(p.id));
    for (let i = 0; i < tanda.length; i += 5) {
      await Promise.all(tanda.slice(i, i + 5).map(async (p) => {
        respondiendo.add(p.id);
        try {
          const respuesta = await responderPregunta(clave, p);
          await updateDoc(doc(db, "preguntas", p.id), { respuesta, estado: "respondida" });
        } catch (e) {
          console.error(e);
          $("estadoPreg").textContent = `Error al responder: ${e.message}`;
        } finally { respondiendo.delete(p.id); }
      }));
    }
  }
  $("autoPreg").onchange = () => { if ($("autoPreg").checked) responderPendientes(); };
  // Al cerrar el panel, se cierra también «Pregúntale a Claude» (nadie respondería).
  addEventListener("pagehide", () => { if ($("claude").checked) cambiar("claude", false); });

  // ---------- Juego del prompt corrector ----------
  $("clave").value = sessionStorage.getItem("claveClaude") ?? "";
  $("clave").onchange = () => sessionStorage.setItem("claveClaude", $("clave").value.trim());

  let pendientes = [];
  const enCurso = new Set();
  onSnapshot(collection(db, "prompts"), (snap) => {
    const lista = snap.docs.map((d) => ({ uid: d.id, ...d.data() }))
      .sort((a, b) => (b.nota ?? -1) - (a.nota ?? -1));
    pendientes = lista.filter((p) => p.estado === "pendiente");
    $("estadoJuego").textContent = `${lista.length} prompts · ${pendientes.length} pendientes`;
    $("prompts").innerHTML = lista.map((p) => `<tr><td class="mono">${codigoDe(p.uid)}</td><td>${esc(p.texto)}</td>
      <td>${p.estado === "corregido" ? Number(p.nota).toFixed(1) : enCurso.has(p.uid) ? "⏳" : "—"}</td><td>${esc(p.comentario ?? "")}</td></tr>`).join("");
    if ($("auto").checked) corregirPendientes();
  });

  async function corregirPendientes() {
    const clave = $("clave").value.trim();
    if (!clave) { alert("Pega primero la clave de la API de Claude."); $("auto").checked = false; return; }
    sessionStorage.setItem("claveClaude", clave);
    const tanda = pendientes.filter((p) => !enCurso.has(p.uid));
    // De 5 en 5 para no saturar la API.
    for (let i = 0; i < tanda.length; i += 5) {
      await Promise.all(tanda.slice(i, i + 5).map(async (p) => {
        enCurso.add(p.uid);
        try {
          const { nota, comentario } = await corregir(clave, p.texto);
          await updateDoc(doc(db, "prompts", p.uid), { nota, comentario, estado: "corregido" });
        } catch (e) {
          console.error(e);
          $("estadoJuego").textContent = `Error al corregir: ${e.message}`;
        } finally {
          enCurso.delete(p.uid);
        }
      }));
    }
  }
  $("corregir").onclick = corregirPendientes;
  $("auto").onchange = () => { if ($("auto").checked) corregirPendientes(); };

  // ---------- Módulos ----------
  const ctx = { uid: user.uid, codigo: codigoDe(user.uid), esAdmin: true };
  for (const m of MODULOS.filter((x) => x.admin)) {
    const el = document.createElement("div");
    el.className = "tarjeta";
    el.innerHTML = `<h2>${esc(m.titulo)}</h2><div></div>`;
    $("modulos").append(el);
    m.admin(el.lastElementChild, ctx);
  }

  // ---------- Borrar ensayo ----------
  $("borrar").onclick = async () => {
    if (!confirm("¿Borrar todos los votos y prompts? No se puede deshacer.")) return;
    const refs = [];
    for (const s of SLIDES.filter((x) => x.encuesta)) {
      (await getDocs(collection(db, "encuestas", s.encuesta.id, "votos"))).forEach((d) => refs.push(d.ref));
    }
    (await getDocs(collection(db, "prompts"))).forEach((d) => refs.push(d.ref));
    (await getDocs(collection(db, "preguntas"))).forEach((d) => refs.push(d.ref));
    for (let i = 0; i < refs.length; i += 400) {
      const b = writeBatch(db);
      refs.slice(i, i + 400).forEach((r) => b.delete(r));
      await b.commit();
    }
    await irA({ slide: 0, paso: 0 });
    alert(`Borrados ${refs.length} documentos.`);
  };
}
