// Cloudflare Worker del bot (producción). Guarda la clave de NVIDIA como secreto (NVIDIA_API_KEY),
// solo atiende a usuarios con sesión de Google en Preparación PAU (token de Firebase verificado) y reenvía el streaming.
// Además lleva la cuenta de cuántas preguntas van a NVIDIA entre TODOS los alumnos (Durable Object «ContadorUso»):
// NVIDIA no tiene forma de consultar el uso de la clave, así que la cuenta es nuestra.
import { DurableObject } from "cloudflare:workers";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { validar, llamarNvidia, Contador } from "./nucleo.js";

const CLAVES_GOOGLE = createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"));

/** Un único contador para toda la app. El total del día se guarda; la ventana del último minuto vive en memoria. */
export class ContadorUso extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      this.contador = new Contador((await ctx.storage.get("dia")) ?? {});
    });
  }
  async registrar() {
    const estado = this.contador.registrar();
    await this.ctx.storage.put("dia", { dia: this.contador.dia, hoy: this.contador.hoy });
    return estado;
  }
  estado() { return this.contador.estado(); }
}

const contador = (env) => env.CONTADOR.get(env.CONTADOR.idFromName("clave-nvidia"));

function cors(origen, env) {
  const permitidos = (env.ORIGENES ?? "").split(",").map((o) => o.trim());
  return {
    "Access-Control-Allow-Origin": permitidos.includes(origen) ? origen : permitidos[0],
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Expose-Headers": "X-Plati-Uso",
    Vary: "Origin",
  };
}
const json = (datos, estado, cabeceras) => new Response(JSON.stringify(datos), { status: estado, headers: { ...cabeceras, "Content-Type": "application/json" } });

export default {
  async fetch(peticion, env) {
    const cab = cors(peticion.headers.get("Origin"), env);
    if (peticion.method === "OPTIONS") return new Response(null, { headers: cab });

    // GET /uso: cuántas preguntas lleva la clave (solo cifras, sin datos de nadie).
    if (peticion.method === "GET" && new URL(peticion.url).pathname === "/uso") {
      return json(await contador(env).estado(), 200, { ...cab, "Cache-Control": "no-store" });
    }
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

    // 3. Se apunta la pregunta en el contador común y se llama a NVIDIA, reenviando el stream tal cual.
    const uso = JSON.stringify(await contador(env).registrar());
    try {
      const r = await llamarNvidia(datos, { clave: env.NVIDIA_API_KEY, modelo: env.NVIDIA_MODEL });
      return new Response(r.body, { headers: { ...cab, "X-Plati-Uso": uso, "Content-Type": "text/event-stream", "Cache-Control": "no-cache" } });
    } catch (e) {
      return json({ error: e.estado === 429 ? "Demasiadas preguntas: espera un minuto." : "El bot no está disponible ahora." }, e.estado ?? 502, { ...cab, "X-Plati-Uso": uso });
    }
  },
};
