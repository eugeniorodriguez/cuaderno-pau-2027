// Comparte la sesión y tus datos con todas las secciones.
import { createContext, useContext } from "react";
import { useSesion, useDatos } from "./usuario.js";

const Contexto = createContext(null);

export function CuadernoProvider({ children }) {
  const usuario = useSesion();
  const datos = useDatos(usuario);
  return <Contexto.Provider value={{ usuario, ...datos }}>{children}</Contexto.Provider>;
}
export const useCuaderno = () => useContext(Contexto);

export const NIVELES = ["No visto", "Leído", "Entendido", "Practicado", "Consolidado"];
