// Un color fijo por asignatura (para la agenda y el progreso).
const PALETA = ["#d6453b", "#2f6fd6", "#2a9d6a", "#b7791f", "#8b5cf6", "#0e9aa7", "#db2777", "#4b5563", "#65a30d", "#c2410c", "#0369a1", "#a21caf"];
export function colorDe(id = "") {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return PALETA[h % PALETA.length];
}
