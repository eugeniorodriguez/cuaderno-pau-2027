import { Graphics } from 'pixi.js';

import { bucleMat } from './mat.js';
import { FIGURA_F, fases, mul2, n, plano, poligono, rejilla, suave, textos } from './mat.js';

// AB ≠ BA visto como transformaciones del plano. A gira 90° y B estira al doble en
// horizontal. AB·v significa "primero B, luego A"; BA·v, "primero A, luego B". La misma F
// termina en dos sitios distintos.
const rot = (a) => [[Math.cos(a), -Math.sin(a)], [Math.sin(a), Math.cos(a)]];
const est = (k) => [[k, 0], [0, 1]];
const PASOS = {
  A: (u) => rot((Math.PI / 2) * u),
  B: (u) => est(1 + u),
};
const DUR = [1, 1.6, 0.6, 1.6, 2.6];

export default function matNoConmuta(app, { colores: c, fuente, reducido }) {
  const g = new Graphics();
  app.stage.addChild(g);
  const tx = textos(app, fuente);

  bucleMat(app, reducido, (t) => {
    const { width: W, height: H } = app.screen;
    const { k, u } = fases(t, DUR);
    const p1 = k < 1 ? 0 : k === 1 ? suave(u) : 1;
    const p2 = k < 3 ? 0 : k === 3 ? suave(u) : 1;
    const e = Math.min((W / 2 - 20) / 6, (H - 70) / 3.4);
    g.clear();
    tx.inicio();

    // Panel izquierdo: AB (primero B). Panel derecho: BA (primero A).
    [['B', 'A', 'AB'], ['A', 'B', 'BA']].forEach(([pri, seg, nombre], lado) => {
      const cx = W * (lado === 0 ? 0.25 : 0.75);
      const P = plano(cx + e * 0.9, H / 2 + e * 1.1, e);
      rejilla(g, P, cx - W / 4 + 10, 30, cx + W / 4 - 10, H - 8, c);
      poligono(g, P, FIGURA_F, [[1, 0], [0, 1]], c.tinta3, 0.06, 1);
      const m = mul2(PASOS[seg](p2), PASOS[pri](p1));
      poligono(g, P, FIGURA_F, m, lado === 0 ? c.acento : c.aviso, 0.28);
      const fase = k < 1 ? 'la F de partida' : k < 3 ? `primero ${pri}` : `luego ${seg}`;
      tx.poner(`${nombre}: primero ${pri}, luego ${seg}`, cx, 12, lado === 0 ? c.acento : c.aviso, 14, [0.5, 0]);
      tx.poner(fase, cx, H - 12, c.tinta2, 12, [0.5, 1]);
      if (k === 4) {
        const M = mul2(PASOS[seg](1), PASOS[pri](1));
        tx.poner(`${nombre} = (${n(M[0][0])} ${n(M[0][1])}; ${n(M[1][0])} ${n(M[1][1])})`,
          cx, 34, c.tinta, 13, [0.5, 0]);
      }
    });
    g.moveTo(W / 2, 8).lineTo(W / 2, H - 8).stroke({ width: 1, color: c.linea });
    tx.fin();
  }, 6.9);
}
