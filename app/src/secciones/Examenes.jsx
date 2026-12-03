// Exámenes PAU: por asignatura y año, con el enunciado y los criterios oficiales (PDF de la web de la Junta).
// La resolución paso a paso de cada examen llega con la ingesta (fase 5).
import { itinerarios, fuenteOficial } from "../domain/datos.js";
import Vacio from "../componentes/Vacio.jsx";

const url = (ruta) => "/" + ruta.replace(/^raw\//, "");          // raw/pau/x/2025/a.pdf → /pau/x/2025/a.pdf
/** «Examen-Suplente-1-Matematicas-II_Ex» → «Suplente 1 · extraordinaria». Los nombres de la Junta no siguen un patrón fijo. */
function bonito(nombre) {
  const m = nombre.match(/(Titular|Suplente|Reserva)[-_ ]?(\d)?(?:[-_ ]?([AB])(?=[-_ ]|$))?/i);
  if (!m) return nombre.replace(/[-_]+/g, " ");
  const partes = [m[1][0].toUpperCase() + m[1].slice(1).toLowerCase() + (m[2] ? ` ${m[2]}` : "")];
  if (m[3]) partes.push(`modelo ${m[3].toUpperCase()}`);
  if (/acceso/i.test(nombre)) partes.push("acceso");
  if (/admisi/i.test(nombre)) partes.push("admisión");
  if (/[-_]Ex$/.test(nombre)) partes.push("extraordinaria");
  return partes.join(" · ");
}

export default function Examenes({ ruta }) {
  const [asig] = ruta;
  const todas = itinerarios.flatMap((i) => i.asignaturas);
  const a = todas.find((x) => x.id === asig);
  if (a) return <Asignatura a={a} />;
  const total = todas.reduce((n, x) => n + x.examenes.reduce((m, e) => m + e.archivos.length, 0), 0);
  return (
    <>
      <h1>Exámenes PAU</h1>
      <p className="entradilla">Exámenes de 2024, 2025 y 2026 con sus criterios de corrección, de la <a href={fuenteOficial} target="_blank" rel="noopener">web oficial de la Junta de Andalucía</a>.</p>
      {total === 0 && <Vacio titulo="Aún no hay exámenes descargados" fase={2}>El script de scraping los irá bajando despacio.</Vacio>}
      {itinerarios.map((it) => (
        <section key={it.id}>
          <h2>{it.nombre}</h2>
          <div className="rejilla">
            {it.asignaturas.map((x) => {
              const n = x.examenes.reduce((m, e) => m + e.archivos.filter((f) => f.nombre.startsWith("Examen")).length, 0);
              return n
                ? <a key={x.id} href={`#/examenes/${x.id}`} className="tarjeta asignatura enlace"><strong>{x.nombre}</strong><span className="suave">{n} exámenes · {x.examenes.map((e) => e.año).join(", ")}</span></a>
                : <div key={x.id} className="tarjeta asignatura apagada"><strong>{x.nombre}</strong><span className="suave">Sin exámenes descargados</span></div>;
            })}
          </div>
        </section>
      ))}
    </>
  );
}

function Asignatura({ a }) {
  return (
    <>
      <a href="#/examenes" className="volver">← Exámenes PAU</a>
      <h1>{a.nombre}</h1>
      {a.orientaciones && <p><a href={url(a.orientaciones)} target="_blank" rel="noopener">Orientaciones oficiales 2026-2027 (PDF)</a></p>}
      {[...a.examenes].sort((x, y) => y.año.localeCompare(x.año)).map((e) => {
        const examenes = e.archivos.filter((f) => f.nombre.startsWith("Examen"));
        return (
          <section key={e.año}>
            <h2>PAU {e.año}</h2>
            <div className="lista-examenes">
              {examenes.map((f) => {
                const criterios = e.archivos.find((c) => c.nombre === f.nombre.replace(/^Examen/, "Criterios"));
                return (
                  <div key={f.nombre} className="fila-examen">
                    <span>{bonito(f.nombre)}</span>
                    <a href={url(f.ruta)} target="_blank" rel="noopener">Examen</a>
                    {criterios ? <a href={url(criterios.ruta)} target="_blank" rel="noopener">Criterios</a> : <span />}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </>
  );
}
