// Cálculo de la nota de acceso y de admisión a la universidad, y de lo que te falta para llegar a una nota objetivo.
//
// De dónde sale cada regla (Real Decreto 534/2024, texto consolidado: https://www.boe.es/buscar/act.php?id=BOE-A-2024-11858):
//  · art. 12.1: la prueba de acceso tiene 4 ejercicios: Lengua Castellana y Literatura II, Historia de España o Historia de
//    la Filosofía (a elegir), Lengua Extranjera II y la materia específica obligatoria de la modalidad.
//  · art. 14.2: la calificación de la prueba es la media aritmética de los ejercicios, con tres decimales (redondeo a la
//    milésima, hacia arriba si equidista) y tiene que ser ≥ 4 para contar.
//  · art. 15.1-2: acceso = 60 % de la nota media de Bachillerato (sin Religión) + 40 % de la prueba, tres decimales; ≥ 5.
//  · art. 22.1 y 22.3: para subir nota puedes examinarte de hasta 3 materias más de 2º (y una segunda lengua extranjera);
//    la nota de admisión suma a la de acceso las calificaciones ponderadas que fije cada universidad, las más favorables.
// Andalucía (BOJA nº 112, 12/06/2026, https://www.juntadeandalucia.es/boja/2026/112/47.html): cuentan las DOS más
// favorables y solo las materias con 5 o más. Las ponderaciones (0,1 o 0,2) dependen de cada grado: tabla del BOJA.
// Pendiente de verificar en esa tabla: que la materia de modalidad de la fase de acceso también pondera en la admisión.
//
// La nota media de Bachillerato es la media aritmética de todas las materias de 1º y 2º, redondeada a la centésima.
// La nota final de una materia de 2º la pone el profesorado: aquí se ESTIMA con la media de los tres trimestres.

/** Redondeo a n decimales, hacia arriba si equidista (como dice el Real Decreto). */
export const redondear = (x, n) => { const f = 10 ** n; return Math.round((x + Number.EPSILON) * f) / f; };

const esNota = (v) => v !== "" && v != null && !Number.isNaN(Number(v));
const num = (v) => Number(v);
export const esReligion = (nombre = "") => /religi/i.test(nombre);

/** Estructura vacía de tus notas. */
export const NOTAS_VACIAS = {
  primero: [],                       // [{ id, nombre, nota }]
  segundo: [],                       // [{ id, nombre, t1, t2, t3, final }]
  pau: {
    historia: "historia-de-espana",  // o historia-de-la-filosofia
    idioma: "lengua-extranjera-ingles-ii",
    modalidad: "matematicas-ii",
    acceso: {},                      // { lengua, historia, idioma, modalidad }: nota de cada ejercicio (si ya la tienes)
    pondModalidad: 0.2,              // ponderación de la materia de modalidad en tu grado (0 si no pondera)
    admision: [],                    // [{ id, materia, nota, pond }] (hasta 4: 3 materias + 2.ª lengua extranjera)
  },
  objetivo: "",                      // nota de admisión que quieres (p. ej. la nota de corte del grado)
};

export const EJERCICIOS = [
  { clave: "lengua", nombre: "Lengua Castellana y Literatura II" },
  { clave: "historia", nombre: "Historia de España o de la Filosofía" },
  { clave: "idioma", nombre: "Lengua Extranjera II" },
  { clave: "modalidad", nombre: "Materia de modalidad" },
];

/** Nota final (o estimada) de una materia de 2º. Los trimestres sin nota valen «b» (lo que prevés sacar). */
export function finalSegundo(m, b) {
  if (esNota(m.final)) return num(m.final);
  const t = [m.t1, m.t2, m.t3].map((v) => (esNota(v) ? num(v) : b));
  return t.includes(null) ? null : (t[0] + t[1] + t[2]) / 3;
}

/**
 * Calcula todas las notas. «b» es lo que prevés sacar en lo que te queda de Bachillerato (trimestres sin nota) y «p» lo
 * que prevés sacar en los exámenes de la PAU que aún no has hecho. Con null, lo pendiente no se rellena.
 */
export function calcular(notas, { b = null, p = null } = {}) {
  const { primero = [], segundo = [], pau = NOTAS_VACIAS.pau } = notas;
  // Nota media de Bachillerato (sin Religión).
  const finales = [
    ...primero.filter((m) => !esReligion(m.nombre)).map((m) => (esNota(m.nota) ? num(m.nota) : b)),
    ...segundo.filter((m) => !esReligion(m.nombre)).map((m) => finalSegundo(m, b)),
  ];
  const nmb = finales.length && !finales.includes(null) ? redondear(finales.reduce((s, x) => s + x, 0) / finales.length, 2) : null;

  // Prueba de acceso: media de los 4 ejercicios.
  const ejercicios = EJERCICIOS.map(({ clave }) => (esNota(pau.acceso?.[clave]) ? num(pau.acceso[clave]) : p));
  const prueba = ejercicios.includes(null) ? null : redondear(ejercicios.reduce((s, x) => s + x, 0) / 4, 3);

  const acceso = nmb != null && prueba != null ? redondear(0.6 * nmb + 0.4 * prueba, 3) : null;
  const apto = acceso != null && prueba >= 4 && acceso >= 5;

  // Admisión: las dos materias ponderadas más favorables, solo si tienen 5 o más.
  const candidatas = [
    { materia: pau.modalidad, nota: ejercicios[3], pond: num(pau.pondModalidad) || 0 },
    ...(pau.admision ?? []).map((m) => ({ materia: m.materia, nota: esNota(m.nota) ? num(m.nota) : p, pond: num(m.pond) || 0 })),
  ];
  const cuentan = candidatas
    .filter((c) => c.nota != null && c.nota >= 5 && c.pond > 0)
    .map((c) => ({ ...c, puntos: c.pond * c.nota }))
    .sort((x, y) => y.puntos - x.puntos)
    .slice(0, 2);
  const extra = cuentan.reduce((s, c) => s + c.puntos, 0);
  const admision = acceso != null && apto ? redondear(acceso + extra, 3) : null;

  return { nmb, prueba, acceso, apto, admision, cuentan, extra: redondear(extra, 3) };
}

/** ¿Qué te queda por sacar? Cuenta los huecos de Bachillerato y de la PAU. */
export function pendientes(notas) {
  const { primero = [], segundo = [], pau = NOTAS_VACIAS.pau } = notas;
  const bach = primero.filter((m) => !esNota(m.nota)).length
    + segundo.reduce((s, m) => s + (esNota(m.final) ? 0 : [m.t1, m.t2, m.t3].filter((v) => !esNota(v)).length), 0);
  const pauN = EJERCICIOS.filter(({ clave }) => !esNota(pau.acceso?.[clave])).length
    + (pau.admision ?? []).filter((m) => !esNota(m.nota)).length;
  return { bach, pau: pauN };
}

/**
 * La nota mínima (de 0 a 10, al céntimo) que necesitas en lo pendiente para llegar al objetivo.
 * «fijo» deja una parte fija: { b } → calcula lo que necesitas en la PAU; { p } → en Bachillerato; {} → lo mismo en todo.
 * Devuelve { x } si se puede, { imposible: true, maximo } si ni con 10 llegas, o { yaLlegas: true } si ya lo tienes.
 */
export function necesitas(notas, objetivo, fijo = {}) {
  const nota = (x) => {
    const r = calcular(notas, { b: fijo.b ?? x, p: fijo.p ?? x });
    return r.admision ?? -1;
  };
  if (nota(0) >= objetivo) return { yaLlegas: true };
  if (nota(10) < objetivo) return { imposible: true, maximo: Math.max(0, nota(10)) };
  // La nota sube (o se queda igual) al subir x: búsqueda binaria hasta la centésima.
  let bajo = 0, alto = 1000;
  while (alto - bajo > 1) {
    const medio = (bajo + alto) >> 1;
    if (nota(medio / 100) >= objetivo) alto = medio; else bajo = medio;
  }
  return { x: alto / 100 };
}
