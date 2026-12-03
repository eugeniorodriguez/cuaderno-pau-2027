// Rutas con el hash (#/temario, #/wiki/hot…): funcionan en Firebase Hosting y sin conexión sin configurar nada.
import { useEffect, useState } from "react";

export function useRuta() {
  const leer = () => location.hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
  const [ruta, setRuta] = useState(leer);
  useEffect(() => {
    const cambiar = () => { setRuta(leer()); scrollTo(0, 0); };
    addEventListener("hashchange", cambiar);
    return () => removeEventListener("hashchange", cambiar);
  }, []);
  return ruta;
}
