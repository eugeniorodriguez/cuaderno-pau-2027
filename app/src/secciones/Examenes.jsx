// Exámenes PAU: por asignatura y año, con el PDF oficial y la resolución paso a paso.
import { asignaturas, fuenteOficial } from "../domain/datos.js";
import Vacio from "../componentes/Vacio.jsx";

export default function Examenes() {
  const total = asignaturas.reduce((n, a) => n + a.examenes.reduce((m, e) => m + e.archivos.length, 0), 0);
  return (
    <>
      <h1>Exámenes PAU</h1>
      <p className="entradilla">Exámenes de 2024, 2025 y 2026, de la <a href={fuenteOficial} target="_blank" rel="noopener">web oficial de la Junta de Andalucía</a>.</p>
      {total === 0 && <Vacio titulo="Aún no hay exámenes descargados" fase={2}>La web oficial no responde: el script de scraping los irá bajando despacio.</Vacio>}
    </>
  );
}
