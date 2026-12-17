import { Graphics } from 'pixi.js';
import { flecha } from './util.js';
import { bucleMat } from './mat.js';
import { caja, elementos, fases, parentesis, plano, rejilla, suave, textos } from './mat.js';

// Potencias: primero se calculan unas cuantas y se busca el patrón; después, una matriz
// cuyas potencias vuelven al principio (un giro de 90°: R⁴ = I).
const SUP = ['', '', '²', '³', '⁴'];
const POT = [1, 2, 3, 4].map((k) => [[1, 3 ** k - 1], [0, 3 ** k]]);
// Cambios para Preparación PAU: la A de partida, la fórmula de Aⁿ y la R se dibujan como matrices
// (antes la A solo era la etiqueta de la primera columna y las fórmulas iban en una línea).
const AN = [['1', '3ⁿ − 1'], ['0', '3ⁿ']];
const R = [[0, -1], [1, 0]];

/** Altura del lienzo: arriba la A, en medio sus potencias y abajo la fórmula de Aⁿ. */
export const alto = () => 340;

export default function matPotencias(app, { colores: c, fuente, reducido }) {
  const g = new Graphics();
  const g2 = new Graphics(); // lo que aparece poco a poco (la matriz de Aⁿ)
  app.stage.addChild(g, g2);
  const tx = textos(app, fuente);

  bucleMat(app, reducido, (t) => {
    const { width: W, height: H } = app.screen;
    const { k, u, s } = fases(t, [7, 8]);
    g.clear();
    g2.clear();
    tx.inicio();

    if (k === 0) {
      // Tabla de A, A², A³, A⁴ y la conjetura.
      const vis = Math.min(4, Math.floor(s / 1.1) + 1);
      // La matriz de partida, arriba y bien a la vista.
      const cA = Math.min(36, W / 10);
      const hA = 26;
      const bA = caja(2, 2, W / 2 - cA + 20, 14, cA, hA);
      tx.poner('A =', bA.x - 16, bA.y + hA, c.tinta, 18, [1, 0.5]);
      parentesis(g, bA, c.tinta2);
      elementos(tx, bA, POT[0], c.tinta, 16);
      tx.poner('se calculan sus potencias y se busca el patrón', W / 2, bA.y + 2 * hA + 20, c.tinta2, 13);

      const celda = Math.min(40, (W - 60) / 11);
      const alto = 28;
      const hueco = celda * 2 + 30;
      const x0 = (W - 4 * hueco + 30) / 2;
      const y = bA.y + 2 * hA + 62;
      for (let q = 0; q < vis; q++) {
        const b = caja(2, 2, x0 + q * hueco, y, celda, alto);
        resaltar2(g, b, c);
        parentesis(g, b, c.tinta2);
        elementos(tx, b, POT[q], (i, j) => (i === 1 && j === 1 ? c.acento : i === 0 && j === 1 ? c.aviso : c.tinta), 15);
        tx.poner(`A${SUP[q + 1]}`, b.x + b.w / 2, y - 16, c.tinta2, 14);
        tx.poner(`3${SUP[q + 1] || '¹'} = ${3 ** (q + 1)}`, b.x + b.w / 2, y + 2 * alto + 18, c.acento, 12);
      }
      // El patrón: Aⁿ como matriz.
      const a = suave((s - 5) / 0.6);
      const yP = y + 2 * alto + 48;
      tx.poner('abajo, 3ⁿ; arriba, uno menos', W / 2, yP, c.tinta2, 14, [0.5, 0.5], a);
      const cN = W < 460 ? 48 : 56;
      const bN = caja(2, 2, W / 2 - cN + 24, yP + 18, cN, 26);
      g2.alpha = a;
      parentesis(g2, bN, c.ok);
      tx.poner('Aⁿ =', bN.x - 16, bN.y + 26, c.ok, 18, [1, 0.5], a);
      elementos(tx, bN, AN, c.ok, 17, () => a);
      tx.poner('y se justifica por inducción', W / 2, bN.y + 52 + 20, c.tinta3, 12, [0.5, 0.5], a);
    } else {
      // Ciclo: R gira 90°. R, R², R³ y R⁴ = I: a partir de ahí se repite.
      const e = Math.min(H / 5, W / 7);
      const P = plano(W * 0.3, H / 2 + 6, e);
      rejilla(g, P, P.x(-2.2), 10, P.x(2.2), H - 10, c);
      const paso = Math.min(4, s / 1.8);
      const q = Math.floor(paso);
      const ang = (Math.PI / 2) * (q + suave((paso - q) / 0.5));
      for (let r = 0; r < 4; r++) {
        const a = (Math.PI / 2) * r;
        g.circle(P.x(1.6 * Math.cos(a)), P.y(1.6 * Math.sin(a)), 3).fill({ color: c.tinta3 });
      }
      flecha(g, P.x(0), P.y(0), P.x(1.6 * Math.cos(ang)), P.y(1.6 * Math.sin(ang)), c.aviso, 3, 11);
      const lx = W * 0.56;
      const bR = caja(2, 2, lx + 36, 14, 30, 24);
      tx.poner('R =', lx, bR.y + 24, c.tinta, 16, [0, 0.5]);
      parentesis(g, bR, c.tinta2);
      elementos(tx, bR, R, c.tinta, 15);
      if (W >= 460) tx.poner('gira 90°', bR.x + bR.w + 18, bR.y + 24, c.tinta2, 14, [0, 0.5]);
      const nombres = ['I (sin girar)', 'R', 'R²', 'R³', 'R⁴ = I'];
      nombres.forEach((nm, r) => tx.poner(`${nm}${r ? `  →  ${90 * r}°` : ''}`, lx, bR.y + 48 + 28 + r * 24,
        r === q ? c.aviso : c.tinta3, 14, [0, 0.5], r <= q ? 1 : 0.3));
      tx.poner('ciclo de 4: R⁵ = R, R⁶ = R²…', lx, H - 44, c.ok, 14, [0, 0.5], suave((paso - 3.8) * 3));
      tx.poner('Rⁿ depende del resto de n entre 4', lx, H - 20, c.tinta2, 13, [0, 0.5], suave((paso - 3.8) * 3));
    }
    tx.fin();
  }, 6.5);
}

function resaltar2(g, b, c) {
  g.roundRect(b.x + b.celda + 1, b.y + b.alto + 1, b.celda - 2, b.alto - 2, 5).fill({ color: c.acento, alpha: 0.16 });
  g.roundRect(b.x + b.celda + 1, b.y + 1, b.celda - 2, b.alto - 2, 5).fill({ color: c.aviso, alpha: 0.16 });
}
