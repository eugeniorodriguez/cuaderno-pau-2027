// Cloudflare Worker del bot (producción). Guarda la clave de NVIDIA como secreto (NVIDIA_API_KEY),
// solo atiende a usuarios con sesión de Google en Preparación PAU (token de Firebase verificado) y reenvía el streaming.
import { createRemoteJWKSet, jwtVerify } from "jose";
import { validar, llamarNvidia } from "./nucleo.js";

const CLAVES_GOOGLE = createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"));

function cors(origen, env) {
  const permitidos = (env.ORIGENES ?? "").split(",").map((o) => o.trim());
  return {
    "Access-Control-Allow-Origin": permitidos.includes(origen) ? origen : permitidos[0],
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    Vary: "Origin",
  };
}
const json = (datos, estado, cabeceras) => new Response(JSON.stringify(datos), { status: estado, headers: { ...cabeceras, "Content-Type": "application/json" } });

export default {
  async fetch(peticion, env) {
    const cab = cors(peticion.headers.get("Origin"), env);
    if (peticion.method === "OPTIONS") return new Response(null, { headers: cab });
    if (peticion.method !== "POST") return json({ error: "Solo POST" }, 405, cab);

    // 1. ¿Quién pregunta? Token de Firebase del proyecto de Preparación PAU.
    const token = (peticion.headers.get("Authorization") ?? "").replace(/^Bearer /, "");
    try {
      await jwtVerify(token, CLAVES_GOOGLE, {
        issuer: `https://securetoken.google.com/${env.FIREBASE_PROJECT_ID}`,
        audience: env.FIREBASE_PROJECT_ID,
      });
    } catch {
      return json({ error: "Entra con Google para usar el bot." }, 401, cab);
    }

    // 2. Pregunta y material, recortados a los límites de nucleo.js.
    const datos = validar(await peticion.json().catch(() => null));
    if (datos.error) return json({ error: datos.error }, 400, cab);

    // 3. Llamada a NVIDIA y reenvío del stream tal cual.
    try {
      const r = await llamarNvidia(datos, { clave: env.NVIDIA_API_KEY, modelo: env.NVIDIA_MODEL });
      return new Response(r.body, { headers: { ...cab, "Content-Type": "text/event-stream", "Cache-Control": "no-cache" } });
    } catch (e) {
      return json({ error: e.estado === 429 ? "Demasiadas preguntas: espera un minuto." : "El bot no está disponible ahora." }, e.estado ?? 502, cab);
    }
  },
};
