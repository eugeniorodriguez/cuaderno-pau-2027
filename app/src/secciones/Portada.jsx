// Portada: cuenta atrás a la PAU, próximos exámenes y lo último añadido.
import { FECHA_PAU, asignaturas } from "../domain/datos.js";
import { useCuaderno } from "../domain/contexto.jsx";
import { colorDe } from "../domain/colores.js";
import { fechaBonita } from "./Agenda.jsx";
import { paginas } from "../domain/wiki.js";

const nTemas = Object.values(paginas).filter((p) => p.tipo === "tema").length;

export default function Portada() {
  const { agenda } = useCuaderno();
  const proximos = agenda.filter((e) => e.fecha >= new Date().toISOString().slice(0, 10)).slice(0, 3);
  const dias = FECHA_PAU ? Math.ceil((new Date(FECHA_PAU) - new Date()) / 864e5) : null;
  return (
    <>
      <h1>Prepara la PAU 2027</h1>
      <p className="entradilla">Temario explicado, exámenes resueltos y una wiki de conceptos enlazados, sacados de las fuentes oficiales.</p>
      <div className="rejilla">
        <section className="tarjeta destacada">
          <div className="etiqueta">Cuenta atrás</div>
          {dias !== null
            ? <p className="cifra">{dias} <small>días para la PAU</small></p>
            : <p>La fecha de la PAU 2027 aún no se ha publicado. Pendiente de verificar en la web oficial.</p>}
        </section>
        <section className="tarjeta">
          <div className="etiqueta">Próximos exámenes</div>
          {proximos.length
            ? <ul className="lista-agenda corta">{proximos.map((e) => <li key={e.id} style={{ borderLeftColor: colorDe(e.asignatura) }}>
                <span className="fecha">{fechaBonita(e.fecha)}</span><span>{asignaturas.find((a) => a.id === e.asignatura)?.nombre} · {e.titulo}</span></li>)}</ul>
            : <p className="suave">Nada apuntado. <a href="#/agenda">Abre la agenda →</a></p>}
        </section>
        <section className="tarjeta">
          <div className="etiqueta">Temario</div>
          <p className="cifra">{nTemas} <small>temas · {Object.keys(paginas).length} páginas en la wiki</small></p>
          <a href="#/temario">Abrir el temario →</a>
        </section>
      </div>
    </>
  );
}
