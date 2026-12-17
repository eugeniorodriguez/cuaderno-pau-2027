// Monta una animación en un marcador <div class="anim" data-anim="nombre"> (lo deja aHtml en wiki.js).
// PixiJS se carga aquí con import() dinámico: solo cuando una página tiene animaciones.
//
// El montador se encarga de lo común a todas:
// - el lienzo se adapta al ancho del contenedor (ResizeObserver);
// - controles en HTML debajo del lienzo (nunca encima del dibujo): reproducir/pausa y velocidad 0,5× · 1× · 2×;
// - prefers-reduced-motion: arranca en pausa;
// - colores del tema (variables CSS); si cambia el tema (data-tema o el modo del sistema), se vuelve a montar;
// - fuera de la pantalla se para el reloj, para no gastar batería.
import { REGISTRO } from "./index.js";

const VELOCIDADES = [0.5, 1, 2];
const VARIABLES = { texto: "--texto", suave: "--suave", acento: "--acento", acento2: "--acento-2", borde: "--borde", verde: "--verde", ambar: "--ambar", superficie: "--superficie", fondo: "--fondo" };

/** Lee los colores del tema actual de las variables CSS de styles.css. */
function leerColores() {
  const css = getComputedStyle(document.documentElement);
  return Object.fromEntries(Object.entries(VARIABLES).map(([k, v]) => [k, css.getPropertyValue(v).trim() || "#888888"]));
}

/** La fuente de la app (--fuente) como lista de familias, que es lo que entiende Pixi. */
function leerFuente() {
  const f = getComputedStyle(document.documentElement).getPropertyValue("--fuente");
  const lista = f.split(",").map((x) => x.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
  return lista.length ? lista : ["sans-serif"];
}

const crear = (etiqueta, clase, texto) => {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto != null) el.textContent = texto;
  return el;
};

/** Monta la animación del marcador. Devuelve una función que la destruye (síncrona; sirve aunque aún esté cargando). */
export function montarAnimacion(marcador) {
  const nombre = marcador.dataset.anim ?? "";
  marcador.replaceChildren();
  if (!Object.hasOwn(REGISTRO, nombre)) {
    marcador.classList.add("anim-aviso");
    marcador.textContent = `Animación no disponible${nombre ? ` («${nombre}»)` : ""}.`;
    return () => {};
  }

  const lienzo = crear("div", "anim-lienzo");
  const cargando = crear("p", "anim-cargando", "Cargando animación…");
  lienzo.append(cargando);
  const controles = crear("div", "anim-controles");
  const boton = crear("button", "anim-reproducir");
  boton.type = "button";
  const grupo = crear("div", "anim-velocidades");
  grupo.setAttribute("role", "group");
  grupo.setAttribute("aria-label", "Velocidad");
  grupo.append(crear("span", "anim-etiqueta", "Velocidad"));
  const botonesVel = VELOCIDADES.map((v) => {
    const b = crear("button", null, `${String(v).replace(".", ",")}×`);
    b.type = "button";
    b.addEventListener("click", () => { estado.velocidad = v; aplicar(); });
    grupo.append(b);
    return b;
  });
  controles.append(boton, grupo);
  marcador.append(lienzo, controles);

  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const estado = { velocidad: 1, pausado: reducido, visible: true };
  let app = null, modulo = null, limpiar = null, vivo = true, generacion = 0;

  /** Pasa el estado a los controles y al reloj de Pixi (velocidad 0 = pausa; así se sigue redibujando al cambiar de tamaño). */
  function aplicar() {
    boton.textContent = estado.pausado ? "▶ Reproducir" : "❚❚ Pausa";
    botonesVel.forEach((b, i) => b.setAttribute("aria-pressed", String(VELOCIDADES[i] === estado.velocidad)));
    if (!app) return;
    app.ticker.speed = estado.pausado ? 0 : estado.velocidad;
    if (estado.visible) app.ticker.start(); else app.ticker.stop();
  }
  boton.addEventListener("click", () => { estado.pausado = !estado.pausado; aplicar(); });
  aplicar();

  const altoPara = (ancho) => Math.round(modulo?.alto ? modulo.alto(ancho) : ancho * 0.6);
  const anchoActual = () => Math.max(240, Math.floor(lienzo.clientWidth || marcador.clientWidth || 320));

  function desmontarApp() {
    try { limpiar?.(); } catch { /* la limpieza de la animación no debe romper la página */ }
    limpiar = null;
    if (app) { app.destroy({ removeView: true }, { children: true, texture: true, textureSource: true }); app = null; }
  }

  /** Crea la aplicación de Pixi y arranca la animación (también al cambiar el tema). */
  async function arrancar() {
    const mia = ++generacion;
    const [{ Application }, mod] = await Promise.all([import("pixi.js"), REGISTRO[nombre]()]);
    modulo = mod;
    if (!vivo || mia !== generacion) return;
    const ancho = anchoActual();
    const nueva = new Application();
    await nueva.init({
      width: ancho, height: altoPara(ancho), backgroundAlpha: 0, antialias: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2), autoDensity: true, preference: "webgl",
    });
    if (!vivo || mia !== generacion) { nueva.destroy({ removeView: true }, { children: true }); return; }
    desmontarApp();
    app = nueva;
    app.canvas.setAttribute("role", "img");
    app.canvas.setAttribute("aria-label", `Animación: ${nombre.replace(/-/g, " ")}`);
    lienzo.replaceChildren(app.canvas);
    const r = mod.default(app, { colores: leerColores(), fuente: leerFuente(), reducido });
    limpiar = typeof r === "function" ? r : null;
    aplicar();
  }

  const fallo = (e) => {
    console.error("No se pudo montar la animación", nombre, e);
    if (vivo) { lienzo.replaceChildren(crear("p", "anim-aviso", "No se ha podido cargar la animación.")); controles.hidden = true; }
  };
  arrancar().catch(fallo);

  // Responsive: el lienzo sigue el ancho del contenedor.
  let ultimoAncho = 0;
  const ro = new ResizeObserver(() => {
    if (!app) return;
    const ancho = anchoActual();
    if (ancho === ultimoAncho) return;
    ultimoAncho = ancho;
    app.renderer.resize(ancho, altoPara(ancho));
  });
  ro.observe(lienzo);

  // Fuera de la pantalla, el reloj se para.
  const io = new IntersectionObserver(([e]) => { estado.visible = e.isIntersecting; aplicar(); });
  io.observe(marcador);

  // Cambio de tema: claro/oscuro con el botón (data-tema) o con el sistema. Se vuelve a montar con los colores nuevos.
  const recolorear = () => { arrancar().catch(fallo); };
  const mo = new MutationObserver(recolorear);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-tema"] });
  const oscuro = matchMedia("(prefers-color-scheme: dark)");
  oscuro.addEventListener("change", recolorear);

  return () => {
    vivo = false;
    ro.disconnect(); io.disconnect(); mo.disconnect();
    oscuro.removeEventListener("change", recolorear);
    desmontarApp();
  };
}
