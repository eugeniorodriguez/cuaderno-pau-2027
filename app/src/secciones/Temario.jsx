// Temario: asignatura → tema, con las pestañas explicación · ejercicios · wiki.
import { itinerarios } from "../domain/datos.js";
import Vacio from "../componentes/Vacio.jsx";

export default function Temario() {
  return (
    <>
      <h1>Temario</h1>
      <p className="entradilla">Cada tema, punto por punto, siguiendo las orientaciones oficiales de la PAU.</p>
      {itinerarios.map((it) => (
        <section key={it.id}>
          <h2>{it.nombre}</h2>
          <div className="rejilla">
            {it.asignaturas.map((a) => (
              <div key={a.id} className="tarjeta asignatura">
                <strong>{a.nombre}</strong>
                <span className="suave">{a.orientaciones ? "Orientaciones descargadas" : "Faltan las orientaciones"} · 0 temas</span>
              </div>
            ))}
          </div>
        </section>
      ))}
      <Vacio titulo="Todavía no hay temas" fase={2}>Se generan a partir de las orientaciones oficiales de cada asignatura.</Vacio>
    </>
  );
}
