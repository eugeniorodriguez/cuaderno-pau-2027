// Registro de los módulos que construimos EN DIRECTO durante la charla.
//
// Para añadir un módulo:
//   1. Crea js/modulos/<id>.js con un `export default { id, titulo, alumno, proyector?, admin? }`
//   2. Impórtalo aquí y añádelo a la lista MODULOS.
//
// - alumno(el, ctx):    pinta el módulo en el móvil de los alumnos (dentro de `el`).
// - proyector(el, ctx): pinta el módulo en grande en la diapositiva { tipo: "modulo", modulo: id }.
// - admin(el, ctx):     pinta su sección de moderación en /admin.
// ctx = { uid, codigo, esAdmin }

export const MODULOS = [];
