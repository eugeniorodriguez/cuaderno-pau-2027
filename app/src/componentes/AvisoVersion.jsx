// Aviso «Hay versión nueva · Actualizar / Luego». Nunca recarga sola.
// Comprueba si hay versión al abrir, al volver a la pestaña y cada 30 minutos.
import { useEffect } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";

const CADA = 30 * 60 * 1000;

export default function AvisoVersion() {
  const { needRefresh: [hayNueva, setHayNueva], updateServiceWorker } = useRegisterSW({
    onRegisteredSW(_url, registro) {
      if (!registro) return;
      const comprobar = () => registro.update().catch(() => {});
      setInterval(comprobar, CADA);
      document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") comprobar(); });
    },
  });
  if (!hayNueva) return null;
  return (
    <div className="aviso-version" role="status">
      <span>Hay versión nueva</span>
      <button onClick={() => updateServiceWorker(true)}>Actualizar</button>
      <button className="secundario" onClick={() => setHayNueva(false)}>Luego</button>
    </div>
  );
}
