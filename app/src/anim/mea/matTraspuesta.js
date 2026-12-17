import { Graphics } from 'pixi.js';
import { discontinua } from './util.js';
import { bucleMat } from './mat.js';
import { fases, mezcla, suave, textos } from './mat.js';

// La traspuesta: cada elemento aᵢⱼ viaja a la posición (j, i), como un reflejo sobre la
// diagonal. La fila 1 (azul) acaba siendo la columna 1; la fila 2 (ámbar), la columna 2.
const A = [[1, 2, 3], [4, 5, 6]];

export default function matTraspuesta(app, { colores: c, fuente, reducido }) {
  const g = new Graphics();
  app.stage.addChild(g);
  const tx = textos(app, fuente);

  bucleMat(app, reducido, (t) => {
    const { width: W, height: H } = app.screen;
    const { k, u } = fases(t, [1.4, 1.8, 1.8, 1.8]);
    const v = k === 0 ? 0 : k === 1 ? suave(u) : k === 2 ? 1 : 1 - suave(u);
    const paso = Math.min(46, (H - 70) / 3);
    const ancho = W >= 480;
    const x0 = ancho ? W * 0.32 - 1.5 * paso : W / 2 - 1.5 * paso;
    const y0 = 30;
    g.clear();
    tx.inicio();

    discontinua(g, x0 - 10, y0 - 10, x0 + 3.2 * paso, y0 + 3.2 * paso, c.tinta3, 1);
    const filas = mezcla(2, 3, v);
    const cols = mezcla(3, 2, v);
    const bw = cols * paso;
    const bh = filas * paso;
    g.moveTo(x0 - 4, y0 - 4).quadraticCurveTo(x0 - 14, y0 + bh / 2, x0 - 4, y0 + bh + 4)
      .moveTo(x0 + bw + 4, y0 - 4).quadraticCurveTo(x0 + bw + 14, y0 + bh / 2, x0 + bw + 4, y0 + bh + 4)
      .stroke({ width: 1.6, color: c.tinta2 });
    A.forEach((f, i) => f.forEach((val, j) => {
      const x = x0 + (mezcla(j, i, v) + 0.5) * paso;
      const y = y0 + (mezcla(i, j, v) + 0.5) * paso;
      const col = i === 0 ? c.acento : c.aviso;
      g.circle(x, y, paso * 0.36).fill({ color: col, alpha: 0.15 });
      tx.poner(val, x, y, col, 18);
    }));

    const lx = ancho ? W * 0.58 : W / 2;
    const an = ancho ? [0, 0.5] : [0.5, 0.5];
    const ly = ancho ? H / 2 - 30 : H - 44;
    tx.poner(v < 0.5 ? 'A es 2×3' : 'Aᵗ es 3×2', lx, ly, c.tinta, 20, an);
    tx.poner('filas ↔ columnas: aᵢⱼ pasa a (j, i)', lx, ly + 28, c.tinta2, 13, an);
    if (ancho) tx.poner('(AB)ᵗ = Bᵗ·Aᵗ, con el orden al revés', lx, ly + 60, c.ok, 14, an);
    tx.fin();
  }, 3.8);
}
