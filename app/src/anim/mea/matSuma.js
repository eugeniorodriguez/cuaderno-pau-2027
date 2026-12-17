import { Graphics } from 'pixi.js';

import { bucleMat } from './mat.js';
import { caja, elementos, fases, n, parentesis, resaltar, suave, textos } from './mat.js';

// Suma y producto por un número, elemento a elemento. Primero 2A, luego 3B y al final
// 2A − 3B: cada casilla del resultado sale solo de las casillas que están en su sitio.
const A = [[2, 3], [-1, 7]];
const B = [[5, -2], [4, -9]];
const A2 = A.map((f) => f.map((v) => 2 * v));
const B3 = B.map((f) => f.map((v) => 3 * v));
const R = A2.map((f, i) => f.map((v, j) => v - B3[i][j]));
const ETAPAS = [
  { izq: ['2 ·', A], der: A2, op: (i, j) => `2 · ${n(A[i][j])} = ${n(A2[i][j])}` },
  { izq: ['3 ·', B], der: B3, op: (i, j) => `3 · ${n(B[i][j])} = ${n(B3[i][j])}` },
  { izq: [A2, '−', B3], der: R, op: (i, j) => `${n(A2[i][j])} − ${n(B3[i][j])} = ${n(R[i][j])}` },
];
const CELDAS = [[0, 0], [0, 1], [1, 0], [1, 1]];
const PASO = 1.1;

export default function matSuma(app, { colores: c, fuente, reducido }) {
  const g = new Graphics();
  app.stage.addChild(g);
  const tx = textos(app, fuente);
  const dur = ETAPAS.map(() => PASO * 4 + 1.4);

  bucleMat(app, reducido, (t) => {
    const { width: W, height: H } = app.screen;
    const { k, s } = fases(t, dur);
    const e = ETAPAS[k];
    const q = Math.min(3, Math.floor(s / PASO));
    const [ci, cj] = CELDAS[q];
    const hechos = Math.min(4, Math.floor(s / PASO) + 1);
    const piezas = [...e.izq, '=', e.der];
    const celda = Math.min(40, W / 12);
    const alto = 30;
    const wPieza = (p) => (typeof p === 'string' ? 34 : 2 * celda + 14);
    const total = piezas.reduce((a, p) => a + wPieza(p), 0);
    let x = (W - total) / 2;
    const y = H * 0.4 - alto;
    g.clear();
    tx.inicio();

    piezas.forEach((p, idx) => {
      const w = wPieza(p);
      if (typeof p === 'string') {
        tx.poner(p, x + w / 2, y + alto, c.tinta, 18);
      } else {
        const b = caja(2, 2, x + 7, y, celda, alto);
        const resultado = idx === piezas.length - 1;
        if (!resultado || s < PASO * 4) resaltar(g, b, ci, cj, ci, cj, resultado ? c.ok : c.aviso, 0.25);
        parentesis(g, b, c.tinta2);
        elementos(tx, b, p, resultado ? c.ok : c.tinta, 16,
          resultado ? (i, j) => (i * 2 + j < hechos ? 1 : 0.12) : undefined);
      }
      x += w;
    });
    const texto = s < PASO * 4 ? e.op(ci, cj) : 'cada casilla solo con la de su mismo sitio';
    const alpha = s < PASO * 4 ? suave(((s % PASO) / PASO) * 4) : 1;
    tx.poner(texto, W / 2, y + 2 * alto + 40, s < PASO * 4 ? c.aviso : c.tinta2, 16, [0.5, 0.5], alpha);
    tx.fin();
  }, dur[0] + dur[1] + PASO * 4 + 0.5);
}
