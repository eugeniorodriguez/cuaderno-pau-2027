import { bucle } from './util.js';
import { Text } from 'pixi.js';

// Piezas comunes de las animaciones: textos reciclables, fases de una animación por pasos,
// planos de coordenadas y cuadrículas con paréntesis (heredadas de 2º de Bachillerato).

// Textos que se piden en cada fotograma: `poner` reutiliza el siguiente de la reserva y
// `fin` oculta los que sobran. Así un fotograma puede escribir lo que quiera sin crear
// objetos nuevos cada vez.
export function textos(app, fuente) {
  const reserva = [];
  let i = 0;
  return {
    inicio() { i = 0; },
    poner(texto, x, y, color, size = 14, ancla = [0.5, 0.5], alpha = 1) {
      let t = reserva[i];
      if (!t) {
        t = new Text({ text: '', style: { fontFamily: fuente, fontSize: size, fill: color } });
        app.stage.addChild(t);
        reserva.push(t);
      }
      i++;
      const s = String(texto);
      if (t.text !== s) t.text = s;
      if (t.style.fill !== color) t.style.fill = color;
      if (t.style.fontSize !== size) t.style.fontSize = size;
      t.anchor.set(ancla[0], ancla[1]);
      t.position.set(Math.round(x), Math.round(y));
      t.alpha = alpha;
      t.visible = true;
      return t;
    },
    fin() { for (let k = i; k < reserva.length; k++) reserva[k].visible = false; },
  };
}

// Número con coma decimal y signo menos tipográfico.
export const n = (v) => {
  if (typeof v === 'string') return v;
  const r = Math.round(v * 100) / 100;
  return String(r).replace('.', ',').replace(/^-/, '−');
};

// Dígitos en subíndice: sub(23) → "₂₃".
export const sub = (v) => String(v).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]);

// Geometría de una matriz dibujada con esquina superior izquierda en (x, y).
export function caja(filas, cols, x, y, celda = 34, alto = 28) {
  return {
    x, y, filas, cols, celda, alto,
    w: cols * celda, h: filas * alto,
    cx: (j) => x + (j + 0.5) * celda,
    cy: (i) => y + (i + 0.5) * alto,
  };
}

// Paréntesis curvos a los lados de una caja.
export function parentesis(g, b, color, ancho = 1.6) {
  const p = 6;
  const { x, y, w, h } = b;
  g.moveTo(x - 2, y - 2).quadraticCurveTo(x - 2 - p * 1.6, y + h / 2, x - 2, y + h + 2)
    .moveTo(x + w + 2, y - 2).quadraticCurveTo(x + w + 2 + p * 1.6, y + h / 2, x + w + 2, y + h + 2)
    .stroke({ width: ancho, color });
}

// Barras verticales de un determinante.
export function barras(g, b, color, ancho = 1.6) {
  const { x, y, w, h } = b;
  g.moveTo(x - 4, y - 2).lineTo(x - 4, y + h + 2)
    .moveTo(x + w + 4, y - 2).lineTo(x + w + 4, y + h + 2)
    .stroke({ width: ancho, color });
}

// Dibuja los elementos de M en la caja b. `color(i, j)` y `alpha(i, j)` son opcionales.
export function elementos(tx, b, M, color, size = 14, alpha) {
  for (let i = 0; i < M.length; i++) {
    for (let j = 0; j < M[i].length; j++) {
      const c = typeof color === 'function' ? color(i, j) : color;
      const a = alpha ? alpha(i, j) : 1;
      tx.poner(n(M[i][j]), b.cx(j), b.cy(i), c, size, [0.5, 0.5], a);
    }
  }
}

// Resalta una celda (o un rango de celdas) con un rectángulo relleno.
export function resaltar(g, b, i0, j0, i1, j1, color, alpha = 0.22) {
  g.roundRect(b.x + j0 * b.celda + 1, b.y + i0 * b.alto + 1,
    (j1 - j0 + 1) * b.celda - 2, (i1 - i0 + 1) * b.alto - 2, 5).fill({ color, alpha });
}

// Divide un ciclo de duración total en fases. Devuelve { k, u, t }: fase actual, progreso
// 0..1 dentro de ella y tiempo dentro del ciclo.
export function fases(t, duraciones) {
  const total = duraciones.reduce((a, b) => a + b, 0);
  let s = t % total;
  for (let k = 0; k < duraciones.length; k++) {
    if (s < duraciones[k]) return { k, u: s / duraciones[k], s };
    s -= duraciones[k];
  }
  return { k: duraciones.length - 1, u: 1, s };
}

// Suavizado 0..1 → 0..1.
export const suave = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
export const mezcla = (a, b, u) => a + (b - a) * u;

// Plano cartesiano: origen en (ox, oy) de pantalla y `e` píxeles por unidad.
export function plano(ox, oy, e) {
  return {
    ox, oy, e,
    x: (u) => ox + u * e,
    y: (v) => oy - v * e,
  };
}

// Cuadrícula y ejes de un plano dentro del rectángulo [x0, x1] × [y0, y1] de pantalla.
export function rejilla(g, P, x0, y0, x1, y1, c) {
  const i0 = Math.ceil((x0 - P.ox) / P.e);
  const i1 = Math.floor((x1 - P.ox) / P.e);
  const j0 = Math.ceil((P.oy - y1) / P.e);
  const j1 = Math.floor((P.oy - y0) / P.e);
  for (let i = i0; i <= i1; i++) g.moveTo(P.x(i), y0).lineTo(P.x(i), y1);
  for (let j = j0; j <= j1; j++) g.moveTo(x0, P.y(j)).lineTo(x1, P.y(j));
  g.stroke({ width: 1, color: c.linea, alpha: 0.45 });
  g.moveTo(x0, P.oy).lineTo(x1, P.oy).moveTo(P.ox, y0).lineTo(P.ox, y1)
    .stroke({ width: 1.2, color: c.tinta3 });
}

// Aplica la matriz 2×2 m = [[a, b], [c, d]] al vector (x, y).
export const aplicar = (m, [x, y]) => [m[0][0] * x + m[0][1] * y, m[1][0] * x + m[1][1] * y];
export const mul2 = (A, B) => [
  [A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
  [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]],
];
export const det2 = (m) => m[0][0] * m[1][1] - m[0][1] * m[1][0];
export const interp2 = (A, B, u) => A.map((f, i) => f.map((v, j) => mezcla(v, B[i][j], u)));
export const I2 = [[1, 0], [0, 1]];

// Figura en forma de "F": no tiene simetrías, así que se ve si una transformación la
// gira, la estira o la refleja.
export const FIGURA_F = [[0, 0], [0.5, 0], [0.5, 1], [1, 1], [1, 1.5], [0.5, 1.5],
  [0.5, 1.75], [1.25, 1.75], [1.25, 2.25], [0, 2.25]].map(([x, y]) => [x * 0.8, y * 0.8]);

// Polígono transformado por m y dibujado en el plano P.
export function poligono(g, P, pts, m, color, alphaRelleno = 0.25, ancho = 2) {
  const q = pts.map((p) => aplicar(m, p));
  g.poly(q.flatMap(([x, y]) => [P.x(x), P.y(y)]), true).fill({ color, alpha: alphaRelleno })
    .stroke({ width: ancho, color });
}

// Las animaciones por pasos corren un poco más despacio que el tiempo real: en 1º de ESO
// hace falta tiempo para leer cada paso.
export const VELOCIDAD = 0.8;
export function bucleMat(app, reducido, dibujar, tFijo = 0) {
  bucle(app, reducido, (t) => dibujar(t * VELOCIDAD), tFijo / VELOCIDAD);
}

// Exponentes en Unicode: sup(7) → "⁷".
export const sup = (v) => String(v).replace(/[\d+()]/g, (d) => ({ '+': '⁺', '(': '⁽', ')': '⁾' }[d] || '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]));

// Número romano (1-3999).
export function romano(v) {
  const t = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'],
    [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let r = '';
  for (const [n, s] of t) while (v >= n) { r += s; v -= n; }
  return r;
}
