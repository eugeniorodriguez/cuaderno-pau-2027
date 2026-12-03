// Agenda: mis exámenes del instituto y las fechas de la PAU, con un color por asignatura.
import Vacio from "../componentes/Vacio.jsx";

export default function Agenda() {
  return (
    <>
      <h1>Agenda</h1>
      <p className="entradilla">Tus exámenes y las fechas de la PAU en un calendario.</p>
      <Vacio titulo="Agenda vacía" fase={3}>Se guarda en tu cuenta cuando entres con Google.</Vacio>
    </>
  );
}
