// Corrige un prompt de alumno con Claude, usando el PROMPT_CORRECTOR de slides.js.
// Se ejecuta en el navegador del presentador (/admin). La clave de API nunca se publica:
// se pega en /admin y solo vive en la sesión del navegador (sessionStorage).
import Anthropic from "https://esm.sh/@anthropic-ai/sdk";
import { PROMPT_CORRECTOR } from "./slides.js";

const ESQUEMA = {
  type: "object",
  properties: {
    nota: { type: "number", description: "Nota de 0 a 10 con un decimal" },
    comentario: { type: "string", description: "Máximo dos frases, en español" },
  },
  required: ["nota", "comentario"],
  additionalProperties: false,
};

export async function corregir(apiKey, texto) {
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
  const r = await client.beta.messages.create({
    model: "claude-opus-5-5",
    max_tokens: 4000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: { type: "json_schema", schema: ESQUEMA } },
    system: PROMPT_CORRECTOR,
    messages: [{ role: "user", content: `<prompt_alumno>\n${texto}\n</prompt_alumno>` }],
  });
  if (r.stop_reason === "refusal") {
    return { nota: 0, comentario: "El corrector se ha negado a evaluar este prompt." };
  }
  const json = r.content.find((b) => b.type === "text")?.text ?? "{}";
  const { nota, comentario } = JSON.parse(json);
  return { nota: Math.round(Math.min(10, Math.max(0, Number(nota) || 0)) * 10) / 10, comentario: String(comentario ?? "") };
}
