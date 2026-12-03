// Datos de la app. En modo local (sin .env de Firebase) todo vive en memoria: catálogo de asignaturas
// desde raw/pau/catalogo.json y el progreso y la agenda vacíos. Firebase llega en la fase 3.
import catalogo from "../../../raw/pau/catalogo.json";

export const MODO_LOCAL = !import.meta.env.VITE_FIREBASE_API_KEY;

/** Itinerarios con sus asignaturas, tal y como salen del scraping de la web oficial. */
export const itinerarios = catalogo.itinerarios;
export const asignaturas = itinerarios.flatMap((i) => i.asignaturas.map((a) => ({ ...a, itinerario: i.id })));
export const fuenteOficial = catalogo.fuente;

/** La fecha de la PAU 2027 aún no se ha publicado: no se inventa. */
export const FECHA_PAU = null;

export const agenda = [];   // { fecha, asignatura, titulo } — fase 3
export const progreso = {}; // { [tema]: 0..4 } — fase 3
