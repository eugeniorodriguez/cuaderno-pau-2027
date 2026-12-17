// Copia de las utilidades de matesenaccion.com (src/anim/util.js) que usan sus animaciones de matrices.

export function flecha(g, x1, y1, x2, y2, color, ancho = 2, cabeza = 8) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const l = Math.hypot(dx, dy);
  if (l < 2) return;
  const ux = dx / l;
  const uy = dy / l;
  const c = Math.min(cabeza, l * 0.6);
  const bx = x2 - ux * c;
  const by = y2 - uy * c;
  g.moveTo(x1, y1).lineTo(bx, by).stroke({ width: ancho, color });
  g.poly([x2, y2, bx - uy * c * 0.5, by + ux * c * 0.5, bx + uy * c * 0.5, by - ux * c * 0.5], true)
    .fill(color);
}

export function discontinua(g, x1, y1, x2, y2, color, ancho = 1, paso = 6) {
  const l = Math.hypot(x2 - x1, y2 - y1);
  const n = Math.max(1, Math.floor(l / paso));
  for (let i = 0; i < n; i += 2) {
    const a = i / n;
    const b = Math.min(1, (i + 1) / n);
    g.moveTo(x1 + (x2 - x1) * a, y1 + (y2 - y1) * a).lineTo(x1 + (x2 - x1) * b, y1 + (y2 - y1) * b);
  }
  g.stroke({ width: ancho, color });
}

// Llama a dibujar(t) en cada fotograma, con t en segundos. Con movimiento reducido
// dibuja un único fotograma en `tFijo` y lo repite solo al cambiar el tamaño.
export function bucle(app, reducido, dibujar, tFijo = 0) {
  // Una aplicación destruida (el lector sale de la animación o la reinicia) deja sus Graphics sin
  // contexto: un último tick o un 'resize' que llegue después hace g.clear() sobre null (error de
  // JavaScript en Clarity, ~6 % de las visitas). Tras destruirla, `app.renderer` es null.
  const muerta = () => !app.renderer;
  if (app.instante != null) {
    dibujar(app.instante);
    return;
  }
  if (reducido) {
    dibujar(tFijo);
    const alCambiar = () => { if (muerta()) { app.renderer?.off('resize', alCambiar); return; } dibujar(tFijo); };
    app.renderer.on('resize', alCambiar);
    return;
  }
  let t = 0;
  dibujar(t);
  const tick = (ticker) => {
    if (muerta()) { app.ticker?.remove(tick); return; }
    t += Math.min(ticker.deltaMS, 100) / 1000;
    dibujar(t);
  };
  app.ticker.add(tick);
}
