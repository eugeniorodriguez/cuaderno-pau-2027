// De la recta secante a la recta tangente.
// Curva f(x) = x³/4 − x + 1, punto fijo P = (2, f(2)) = (2, 1) y un punto Q de la curva que se acerca a P.
// La pendiente de la secante PQ, (f(2 + h) − f(2)) / h, tiende a f′(2) = 3·2²/4 − 1 = 2 cuando h → 0.
// Se alterna: una vez Q llega por la derecha (desde x = 3) y otra por la izquierda (desde x = 0).
import { Container, Graphics } from "pixi.js";
import { num, texto, poner, estilo, encajar, recortarRecta, suave } from "./util.js";

const f = (x) => x ** 3 / 4 - x + 1;
const df = (x) => (3 * x * x) / 4 - 1;
const A = 2; // abscisa de P
const RANGO = { x0: -2.6, x1: 3.3, y0: -0.9, y1: 5.3 };
const LADOS = [1, -2]; // h inicial: Q sale de x = 3 (derecha) o de x = 0 (izquierda)
// Duraciones (ms, a velocidad 1×): Q se acerca · se ve la tangente · Q vuelve a su sitio
const T_ACERCA = 5000, T_TANGENTE = 3200, T_VUELTA = 900, T_CICLO = T_ACERCA + T_TANGENTE + T_VUELTA;

/** Altura del lienzo para un ancho dado: en el móvil, casi cuadrado; en escritorio, apaisado. */
export const alto = (ancho) => Math.round(ancho < 520 ? ancho * 0.9 + 80 : Math.min(ancho * 0.5 + 90, 480));

export default function rectaTangente(app, { colores, fuente, reducido }) {
  const g = new Graphics();
  const marcas = new Container(); // números de los ejes
  const tam = () => (app.screen.width < 420 ? 13 : 15);
  const t1 = texto(fuente, { color: colores.suave });
  const t2 = texto(fuente, { color: colores.acento2, negrita: true });
  const t3 = texto(fuente, { color: colores.acento, negrita: true });
  const tP = texto(fuente, { color: colores.texto, negrita: true });
  const tQ = texto(fuente, { color: colores.acento2, negrita: true });
  const tF = texto(fuente, { color: colores.suave });
  poner(tP, "P"); poner(tQ, "Q"); poner(tF, "y = f(x)");
  tP.anchor.set(1, 1); tQ.anchor.set(0, 1); tF.anchor.set(1, 0.5);
  const numerosX = [-2, -1, 1, 2, 3].map((n) => { const t = texto(fuente, { color: colores.suave }); poner(t, num(n, 0)); t.anchor.set(0.5, 0); marcas.addChild(t); return [n, t]; });
  const numerosY = [2, 3, 4, 5].map((n) => { const t = texto(fuente, { color: colores.suave }); poner(t, num(n, 0)); t.anchor.set(1, 0.5); marcas.addChild(t); return [n, t]; });
  app.stage.addChild(g, marcas, tF, t1, t2, t3, tP, tQ);

  // Con movimiento reducido arranca en pausa (lo pone el montador) a mitad de camino, que ya dice algo.
  let t = reducido ? T_ACERCA * 0.45 : 0;

  function dibujar() {
    const W = app.screen.width, H = app.screen.height, s = tam(), lh = Math.round(s * 1.45);
    for (const x of [t1, t2, t3, tP, tQ, tF]) estilo(x, { fontSize: s });
    for (const [, x] of [...numerosX, ...numerosY]) estilo(x, { fontSize: s - 2 });

    // Banda de textos arriba (nunca encima de la gráfica) y zona de dibujo debajo.
    const banda = 10 + lh * 3;
    const caja = { x: 30, y: banda + 6, w: W - 30 - 14, h: H - banda - 6 - (s + 10) };
    const px = (x) => caja.x + ((x - RANGO.x0) / (RANGO.x1 - RANGO.x0)) * caja.w;
    const py = (y) => caja.y + caja.h - ((y - RANGO.y0) / (RANGO.y1 - RANGO.y0)) * caja.h;

    // Momento del ciclo
    const n = Math.floor(t / T_CICLO), u = t - n * T_CICLO;
    const h0 = LADOS[n % 2];
    let h, tangente = 0;
    if (u < T_ACERCA) h = h0 * (1 - u / T_ACERCA) ** 2; // se acerca cada vez más despacio
    else if (u < T_ACERCA + T_TANGENTE) { h = 0; tangente = suave((u - T_ACERCA) / 500); }
    else { h = 0; tangente = 1 - suave((u - T_ACERCA - T_TANGENTE) / T_VUELTA); }
    const llegado = Math.abs(h) < 1e-3;

    g.clear();
    // Ejes
    g.moveTo(caja.x, py(0)).lineTo(caja.x + caja.w, py(0)).moveTo(px(0), caja.y).lineTo(px(0), caja.y + caja.h)
      .stroke({ width: 1, color: colores.suave, alpha: 0.6 });
    for (const [x, tx] of numerosX) { g.moveTo(px(x), py(0) - 3).lineTo(px(x), py(0) + 3); tx.position.set(px(x), py(0) + 5); }
    for (const [y, ty] of numerosY) { g.moveTo(px(0) - 3, py(y)).lineTo(px(0) + 3, py(y)); ty.position.set(px(0) - 6, py(y)); }
    g.stroke({ width: 1, color: colores.suave, alpha: 0.6 });

    // Curva (solo la parte que cabe en la caja)
    let dentro = false;
    for (let i = 0; i <= 240; i++) {
      const x = RANGO.x0 + ((RANGO.x1 - RANGO.x0) * i) / 240, y = f(x);
      if (y < RANGO.y0 || y > RANGO.y1) { dentro = false; continue; }
      if (dentro) g.lineTo(px(x), py(y)); else g.moveTo(px(x), py(y));
      dentro = true;
    }
    g.stroke({ width: 3, color: colores.texto });
    const xF = 2.9;
    tF.position.set(px(xF) - 10, py(f(xF)));

    // Recta secante PQ (o, cuando Q llega a P, la tangente)
    const yA = f(A);
    const m = llegado ? df(A) : (f(A + h) - yA) / h;
    const linea = (pend, ancho, color, alfa) => {
      const r = recortarRecta(A, yA, pend, RANGO.x0, RANGO.x1, RANGO.y0, RANGO.y1);
      if (r) g.moveTo(px(r[0]), py(r[1])).lineTo(px(r[2]), py(r[3])).stroke({ width: ancho, color, alpha: alfa });
    };
    if (!llegado) linea(m, 2, colores.acento2, 0.9);
    if (tangente > 0) linea(df(A), 3, colores.acento, tangente);

    // Puntos
    if (!llegado) g.circle(px(A + h), py(f(A + h)), 6).fill(colores.acento2);
    g.circle(px(A), py(yA), 6).fill(colores.texto);
    tP.position.set(px(A) - 8, py(yA) - 6);
    tQ.visible = !llegado;
    if (!llegado) tQ.position.set(px(A + h) + 8, py(f(A + h)) - 6);

    // Textos
    t1.position.set(4, 6);
    const estrecho = W < 520;
    poner(t1, estrecho ? `f(x) = x³/4 − x + 1   ·   h = ${num(h)}` : `f(x) = x³/4 − x + 1   ·   P = (2, 1)   ·   Q = (2 + h, f(2 + h))   ·   h = ${num(h)}`);
    t2.position.set(4, 6 + lh);
    t2.alpha = llegado ? 0.45 : 1;
    poner(t2, llegado ? "h = 0: Q coincide con P" : `pendiente de la secante = ${num(m)}`);
    t3.position.set(4, 6 + 2 * lh);
    t3.alpha = llegado ? Math.max(tangente, 0.25) : 1;
    estilo(t3, { fill: llegado ? colores.acento : colores.suave, fontWeight: llegado ? "700" : "400" });
    poner(t3, llegado ? `Tangente: pendiente = f′(2) = ${num(df(A), 0)}` : `Q se acerca a P por la ${h0 > 0 ? "derecha" : "izquierda"}…`);
    for (const x of [t1, t2, t3]) encajar(x, W - 8);
  }

  const paso = (ticker) => { t += ticker.deltaMS; dibujar(); };
  app.ticker.add(paso);
  dibujar();
  return () => app.ticker.remove(paso);
}
