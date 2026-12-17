import { Graphics } from 'pixi.js';

import { bucleMat } from './mat.js';
import { caja, elementos, fases, n, parentesis, resaltar, sub, suave, textos } from './mat.js';

// AB ≠ BA con números (hecha para Preparación PAU, con las piezas de matesenaccion; sustituye a la de la F girada).
// Arriba se calcula A·B y abajo B·A, casilla a casilla y fila por columna, como en mat-producto.
// Al final se marcan las casillas que no coinciden: el orden de los factores sí importa.
const A = [[1, 2], [0, 1]];
const B = [[1, 0], [3, 1]];
const mul = (X, Y) => X.map((f) => Y[0].map((_, j) => f.reduce((s, x, k) => s + x * Y[k][j], 0)));
const FILAS = [
  { X: A, Y: B, nx: 'A', ny: 'B', R: mul(A, B) }, // AB = (7 2; 3 1)
  { X: B, Y: A, nx: 'B', ny: 'A', R: mul(B, A) }, // BA = (1 2; 3 7)
];
const CELDAS = [[0, 0], [0, 1], [1, 0], [1, 1]];
const D = 2; // segundos por casilla
const FIN = 5;

/** Altura del lienzo: dos filas de matrices y tres líneas de texto. */
export const alto = (ancho) => (ancho < 460 ? 320 : 310);

export default function matNoConmutaNumeros(app, { colores: c, fuente, reducido }) {
  const g = new Graphics();
  app.stage.addChild(g);
  const tx = textos(app, fuente);

  bucleMat(app, reducido, (t) => {
    const { width: W, height: H } = app.screen;
    const { k, u } = fases(t, [4 * D, 4 * D, FIN]);
    const fin = k === 2;
    const movil = W < 460;
    const hueco = movil ? 34 : 44; // sitio para «·» e «=» entre los paréntesis
    const celda = Math.min(40, (W - 2 * hueco - 40) / 6);
    const alto = movil ? 26 : 28;
    const total = 3 * 2 * celda + 2 * hueco + 4;
    const x0 = (W - total) / 2;
    g.clear();
    tx.inicio();

    // Casilla en curso de la fila activa y término (0 o 1) que se está sumando.
    const q = fin ? -1 : Math.min(3, Math.floor(u * 4));
    const v = fin ? 1 : u * 4 - q; // progreso dentro de la casilla
    const m = fin ? -1 : Math.min(1, Math.floor((v / 0.7) * 2));

    FILAS.forEach((F, r) => {
      const y = 24 + r * (2 * alto + 40);
      const bX = caja(2, 2, x0, y, celda, alto);
      const bY = caja(2, 2, bX.x + bX.w + hueco, y, celda, alto);
      const bR = caja(2, 2, bY.x + bY.w + hueco, y, celda, alto);
      const activa = !fin && r === k;
      const [i, j] = activa ? CELDAS[q] : [-1, -1];

      if (activa) {
        resaltar(g, bX, i, 0, i, 1, c.acento, 0.18);
        resaltar(g, bY, 0, j, 1, j, c.aviso, 0.18);
        resaltar(g, bR, i, j, i, j, c.ok, 0.25);
        if (m >= 0) {
          g.circle(bX.cx(m), bX.cy(i), 12).stroke({ width: 1.8, color: c.acento });
          g.circle(bY.cx(j), bY.cy(m), 12).stroke({ width: 1.8, color: c.aviso });
        }
      }
      // Al final se marcan las casillas en las que AB y BA no coinciden.
      if (fin) {
        CELDAS.forEach(([a, b]) => {
          if (FILAS[0].R[a][b] !== FILAS[1].R[a][b]) resaltar(g, bR, a, b, a, b, c.mal, 0.25 * suave(u * 4));
        });
      }
      [bX, bY, bR].forEach((b) => parentesis(g, b, c.tinta2));
      const apagada = !fin && r !== k ? 0.45 : 1;
      elementos(tx, bX, F.X, c.tinta, 15, () => apagada);
      elementos(tx, bY, F.Y, c.tinta, 15, () => apagada);
      const hecho = (a, b) => fin || r < k || (r === k && (a * 2 + b < q || (a === i && b === j && v > 0.75)));
      elementos(tx, bR, F.R, (a, b) => (fin && F.R[a][b] !== FILAS[1 - r].R[a][b] ? c.mal : c.ok), 15,
        (a, b) => (hecho(a, b) ? 1 : 0.12));
      tx.poner('·', bX.x + bX.w + hueco / 2, y + alto, c.tinta, 20, [0.5, 0.5], apagada);
      tx.poner('=', bY.x + bY.w + hueco / 2, y + alto, c.tinta, 20, [0.5, 0.5], apagada);
      tx.poner(F.nx, bX.x + bX.w / 2, y - 12, c.tinta3, 13);
      tx.poner(F.ny, bY.x + bY.w / 2, y - 12, c.tinta3, 13);
      tx.poner(F.nx + F.ny, bR.x + bR.w / 2, y - 12, r === k || fin ? c.tinta : c.tinta3, 13);
    });

    // Debajo, la cuenta de la casilla en curso o la conclusión.
    const yc = 24 + 2 * (2 * alto + 40) - 6;
    if (fin) {
      const a = suave(u * 3);
      tx.poner('AB ≠ BA: el orden de los factores sí importa', W / 2, yc + 4, c.mal, movil ? 15 : 17, [0.5, 0.5], a);
      tx.poner('Por eso (A + B)² = A² + AB + BA + B²', W / 2, yc + 34, c.tinta2, movil ? 13 : 14, [0.5, 0.5], a);
      tx.poner('y no A² + 2AB + B²', W / 2, yc + 56, c.tinta2, movil ? 13 : 14, [0.5, 0.5], a);
    } else {
      const F = FILAS[k];
      const [i, j] = CELDAS[q];
      const terms = F.X[i].map((x, s) => `${n(x)}·${n(F.Y[s][j])}`);
      const cuenta = terms.slice(0, m + 1).join(' + ') + (v > 0.75 ? ` = ${n(F.R[i][j])}` : '');
      tx.poner(`(${F.nx}${F.ny})${sub(i + 1)}${sub(j + 1)} = ${cuenta}`, W / 2, yc + 4, c.tinta, movil ? 16 : 18,
        [0.5, 0.5], suave(v / 0.1));
      tx.poner(`fila ${i + 1} de ${F.nx} · columna ${j + 1} de ${F.ny}`, W / 2, yc + 32, c.tinta2, 13);
    }
    tx.fin();
  }, 8 * D + 2.5); // con movimiento reducido se queda en la conclusión
}
