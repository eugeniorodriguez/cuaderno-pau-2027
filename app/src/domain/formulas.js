// Respuestas del bot con fórmulas: aparta el LaTeX ($…$, $$…$$, \(…\), \[…\]), pasa el resto por aHtml y dibuja
// cada fórmula con KaTeX. Si una fórmula está a medias (llega en streaming) o tiene errores, se deja como texto.
import katex from "katex";
import "katex/dist/katex.min.css";
import { aHtml } from "./wiki.js";

const FORMULA = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$([^\s$](?:[^$\n]*?[^\s$])?)\$/g;

function dibujar(tex, bloque) {
  try {
    return katex.renderToString(tex.trim(), { displayMode: bloque, throwOnError: false, strict: false, output: "html" });
  } catch {
    return bloque ? `$$${tex}$$` : `$${tex}$`;
  }
}

/** Markdown + LaTeX → HTML para el chat. */
export function aHtmlConFormulas(md) {
  const formulas = [];
  const sinFormulas = md
    // Viñetas con «* » o «• » → «- », que es lo que entiende aHtml.
    .replace(/^( *)[*•] +/gm, "$1- ")
    .replace(FORMULA, (_, a, b, c, d) => {
      const bloque = a !== undefined || b !== undefined;
      formulas.push(dibujar(a ?? b ?? c ?? d, bloque));
      // Las fórmulas grandes van en su propia línea; las pequeñas, dentro del texto.
      return bloque ? `\n\nFORMULAKTX${formulas.length - 1}X\n\n` : `FORMULAKTX${formulas.length - 1}X`;
    });
  return aHtml(sinFormulas)
    .replace(/<p>FORMULAKTX(\d+)X<\/p>/g, (_, i) => `<div class="formula">${formulas[i]}</div>`)
    .replace(/FORMULAKTX(\d+)X/g, (_, i) => formulas[i]);
}
