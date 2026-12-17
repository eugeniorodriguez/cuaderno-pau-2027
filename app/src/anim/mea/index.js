// Animaciones de matrices traídas de matesenaccion.com (repositorio webcanalmatematicas, src/anim/).
// Los ficheros de esta carpeta son copias casi literales: así se pueden volver a traer si allí cambian.
// Este adaptador las encaja en el montador de la app:
// - traduce los colores de la app a los nombres que usan allí (tinta, tinta2, aviso, ok…);
// - les da la altura que tienen en matesenaccion (300 px; 250 px en el móvil).
// La velocidad y la pausa las sigue poniendo el montador con app.ticker.speed: su bucle usa ticker.deltaMS.

/** Mezcla dos colores #rrggbb (p = 0 → a, p = 1 → b). */
function mezclar(a, b, p) {
  const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  if (!/^#[0-9a-f]{6}$/i.test(a) || !/^#[0-9a-f]{6}$/i.test(b)) return a;
  const [x, y] = [h(a), h(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * p).toString(16).padStart(2, "0")).join("")}`;
}

function coloresMea(c) {
  return {
    tinta: c.texto,
    tinta2: mezclar(c.texto, c.suave, 0.55),
    tinta3: c.suave,
    linea: c.borde,
    acento: c.acento2, // fila / primer elemento: azul
    aviso: c.ambar, // columna / pareja: ámbar
    ok: c.verde, // resultado
    mal: c.acento,
    azul: c.acento2,
    fondo: c.fondo,
  };
}

export const alto = (ancho) => (ancho < 460 ? 250 : 300);

/** Envuelve un módulo de matesenaccion para que lo entienda el registro de la app. */
export const mea = (cargar) => () => cargar().then((m) => ({
  alto: m.alto ?? alto, // si el módulo trae su propia altura, manda la suya
  default: (app, entorno) => m.default(app, { ...entorno, colores: coloresMea(entorno.colores) }),
}));
