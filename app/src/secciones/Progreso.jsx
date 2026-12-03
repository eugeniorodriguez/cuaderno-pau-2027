// Mi progreso: cada tema de 0 a 4 (no visto → consolidado), marcado por mí.
import Vacio from "../componentes/Vacio.jsx";

export const NIVELES = ["No visto", "Leído", "Entendido", "Practicado", "Consolidado"];

export default function Progreso() {
  return (
    <>
      <h1>Mi progreso</h1>
      <p className="entradilla">Marca cada tema: {NIVELES.join(" → ")}.</p>
      <Vacio titulo="Sin temas que marcar" fase={3}>Aparecerán cuando haya temario y hayas entrado con Google.</Vacio>
    </>
  );
}
