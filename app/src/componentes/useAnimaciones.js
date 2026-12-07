// Tras pintar una página de la wiki o un tema, monta las animaciones de sus marcadores ```anim``` y las destruye al salir.
// El montador (y con él PixiJS) solo se descarga si la página tiene alguna animación.
import { useEffect } from "react";

/**
 * @param {import("react").RefObject<HTMLElement>} ref  contenedor donde buscar los marcadores .anim[data-anim]
 * @param {unknown[]} deps  lo que cambia el HTML pintado (página, pestaña…)
 */
export default function useAnimaciones(ref, deps) {
  useEffect(() => {
    const nodos = [...(ref.current?.querySelectorAll(".anim[data-anim]") ?? [])];
    if (!nodos.length) return;
    let vivo = true, destructores = [];
    import("../anim/montar.js")
      .then(({ montarAnimacion }) => { if (vivo) destructores = nodos.map(montarAnimacion); })
      .catch((e) => console.error("No se pudo cargar el sistema de animaciones", e));
    return () => { vivo = false; destructores.forEach((d) => d()); };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
}
