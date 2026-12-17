import { Graphics } from 'pixi.js';

import { bucleMat } from './mat.js';
import { caja, fases, n, parentesis, resaltar, suave, textos } from './mat.js';

// Tipos de matrices cuadradas en una misma rejilla 4×4. Los ceros se atenúan para que se
// vea la forma. En las simétricas y antisimétricas se señala una pareja aᵢⱼ ↔ aⱼᵢ.
const TIPOS = [
  { nombre: 'Triangular superior', cond: 'ceros por debajo de la diagonal',
    M: [[2, 5, -1, 3], [0, 4, 7, 1], [0, 0, -3, 6], [0, 0, 0, 8]] },
  { nombre: 'Triangular inferior', cond: 'ceros por encima de la diagonal',
    M: [[2, 0, 0, 0], [5, 4, 0, 0], [-1, 7, -3, 0], [3, 1, 6, 8]] },
  { nombre: 'Diagonal', cond: 'ceros fuera de la diagonal',
    M: [[2, 0, 0, 0], [0, 4, 0, 0], [0, 0, -3, 0], [0, 0, 0, 8]] },
  { nombre: 'Escalar', cond: 'diagonal con todos iguales',
    M: [[5, 0, 0, 0], [0, 5, 0, 0], [0, 0, 5, 0], [0, 0, 0, 5]] },
  { nombre: 'Identidad I₄', cond: 'unos en la diagonal: A·I = A',
    M: [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]] },
  { nombre: 'Nula O₄', cond: 'todo ceros: A + O = A',
    M: [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]] },
  { nombre: 'Simétrica', cond: 'aᵢⱼ = aⱼᵢ: A = Aᵗ', par: true,
    M: [[1, 2, -3, 4], [2, 5, 0, 7], [-3, 0, 6, -1], [4, 7, -1, 2]] },
  { nombre: 'Antisimétrica', cond: 'aᵢⱼ = −aⱼᵢ y diagonal de ceros', par: true,
    M: [[0, 2, -3, 4], [-2, 0, 5, -7], [3, -5, 0, 1], [-4, 7, -1, 0]] },
];
const PARES = [[0, 1], [0, 3], [1, 3], [2, 3], [0, 2], [1, 2]];
const D = 3.4;

export default function matTipos(app, { colores: c, fuente, reducido }) {
  const g = new Graphics();
  app.stage.addChild(g);
  const tx = textos(app, fuente);

  bucleMat(app, reducido, (t) => {
    const { width: W, height: H } = app.screen;
    const { k, u, s } = fases(t, TIPOS.map(() => D));
    const tipo = TIPOS[k];
    const ancho = W >= 480;
    const alto = Math.min(40, (H - 60) / 4);
    const celda = Math.min(48, alto * 1.2);
    const x = ancho ? W * 0.28 - 2 * celda : W / 2 - 2 * celda;
    const y = ancho ? (H - 4 * alto) / 2 : 14;
    const b = caja(4, 4, x, y, celda, alto);
    const entra = suave(u / 0.12);
    g.clear();
    tx.inicio();

    for (let i = 0; i < 4; i++) resaltar(g, b, i, i, i, i, c.acento, 0.14);
    if (tipo.par) {
      const [p, q] = PARES[Math.floor((s / D) * PARES.length * 0.999)];
      resaltar(g, b, p, q, p, q, c.aviso, 0.35);
      resaltar(g, b, q, p, q, p, c.aviso, 0.35);
    }
    parentesis(g, b, c.tinta2);
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        const v = tipo.M[i][j];
        tx.poner(n(v), b.cx(j), b.cy(i), v === 0 ? c.tinta3 : c.tinta, 16, [0.5, 0.5], (v === 0 ? 0.45 : 1) * entra);
      }
    }
    const lx = ancho ? b.x + b.w + 44 : W / 2;
    const ly = ancho ? H / 2 - 12 : b.y + b.h + 20;
    const an = ancho ? [0, 0.5] : [0.5, 0.5];
    tx.poner(tipo.nombre, lx, ly, c.tinta, ancho ? 20 : 16, an, entra);
    tx.poner(tipo.cond, lx, ly + (ancho ? 28 : 22), c.tinta2, 13, an, entra);
    tx.fin();
  }, 6 * D + 1); // con movimiento reducido se queda en la simétrica
}
