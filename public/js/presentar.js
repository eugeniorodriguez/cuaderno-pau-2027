// Vista del proyector. Si has entrado como admin, las flechas / el mando controlan la charla.
import { db, collection, onSnapshot, usuarioActual, codigoDe } from "./firebase.js";
import { SLIDES, TAREA_JUEGO, PROMPT_CORRECTOR } from "./slides.js";
import { escucharEstado, siguiente, irA, vigilarRecarga, soyAdmin, esc } from "./estado.js";
import { MODULOS } from "./modulos/index.js";

const $ = (id) => document.getElementById(id);
const user = await usuarioActual();
const admin = await soyAdmin(user);
const ctx = { uid: user?.uid, codigo: user ? codigoDe(user.uid) : "", esAdmin: admin };
const URL_APP = location.origin + "/";

vigilarRecarga();

function qrSvg(texto) {
  const q = qrcode(0, "M");
  q.addData(texto); q.make();
  return q.createSvgTag({ cellSize: 8, margin: 0, scalable: true });
}

// ---------- Control con teclado (solo admin) ----------
let actual = { slide: 0, paso: 0 };
if (admin) {
  addEventListener("keydown", (e) => {
    if (["ArrowRight", "PageDown", " ", "Enter"].includes(e.key)) irA(siguiente(actual, +1));
    else if (["ArrowLeft", "PageUp", "Backspace"].includes(e.key)) irA(siguiente(actual, -1));
    else if (e.key === "f") document.documentElement.requestFullscreen?.();
    else return;
    e.preventDefault();
  });
}

// ---------- Pintar diapositivas ----------
let parar = [];
let ultimaSlide = -1;
escucharEstado((estado) => {
  actual = estado;
  $("contador").textContent = `${estado.slide + 1} / ${SLIDES.length}${admin ? "" : " · solo lectura"}`;
  if (estado.slide !== ultimaSlide) {
    parar.forEach((f) => f()); parar = [];
    ultimaSlide = estado.slide;
    pintar(SLIDES[estado.slide]);
  }
  aplicarPaso(estado.paso);
});

function aplicarPaso(paso) {
  document.querySelectorAll("[data-paso]").forEach((el) => {
    el.classList.toggle("oculto", Number(el.dataset.paso) > paso);
  });
  document.querySelectorAll("[data-correcta]").forEach((el) => el.classList.toggle("correcta", paso >= 1));
}

function pintar(s) {
  const d = $("diapo");
  d.className = "diapo";
  const qrMini = !["portada", "corrector"].includes(s.tipo) ? `<div class="qr-mini">${qrSvg(URL_APP)}</div>` : "";
  switch (s.tipo) {
    case "portada":
      d.innerHTML = `<div class="portada"><div><h1>${s.titulo}</h1><h2>${s.subtitulo ?? ""}</h2>
        <p class="url">Escanea y entra: <strong>${esc(URL_APP.replace(/^https?:\/\//, ""))}</strong></p></div>
        <div class="qr">${qrSvg(URL_APP)}</div></div>`;
      break;
    case "frase":
      d.classList.add("centro");
      d.innerHTML = `<div class="frase">${s.titulo}</div>`;
      break;
    case "seccion":
      d.classList.add("centro");
      d.innerHTML = `<div class="seccion-titulo">${s.titulo}</div><h2>${s.subtitulo ?? ""}</h2>`;
      break;
    case "imagen":
      d.innerHTML = `<h1>${s.titulo}</h1><img class="foto" src="${s.imagen}" alt="">`;
      break;
    case "lista":
      d.innerHTML = `<h1>${s.titulo}</h1><ul class="puntos">${s.puntos.map((p, i) => `<li data-paso="${i + 1}">${p}</li>`).join("")}</ul>`;
      break;
    case "tabla":
      d.innerHTML = `<h1>${s.titulo}</h1><table><tr>${s.cabecera.map((c) => `<th>${c}</th>`).join("")}</tr>
        ${s.filas.map((f, i) => `<tr data-paso="${i + 1}">${f.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table>`;
      break;
    case "encuesta":
      pintarEncuesta(d, s);
      break;
    case "corrector":
      d.innerHTML = `<h1>${s.titulo}</h1><div class="corrector">
        <div><div class="suave">La tarea</div><p class="tarea">${esc(TAREA_JUEGO)}</p></div>
        <pre data-paso="1">${esc(PROMPT_CORRECTOR)}</pre></div>`;
      break;
    case "ranking":
      pintarRanking(d, s);
      break;
    case "modulo": {
      const m = MODULOS.find((x) => x.id === s.modulo);
      if (m?.proyector) {
        d.innerHTML = `<h1>${s.titulo}</h1><div id="mod"></div>`;
        const stop = m.proyector($("mod"), ctx);
        if (typeof stop === "function") parar.push(stop);
      } else {
        d.classList.add("centro");
        d.innerHTML = `<div class="vacio">${s.vacio ?? s.titulo}</div>`;
      }
      break;
    }
  }
  d.insertAdjacentHTML("beforeend", qrMini);
}

function pintarEncuesta(d, s) {
  const { id, opciones, correcta } = s.encuesta;
  d.innerHTML = `<h1>${s.titulo}</h1><div class="barras">${opciones.map((o, i) => `
    <div class="barra" ${i === correcta ? "data-correcta" : ""}><span>${esc(o)}</span>
    <div><div class="relleno" id="b${i}" style="width:0"></div></div><span class="valor" id="v${i}">0</span></div>`).join("")}
    </div><div class="total" id="total"></div>`;
  if (!user) { $("total").textContent = "Entra en /admin para ver los votos."; return; }
  parar.push(onSnapshot(collection(db, "encuestas", id, "votos"), (snap) => {
    const cuenta = opciones.map(() => 0);
    snap.forEach((v) => { const o = v.data().opcion; if (o in cuenta) cuenta[o]++; });
    const max = Math.max(1, ...cuenta);
    cuenta.forEach((c, i) => { $(`b${i}`).style.width = `${(c / max) * 100}%`; $(`v${i}`).textContent = c; });
    $("total").textContent = `${snap.size} respuesta${snap.size === 1 ? "" : "s"}`;
  }));
}

function pintarRanking(d, s) {
  d.innerHTML = `<h1>${s.titulo}</h1><div class="ranking" id="rk"></div><div id="win" data-paso="1"></div>`;
  if (!admin) { $("rk").innerHTML = `<p class="suave">El ranking solo se ve con sesión de admin.</p>`; return; }
  parar.push(onSnapshot(collection(db, "prompts"), (snap) => {
    const lista = snap.docs.map((x) => ({ uid: x.id, ...x.data() }))
      .filter((p) => p.estado === "corregido")
      .sort((a, b) => b.nota - a.nota || (a.enviado?.seconds ?? 0) - (b.enviado?.seconds ?? 0));
    const top = lista.slice(0, 5);
    $("rk").innerHTML = top.length
      ? top.map((p, i) => `<div class="puesto"><span>${["🥇", "🥈", "🥉", "4º", "5º"][i]}</span>
          <span class="codigo">${codigoDe(p.uid)}</span><span class="nota">${Number(p.nota).toFixed(1)}</span></div>`).join("")
      : `<p class="suave">Esperando correcciones… (${snap.size} prompts enviados)</p>`;
    $("win").innerHTML = top[0] ? `<div class="ganador">${esc(top[0].texto)}</div>` : "";
    aplicarPaso(actual.paso);
  }));
}
