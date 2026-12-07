// Registro de animaciones. En la wiki se incrustan con un bloque de código de lenguaje «anim»:
//
//   ```anim
//   recta-tangente
//   ```
//
// Cada animación es app/src/anim/<nombre>.js y exporta por defecto
//   (app, { colores, fuente, reducido }) => void | (() => void)   (puede devolver una función de limpieza)
// y, opcionalmente, `alto(ancho)`: la altura del lienzo en píxeles para un ancho dado (por defecto, ancho · 0,6).
//
// Se cargan con import() dinámico: ni PixiJS ni las animaciones entran en el JS principal.
// La velocidad y la pausa las controla el montador con app.ticker.speed: usa siempre ticker.deltaMS para el tiempo.
export const REGISTRO = {
  "recta-tangente": () => import("./recta-tangente.js"),
  "ventana-optima": () => import("./ventana-optima.js"),
};
