// Portada: cuenta atrás a la PAU, próximos exámenes y lo último añadido.
import { FECHA_PAU, agenda } from "../domain/datos.js";
import { paginas } from "../domain/wiki.js";

const nTemas = Object.values(paginas).filter((p) => p.tipo === "tema").length;
import Vacio from "../componentes/Vacio.jsx";

export default function Portada() {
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
          {agenda.length ? null : <Vacio titulo="Sin exámenes apuntados" fase={3}>Los apuntarás en la Agenda.</Vacio>}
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
