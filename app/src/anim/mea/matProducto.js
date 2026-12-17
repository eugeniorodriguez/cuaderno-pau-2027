import { Graphics } from 'pixi.js';

import { bucleMat } from './mat.js';
import { caja, elementos, fases, n, parentesis, resaltar, sub, suave, textos } from './mat.js';

// Producto fila por columna. Para cada casilla de C se resalta la fila de A y la columna
// de B, aparecen los productos uno a uno y la suma cae en su sitio. Debajo, las
// dimensiones: las de dentro tienen que coincidir y las de fuera dan el tamaño de C.
const A = [[1, 2, 0], [3, -1, 2]];
const B = [[2, 1], [0, -1], [4, 3]];
const C = A.map((f) => B[0].map((_, j) => f.reduce((s, a, k) => s + a * B[k][j], 0)));
const CELDAS = [[0, 0], [0, 1], [1, 0], [1, 1]];
const D = 3.2;

export default function matProducto(app, { colores: c, fuente, reducido }) {
  const g = new Graphics();
  app.stage.addChild(g);
  const tx = textos(app, fuente);

  bucleMat(app, reducido, (t) => {
    const { width: W, height: H } = app.screen;
    const { k, u } = fases(t, [...CELDAS.map(() => D), 2.4]);
    const fin = k === CELDAS.length;
    const [i, j] = fin ? [-1, -1] : CELDAS[k];
    const celda = Math.min(40, (W - 120) / 7);
    const alto = Math.min(30, (H - 110) / 3);
    const total = 7 * celda + 90;
    const x0 = (W - total) / 2;
    const y0 = 22;
    const bA = caja(2, 3, x0, y0 + alto / 2, celda, alto);
    const bB = caja(3, 2, bA.x + bA.w + 38, y0, celda, alto);
    const bC = caja(2, 2, bB.x + bB.w + 52, y0 + alto / 2, celda, alto);
    g.clear();
    tx.inicio();

    if (!fin) {
      resaltar(g, bA, i, 0, i, 2, c.acento, 0.18);
      resaltar(g, bB, 0, j, 2, j, c.aviso, 0.18);
      resaltar(g, bC, i, j, i, j, c.ok, 0.25);
    }
    // Término que se está sumando: se resaltan a la vez su elemento de A y el de B.
    const m = fin ? -1 : Math.min(2, Math.floor((u / 0.75) * 3));
    if (m >= 0) {
      g.circle(bA.cx(m), bA.cy(i), 13).stroke({ width: 1.8, color: c.acento });
      g.circle(bB.cx(j), bB.cy(m), 13).stroke({ width: 1.8, color: c.aviso });
    }
    [bA, bB, bC].forEach((b) => parentesis(g, b, c.tinta2));
    elementos(tx, bA, A, c.tinta, 15);
    elementos(tx, bB, B, c.tinta, 15);
    const hecho = (a, b) => a * 2 + b < k || (a === i && b === j && u > 0.8) || fin;
    elementos(tx, bC, C, c.ok, 15, (a, b) => (hecho(a, b) ? 1 : 0.12));
    tx.poner('·', bA.x + bA.w + 19, bB.y + bB.h / 2, c.tinta, 20);
    tx.poner('=', bB.x + bB.w + 26, bB.y + bB.h / 2, c.tinta, 20);
    tx.poner('A', bA.x + bA.w / 2, bA.y - 12, c.tinta3, 12);
    tx.poner('B', bB.x + bB.w / 2, bB.y - 12, c.tinta3, 12);
    tx.poner('C', bC.x + bC.w / 2, bC.y - 12, c.tinta3, 12);

    // Dimensiones.
    const yd = bB.y + bB.h + 22;
    tx.poner('2 × ', bA.x + bA.w / 2 - 6, yd, c.tinta2, 14, [1, 0.5]);
    tx.poner('3', bA.x + bA.w / 2 - 6, yd, c.aviso, 14, [0, 0.5]);
    tx.poner('3', bB.x + bB.w / 2 - 12, yd, c.aviso, 14, [0, 0.5]);
    tx.poner(' × 2', bB.x + bB.w / 2 - 3, yd, c.tinta2, 14, [0, 0.5]);
    tx.poner('2 × 2', bC.x + bC.w / 2, yd, c.ok, 14);
    g.moveTo(bA.x + bA.w / 2 + 2, yd + 9).quadraticCurveTo((bA.x + bA.w / 2 + bB.x + bB.w / 2) / 2 - 4, yd + 22,
      bB.x + bB.w / 2 - 8, yd + 9).stroke({ width: 1.2, color: c.aviso });

    // La cuenta.
    const yc = yd + 46;
    if (fin) {
      tx.poner('fila de A por columna de B, término a término, y se suma', W / 2, yc, c.tinta2, 14);
    } else {
      const par = (v) => (v < 0 ? `(${n(v)})` : n(v));
      const terms = A[i].map((a, q) => `${n(a)}·${par(B[q][j])}`);
      const vis = Math.min(3, Math.floor((u / 0.75) * 3) + 1);
      const cuenta = terms.slice(0, vis).join(' + ') + (u > 0.8 ? ` = ${n(C[i][j])}` : '');
      tx.poner(`c${sub(i + 1)}${sub(j + 1)} = ${cuenta}`, W / 2, yc, c.tinta, 17, [0.5, 0.5], suave(u / 0.08));
      tx.poner(`fila ${i + 1} de A · columna ${j + 1} de B`, W / 2, yc + 26, c.tinta2, 13);
    }
    tx.fin();
  }, D * 2 + 2.9);
}
