// Utilidades comunes de las animaciones: números en formato español, texto, líneas discontinuas y recorte de rectas.
import { Text } from "pixi.js";

const formatos = {};
/** 1.1202 → "1,12" (coma decimal y signo menos de verdad). */
export function num(x, decimales = 2) {
  const f = (formatos[decimales] ??= new Intl.NumberFormat("es-ES", { minimumFractionDigits: decimales, maximumFractionDigits: decimales, useGrouping: false }));
  const t = f.format(Object.is(x, -0) ? 0 : x);
  return /^-0(,0*)?$/.test(t) ? t.slice(1) : t.replace("-", "−");
}

/** Crea un texto de Pixi con la fuente de la app. */
export function texto(fuente, opciones = {}) {
  const { tamano = 14, color, negrita = false, ...resto } = opciones;
  const t = new Text({ text: "", style: { fontFamily: fuente, fontSize: tamano, fill: color, fontWeight: negrita ? "700" : "400" }, ...resto });
  return t;
}

/** Cambia el texto solo si ha cambiado (rehacer la textura en cada fotograma es caro). */
export function poner(t, valor) { if (t.text !== valor) t.text = valor; }

/** Cambia una propiedad del estilo solo si ha cambiado (cada cambio rehace la textura del texto). */
export function estilo(t, propiedades) {
  for (const [k, v] of Object.entries(propiedades)) if (t.style[k] !== v) t.style[k] = v;
}

/** Si un texto no cabe en `maximo` píxeles de ancho, lo encoge (red de seguridad para pantallas estrechas). */
export function encajar(t, maximo) {
  t.scale.set(1);
  if (t.width > maximo) t.scale.set(maximo / t.width);
}

/** Línea discontinua de (x1, y1) a (x2, y2) en un Graphics (hay que llamar a .stroke() después). */
export function discontinua(g, x1, y1, x2, y2, trazo = 6, hueco = 5) {
  const largo = Math.hypot(x2 - x1, y2 - y1);
  if (!largo) return g;
  const ux = (x2 - x1) / largo, uy = (y2 - y1) / largo;
  for (let d = 0; d < largo; d += trazo + hueco) {
    const e = Math.min(d + trazo, largo);
    g.moveTo(x1 + ux * d, y1 + uy * d).lineTo(x1 + ux * e, y1 + uy * e);
  }
  return g;
}

/** Recorta la recta y = y0 + m·(x − x0) a la caja [xa, xb] × [ya, yb]. Devuelve [x1, y1, x2, y2] o null. */
export function recortarRecta(x0, y0, m, xa, xb, ya, yb) {
  let t0 = xa, t1 = xb; // intervalo de x dentro de la caja
  if (m !== 0) {
    const xs = [x0 + (ya - y0) / m, x0 + (yb - y0) / m].sort((a, b) => a - b);
    t0 = Math.max(t0, xs[0]); t1 = Math.min(t1, xs[1]);
  } else if (y0 < ya || y0 > yb) return null;
  if (t0 >= t1) return null;
  return [t0, y0 + m * (t0 - x0), t1, y0 + m * (t1 - x0)];
}

/** Suavizado entre 0 y 1 (arranca y frena despacio). */
export const suave = (s) => (s <= 0 ? 0 : s >= 1 ? 1 : s * s * (3 - 2 * s));
