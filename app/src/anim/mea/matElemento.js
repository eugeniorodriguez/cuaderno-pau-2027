import { Graphics } from 'pixi.js';

import { bucleMat } from './mat.js';
import { caja, elementos, fases, n, parentesis, resaltar, sub, textos } from './mat.js';

// Dónde está aᵢⱼ: primero se baja a la fila i y luego se va a la columna j. La fila se
// resalta en azul, la columna en ámbar y el elemento queda en el cruce.
const A = [[1, 0], [-3, 6], [2, 5]];

export default function matElemento(app, { colores: c, fuente, reducido }) {
  const g = new Graphics();
  app.stage.addChild(g);
  const tx = textos(app, fuente);
  const celdas = A.flatMap((f, i) => f.map((_, j) => [i, j]));

  bucleMat(app, reducido, (t) => {
    const { width: W, height: H } = app.screen;
    const { k } = fases(t, celdas.map(() => 1.8));
    const [i, j] = celdas[k];
    const celda = 52;
    const alto = Math.min(44, (H - 80) / 3);
    const ancho = W >= 480;
    const x = ancho ? W * 0.3 - celda : W / 2 - celda;
    const b = caja(3, 2, x, (H - 3 * alto) / 2 + 8, celda, alto);
    g.clear();
    tx.inicio();

    resaltar(g, b, i, 0, i, 1, c.acento, 0.16);
    resaltar(g, b, 0, j, 2, j, c.aviso, 0.16);
    g.roundRect(b.x + j * celda + 3, b.y + i * alto + 3, celda - 6, alto - 6, 6)
      .stroke({ width: 2, color: c.tinta });
    parentesis(g, b, c.tinta2);
    elementos(tx, b, A, (a, bb) => (a === i && bb === j ? c.tinta : c.tinta2), 18);

    for (let r = 0; r < 3; r++) tx.poner(`fila ${r + 1}`, b.x - 18, b.cy(r), r === i ? c.acento : c.tinta3, 12, [1, 0.5]);
    for (let s = 0; s < 2; s++) tx.poner(`col. ${s + 1}`, b.cx(s), b.y - 14, s === j ? c.aviso : c.tinta3, 12, [0.5, 0.5]);

    const lx = ancho ? b.x + b.w + 50 : W / 2;
    const ly = ancho ? H / 2 - 30 : b.y + b.h + 18;
    const an = ancho ? [0, 0.5] : [0.5, 0.5];
    if (ancho) {
      tx.poner('A es 3×2: 3 filas, 2 columnas', lx, ly - 34, c.tinta2, 13, an);
      tx.poner(`a${sub(i + 1)}${sub(j + 1)} = ${n(A[i][j])}`, lx, ly, c.tinta, 22, an);
      tx.poner(`fila ${i + 1} (primero), columna ${j + 1} (después)`, lx, ly + 30, c.tinta2, 13, an);
    } else {
      tx.poner(`a${sub(i + 1)}${sub(j + 1)} = ${n(A[i][j])}  ·  fila ${i + 1}, col. ${j + 1}`, lx, ly, c.tinta, 15, an);
    }
    tx.fin();
  }, 3 * 1.8 + 0.5);
}
