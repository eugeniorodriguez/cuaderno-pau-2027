// Estructura de la app: cabecera, navegación (abajo en el móvil, arriba en escritorio) y la sección activa.
import { useEffect, useState } from "react";
import { useRuta } from "./domain/ruta.js";
import { CON_FIREBASE, entrar, salir } from "./domain/firebase.js";
import { useCuaderno } from "./domain/contexto.jsx";
import AvisoVersion from "./componentes/AvisoVersion.jsx";
import Bot from "./componentes/Bot.jsx";
import Portada from "./secciones/Portada.jsx";
import Temario from "./secciones/Temario.jsx";
import Examenes from "./secciones/Examenes.jsx";
import Wiki from "./secciones/Wiki.jsx";
import Agenda from "./secciones/Agenda.jsx";
import Progreso from "./secciones/Progreso.jsx";
import Notas from "./secciones/Notas.jsx";

const SECCIONES = [
  { id: "", nombre: "Inicio", icono: "⌂", Componente: Portada },
  { id: "temario", nombre: "Temario", icono: "☰", Componente: Temario },
  { id: "examenes", nombre: "Exámenes", icono: "✎", Componente: Examenes },
  { id: "wiki", nombre: "Wiki", icono: "⌘", Componente: Wiki },
  { id: "agenda", nombre: "Agenda", icono: "▦", Componente: Agenda },
  { id: "progreso", nombre: "Progreso", icono: "◔", Componente: Progreso },
  { id: "notas", nombre: "Notas", icono: "∑", Componente: Notas },
];

function useTema() {
  const [tema, setTema] = useState(() => localStorage.getItem("tema") ?? "auto");
  useEffect(() => {
    document.documentElement.dataset.tema = tema;
    localStorage.setItem("tema", tema);
  }, [tema]);
  const siguiente = { auto: "claro", claro: "oscuro", oscuro: "auto" };
  return [tema, () => setTema(siguiente[tema])];
}

export default function App() {
  const [seccion = "", ...resto] = useRuta();
  const [tema, cambiarTema] = useTema();
  const { usuario } = useCuaderno();
  const actual = SECCIONES.find((s) => s.id === seccion) ?? SECCIONES[0];
  const { Componente } = actual;
  return (
    <div className="app">
      <header className="cabecera">
        <a href="#/" className="marca">Preparación <span>PAU 2027</span></a>
        <nav className="nav" aria-label="Secciones">
          {SECCIONES.map((s) => (
            <a key={s.id} href={`#/${s.id}`} className={s === actual ? "activa" : ""} aria-current={s === actual ? "page" : undefined}>
              <span className="icono" aria-hidden="true">{s.icono}</span>
              <span>{s.nombre}</span>
            </a>
          ))}
        </nav>
        {CON_FIREBASE && usuario !== undefined && (usuario
          ? <button className="cuenta" onClick={() => confirm("¿Cerrar sesión?") && salir()} title={`Sesión iniciada. Pulsa para salir.`}>
              {usuario.photoURL ? <img src={usuario.photoURL} alt="" referrerPolicy="no-referrer" /> : (usuario.displayName ?? "?")[0]}
            </button>
          : <button className="entrar" onClick={() => entrar().catch((e) => alert(`No se ha podido entrar: ${e.code ?? e.message}`))}>Entrar</button>)}
        <button className="tema" onClick={cambiarTema} title="Cambiar entre claro, oscuro y automático">
          {{ auto: "◐", claro: "☀", oscuro: "☾" }[tema]}
        </button>
      </header>
      {!CON_FIREBASE && <p className="aviso-local">Modo local: sin Firebase, tus datos se guardan solo en este navegador.</p>}
      {CON_FIREBASE && usuario === null && <p className="aviso-local">Entra con Google para guardar tu progreso y tu agenda en todos tus dispositivos.</p>}
      <AvisoVersion />
      <main className="contenido"><Componente ruta={resto} /></main>
      <Bot />
    </div>
  );
}
