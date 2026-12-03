// Selector del nivel de un tema: 0 No visto → 4 Consolidado.
import { useCuaderno, NIVELES } from "../domain/contexto.jsx";

export default function Nivel({ tema }) {
  const { progreso, setNivel } = useCuaderno();
  const actual = progreso[tema] ?? 0;
  return (
    <div className="nivel" role="radiogroup" aria-label="Cómo llevas este tema">
      {NIVELES.map((n, i) => (
        <button key={n} role="radio" aria-checked={actual === i} className={actual === i ? "activo" : ""}
          onClick={() => setNivel(tema, i).catch((e) => alert(`No se ha podido guardar: ${e.code ?? e.message}`))}>
          <span className="punto" data-nivel={i} />{n}
        </button>
      ))}
    </div>
  );
}
