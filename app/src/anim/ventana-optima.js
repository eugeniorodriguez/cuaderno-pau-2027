// La ventana óptima (Ejercicio 1 de la PAU 2026).
// Ventana = rectángulo (ancho 2r, alto h) coronado por un semicírculo de radio r. Perímetro total 8 m:
//   2r + 2h + πr = 8  →  h = (8 − 2r − πr) / 2   (h ≥ 0 exige r ≤ 8/(2 + π) ≈ 1,56 m)
// Entra más luz cuanto mayor es el área:
//   A(r) = 2r·h + πr²/2 = 8r − (2 + π/2)·r²
//   A′(r) = 8 − (4 + π)·r = 0  →  r = 8/(4 + π) ≈ 1,12 m   (A″ = −(4 + π) < 0: máximo)
//   A máx = 32/(4 + π) ≈ 4,48 m², y en el óptimo h = r ≈ 1,12 m (ancho 2r ≈ 2,24 m).
// A la izquierda (arriba en el móvil), la ventana con r variable; a la derecha (abajo), la gráfica de A(r).
import { Graphics } from "pixi.js";
import { num, texto, poner, estilo, encajar, discontinua } from "./util.js";

const PERIMETRO = 8;
const altoRect = (r) => (PERIMETRO - 2 * r - Math.PI * r) / 2;
const area = (r) => 2 * r * altoRect(r) + (Math.PI * r * r) / 2;
const R_OPT = 8 / (4 + Math.PI);
const A_MAX = area(R_OPT);
const R_LIM = 8 / (2 + Math.PI);
const R_MIN = 0.2, R_MAX = 1.5; // recorrido de la animación
const PERIODO = 10000; // ms de una ida y vuelta a 1×
const GRAF = { r1: 1.65, a1: 5 }; // ejes de la gráfica: r ∈ [0; 1,65], A ∈ [0; 5]
const MUNDO = { ancho: 3.6, alto: 3.9 }; // metros que tienen que caber en el dibujo de la ventana

/** En pantallas anchas, los dos dibujos lado a lado; en el móvil, uno encima del otro. */
const anchoDoble = (ancho) => ancho >= 600;
export const alto = (ancho) => Math.round(anchoDoble(ancho) ? Math.min(ancho * 0.5 + 40, 470) : ancho * 1.75 + 40);

export default function ventanaOptima(app, { colores, fuente, reducido }) {
  const g = new Graphics();
  const T = (opc = {}) => texto(fuente, { color: colores.texto, ...opc });
  // Textos de la ventana
  const v1 = T({ color: colores.suave }), v2 = T({ negrita: true });
  const l2r = T({ color: colores.suave }), lh = T({ color: colores.suave }), lr = T({ color: colores.suave });
  // Textos de la gráfica
  const a1 = T({ color: colores.suave }), a2 = T({ color: colores.acento2, negrita: true }), a3 = T({ color: colores.suave });
  const ejeR = T({ color: colores.suave }), ejeA = T({ color: colores.suave }), rOpt = T({ color: colores.acento, negrita: true });
  const numsR = [0.5, 1.5].map((n) => [n, T({ color: colores.suave })]);
  const numsA = [1, 2, 3, 4, 5].map((n) => [n, T({ color: colores.suave })]);
  poner(v1, "Perímetro: 2r + 2h + πr = 8 m");
  poner(l2r, "2r"); poner(lh, "h"); poner(lr, "r");
  poner(a1, "A(r) = 2r·h + πr²/2");
  poner(ejeR, "r (m)"); poner(ejeA, "A (m²)"); poner(rOpt, num(R_OPT));
  for (const [n, t] of numsR) { poner(t, num(n, 1)); t.anchor.set(0.5, 0); }
  for (const [n, t] of numsA) { poner(t, num(n, 0)); t.anchor.set(1, 0.5); }
  l2r.anchor.set(0.5, 0); lh.anchor.set(0, 0.5); lr.anchor.set(0.5, 1);
  ejeR.anchor.set(1, 1); ejeA.anchor.set(0, 1); rOpt.anchor.set(0.5, 0);
  const textosNormales = [v1, v2, a1, a2, a3, l2r, lh, lr];
  const textosPequenos = [ejeR, ejeA, rOpt, ...numsR.map((x) => x[1]), ...numsA.map((x) => x[1])];
  app.stage.addChild(g, ...textosNormales, ...textosPequenos);

  // Con movimiento reducido arranca (en pausa) con una ventana estrecha, lejos del óptimo.
  let t = reducido ? PERIODO * 0.15 : 0;

  function dibujar() {
    const W = app.screen.width, H = app.screen.height;
    const doble = anchoDoble(W);
    // Paneles: [x, y, ancho, alto]
    const pV = doble ? [0, 0, W * 0.44, H] : [0, 0, W, Math.round(H * 0.5)];
    const pG = doble ? [W * 0.48, 0, W * 0.52, H] : [0, pV[3], W, H - pV[3]];
    const s = (doble ? pV[2] : W) < 380 ? 13 : 14, linea = Math.round(s * 1.45);
    for (const x of textosNormales) estilo(x, { fontSize: s });
    for (const x of textosPequenos) estilo(x, { fontSize: s - 2 });

    const r = R_MIN + ((R_MAX - R_MIN) * (1 - Math.cos((2 * Math.PI * t) / PERIODO))) / 2;
    const h = altoRect(r), A = area(r);
    const enMaximo = Math.abs(r - R_OPT) < 0.025;

    g.clear();

    // ---------- La ventana ----------
    {
      const [x0, y0, w, alto] = pV;
      v1.position.set(x0 + 4, y0 + 4);
      poner(v2, `r = ${num(r)} m   ·   h = ${num(h)} m`);
      v2.position.set(x0 + 4, y0 + 4 + linea);
      encajar(v1, w - 8); encajar(v2, w - 8);
      const arriba = y0 + 10 + 2 * linea + 6, abajo = y0 + alto - (s + 14); // hueco para «2r» debajo
      const esc = Math.min((w - 8) / MUNDO.ancho, (abajo - arriba) / MUNDO.alto);
      const cx = x0 + w / 2, yb = abajo, R = r * esc, yt = yb - h * esc;
      const xl = cx - R, xr = cx + R;
      // Suelo
      g.moveTo(x0 + 4, yb).lineTo(x0 + w - 4, yb).stroke({ width: 1, color: colores.borde });
      // Cristal (más luz, más intenso) y marco
      g.moveTo(xl, yb).lineTo(xl, yt).arc(cx, yt, R, Math.PI, 0).lineTo(xr, yb).closePath()
        .fill({ color: colores.acento2, alpha: 0.08 + 0.32 * (A / A_MAX) ** 2 })
        .stroke({ width: 3, color: enMaximo ? colores.acento : colores.texto, join: "round" });
      // Separación entre rectángulo y semicírculo, radio y cotas
      discontinua(g, xl, yt, xr, yt, 4, 4).stroke({ width: 1, color: colores.suave });
      g.moveTo(cx, yt).lineTo(cx + R * Math.cos(-Math.PI / 4), yt + R * Math.sin(-Math.PI / 4)).stroke({ width: 1.5, color: colores.suave });
      lr.position.set(cx + R * 0.35, yt - R * 0.35 - 2);
      lr.visible = R > 22;
      const yc = yb + 6; // cota del ancho
      g.moveTo(xl, yc).lineTo(xr, yc).moveTo(xl, yc - 4).lineTo(xl, yc + 4).moveTo(xr, yc - 4).lineTo(xr, yc + 4)
        .stroke({ width: 1, color: colores.suave });
      l2r.position.set(cx, yc + 3);
      const xc = Math.min(xr + 8, x0 + w - 14); // cota del alto, a la derecha
      g.moveTo(xc, yb).lineTo(xc, yt).moveTo(xc - 4, yb).lineTo(xc + 4, yb).moveTo(xc - 4, yt).lineTo(xc + 4, yt)
        .stroke({ width: 1, color: colores.suave });
      lh.position.set(xc + 4, (yb + yt) / 2);
    }

    // ---------- La gráfica de A(r) ----------
    {
      const [x0, y0, w, alto] = pG;
      const arriba0 = y0 + (doble ? 4 : 12);
      a1.position.set(x0 + 4, arriba0);
      poner(a2, `A = ${num(A)} m²`);
      a2.position.set(x0 + 4, arriba0 + linea);
      poner(a3, `Máximo: r = 8/(4 + π) ≈ ${num(R_OPT)} m  ·  A ≈ ${num(A_MAX)} m²`);
      estilo(a3, { fill: enMaximo ? colores.acento : colores.suave, fontWeight: enMaximo ? "700" : "400" });
      a3.position.set(x0 + 4, arriba0 + 2 * linea);
      for (const x of [a1, a2, a3]) encajar(x, w - 8);
      const caja = { x: x0 + 30, y: arriba0 + 3 * linea + 14, w: w - 30 - 10 };
      caja.h = y0 + alto - caja.y - (s + 8);
      const px = (rr) => caja.x + (rr / GRAF.r1) * caja.w;
      const py = (aa) => caja.y + caja.h - (aa / GRAF.a1) * caja.h;
      // Ejes y marcas
      g.moveTo(caja.x, py(0)).lineTo(caja.x + caja.w, py(0)).moveTo(caja.x, py(0)).lineTo(caja.x, caja.y);
      for (const [n, tx] of numsR) { g.moveTo(px(n), py(0)).lineTo(px(n), py(0) + 4); tx.position.set(px(n), py(0) + 5); }
      for (const [n, ty] of numsA) { g.moveTo(caja.x - 4, py(n)).lineTo(caja.x, py(n)); ty.position.set(caja.x - 6, py(n)); }
      g.stroke({ width: 1, color: colores.suave, alpha: 0.7 });
      ejeR.position.set(caja.x + caja.w, py(0) - 4);
      ejeA.position.set(caja.x + 8, caja.y - 2);
      // Curva A(r) para 0 ≤ r ≤ 8/(2 + π)
      for (let i = 0; i <= 160; i++) {
        const rr = (R_LIM * i) / 160;
        if (i) g.lineTo(px(rr), py(area(rr))); else g.moveTo(px(rr), py(area(rr)));
      }
      g.stroke({ width: 3, color: colores.texto });
      // Máximo: línea discontinua hasta el eje y su valor
      discontinua(g, px(R_OPT), py(0), px(R_OPT), py(A_MAX)).stroke({ width: 1.5, color: colores.acento });
      g.moveTo(px(R_OPT), py(0) - 0).lineTo(px(R_OPT), py(0) + 4).stroke({ width: 1, color: colores.acento });
      rOpt.position.set(px(R_OPT), py(0) + 5);
      g.circle(px(R_OPT), py(A_MAX), enMaximo ? 9 : 7).stroke({ width: 2, color: colores.acento });
      // Punto que se mueve, con sus guías
      discontinua(g, px(r), py(0), px(r), py(A), 3, 4).stroke({ width: 1, color: colores.acento2, alpha: 0.7 });
      discontinua(g, caja.x, py(A), px(r), py(A), 3, 4).stroke({ width: 1, color: colores.acento2, alpha: 0.7 });
      g.circle(px(r), py(A), 6).fill(colores.acento2);
    }
  }

  const paso = (ticker) => { t += ticker.deltaMS; dibujar(); };
  app.ticker.add(paso);
  dibujar();
  return () => app.ticker.remove(paso);
}
