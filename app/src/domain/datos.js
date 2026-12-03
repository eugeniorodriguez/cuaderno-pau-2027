// Datos fijos de la app: el catálogo de asignaturas, desde raw/pau/catalogo.json.
// Tus datos (progreso y agenda) están en domain/usuario.js.
import catalogo from "../../../raw/pau/catalogo.json";

/** Itinerarios con sus asignaturas, tal y como salen del scraping de la web oficial. */
export const itinerarios = catalogo.itinerarios;
export const asignaturas = itinerarios.flatMap((i) => i.asignaturas.map((a) => ({ ...a, itinerario: i.id })));
export const fuenteOficial = catalogo.fuente;

/** La fecha de la PAU 2027 aún no se ha publicado: no se inventa. */
export const FECHA_PAU = null;
