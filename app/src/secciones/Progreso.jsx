// Mi progreso: cada tema de 0 a 4 (no visto → consolidado), marcado por mí, y un resumen por asignatura.
import { itinerarios } from "../domain/datos.js";
import { temasDe, rutaDe } from "../domain/wiki.js";
import { useCuaderno, NIVELES } from "../domain/contexto.jsx";
import { colorDe } from "../domain/colores.js";

export default function Progreso() {
  const { progreso, enNube } = useCuaderno();
  const asignaturas = itinerarios.flatMap((i) => i.asignaturas).map((a) => {
    const temas = temasDe(a.id);
    const suma = temas.reduce((n, t) => n + (progreso[t.nombre] ?? 0), 0);
    return { ...a, temas, pct: temas.length ? Math.round((suma / (temas.length * 4)) * 100) : 0, tocada: temas.some((t) => progreso[t.nombre]) };
  }).filter((a) => a.temas.length);
  const orden = [...asignaturas.filter((a) => a.tocada), ...asignaturas.filter((a) => !a.tocada)];
  return (
    <>
      <h1>Mi progreso</h1>
      <p className="entradilla">Marca cada tema desde su página: {NIVELES.join(" → ")}. {enNube ? "Se guarda en tu cuenta." : "Se guarda en este navegador."}</p>
      <div className="rejilla">
        {orden.map((a) => (
          <details key={a.id} className="tarjeta progreso-asig" open={a.tocada}>
            <summary>
              <strong>{a.nombre}</strong>
              <span className="barra"><span style={{ width: `${a.pct}%`, background: colorDe(a.id) }} /></span>
              <span className="suave">{a.pct}%</span>
            </summary>
            <ol className="lista-temas">
              {a.temas.map((t) => (
                <li key={t.nombre}><a href={rutaDe(t)}>{t.titulo}</a><span className="punto" data-nivel={progreso[t.nombre] ?? 0} title={NIVELES[progreso[t.nombre] ?? 0]} /></li>
              ))}
            </ol>
          </details>
        ))}
      </div>
    </>
  );
}
