// Chat de ayuda flotante, en todas las secciones. Responde con el material de Preparación PAU (IA de NVIDIA a través
// de /api/bot en desarrollo o del Cloudflare Worker en producción). Si la IA falla, o con el botón ⌕, busca en la wiki.
import { useEffect, useRef, useState } from "react";
import { useRuta } from "../domain/ruta.js";
import { buscar, materialPara } from "../domain/buscador.js";
import { aHtmlConFormulas } from "../domain/formulas.js";
import { MARCA_IR, sinMarca, resolverDestino } from "../domain/navegar.js";
import { useCuaderno } from "../domain/contexto.jsx";
import { CON_FIREBASE, auth, entrar } from "../domain/firebase.js";

const URL_BOT = import.meta.env.VITE_BOT_URL || "/api/bot";
const NOMBRE = "Plati";
const URL_USO = URL_BOT.replace(/\/$/, "") + "/uso";

/** Barra con lo que lleva gastado la clave de NVIDIA entre todos (la cuenta la lleva el Worker o el servidor local). */
function UsoClave({ uso }) {
  if (!uso) return null;
  const parte = Math.min(1, uso.minuto / uso.limite);
  const nivel = parte >= 0.9 ? "lleno" : parte >= 0.6 ? "medio" : "bien";
  return (
    <div className={`bot-uso ${nivel}`} title="La clave gratuita de NVIDIA no tiene cupo diario ni mensual: solo unas 40 preguntas por minuto entre todos.">
      <div className="bot-uso-barra"><span style={{ width: `${parte * 100}%` }} /></div>
      <p>
        Clave de NVIDIA, entre todos: <strong>{uso.minuto}/{uso.limite}</strong> en el último minuto ·{" "}
        {uso.quedan ? <>quedan <strong>{uso.quedan}</strong></> : <strong>llena, se libera en {uso.libera} s</strong>} · hoy {uso.hoy}
      </p>
    </div>
  );
}

/** Lee el stream SSE de OpenAI y va llamando a alTrozo con cada trozo de texto. */
async function leerStream(respuesta, alTrozo) {
  const lector = respuesta.body.getReader();
  const dec = new TextDecoder();
  let resto = "";
  for (;;) {
    const { value, done } = await lector.read();
    if (done) break;
    resto += dec.decode(value, { stream: true });
    const lineas = resto.split("\n");
    resto = lineas.pop();
    for (const l of lineas) {
      if (!l.startsWith("data:")) continue;
      const dato = l.slice(5).trim();
      if (dato === "[DONE]") return;
      try { const t = JSON.parse(dato).choices?.[0]?.delta?.content; if (t) alTrozo(t); } catch { /* línea incompleta */ }
    }
  }
}

export default function Bot() {
  const ruta = useRuta();
  const { usuario } = useCuaderno();
  const [abierto, setAbierto] = useState(false);
  const [modoBusqueda, setModoBusqueda] = useState(false);
  const [mensajes, setMensajes] = useState([]);
  const [texto, setTexto] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [uso, setUso] = useState(null);
  // Tamaño del chat: normal o grande (se recuerda en este navegador).
  const [grande, setGrande] = useState(() => localStorage.getItem("plati-grande") === "1");
  useEffect(() => { localStorage.setItem("plati-grande", grande ? "1" : "0"); }, [grande]);
  const final = useRef(null);
  useEffect(() => { final.current?.scrollIntoView({ block: "end" }); }, [mensajes.length, abierto]);

  // Con el chat abierto, se pregunta cada 15 s cuánto lleva la clave (así se ve cómo se van liberando huecos).
  useEffect(() => {
    if (!abierto) return;
    const leer = () => { if (!document.hidden) fetch(URL_USO).then((r) => (r.ok ? r.json() : null)).then((u) => u && setUso(u)).catch(() => {}); };
    leer();
    const reloj = setInterval(leer, 15_000);
    return () => clearInterval(reloj);
  }, [abierto]);

  // En producción el bot exige sesión de Google (el Worker comprueba el token). En desarrollo no hace falta.
  const necesitaSesion = CON_FIREBASE && import.meta.env.PROD && !usuario;

  async function enviar(e) {
    e?.preventDefault();
    const pregunta = texto.trim();
    if (!pregunta || ocupado) return;
    setTexto("");
    const historial = [...mensajes.filter((m) => m.role === "user" || (m.role === "assistant" && m.content)), { role: "user", content: pregunta }];
    const { material, asignatura } = materialPara(ruta);
    if (modoBusqueda || necesitaSesion) {
      const aviso = necesitaSesion && !modoBusqueda
        ? [{ role: "aviso", entrar: true, content: `Para que ${NOMBRE} te responda con IA tienes que entrar con Google. Mientras, esto es lo que hay en Preparación PAU:` }]
        : [];
      setMensajes([...mensajes, { role: "user", content: pregunta }, ...aviso, { role: "busqueda", resultados: buscar(pregunta, { asignatura }) }]);
      return;
    }
    setMensajes([...mensajes, { role: "user", content: pregunta }, { role: "assistant", content: "" }]);
    setOcupado(true);
    try {
      const cabeceras = { "Content-Type": "application/json" };
      if (auth?.currentUser) cabeceras.Authorization = `Bearer ${await auth.currentUser.getIdToken()}`;
      const r = await fetch(URL_BOT, { method: "POST", headers: cabeceras, body: JSON.stringify({ mensajes: historial, material }) });
      try { const u = r.headers.get("X-Plati-Uso"); if (u) setUso(JSON.parse(u)); } catch { /* sin cifras */ }
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? `Error ${r.status}`);
      let respuesta = "";
      await leerStream(r, (t) => { respuesta += t; setMensajes((ms) => { const c = [...ms]; c[c.length - 1] = { ...c.at(-1), content: c.at(-1).content + t }; return c; }); });
      // «Llévame a…»: Plati deja la marca [[ir: …]] y aquí se busca la página de verdad y se abre.
      const ir = respuesta.match(MARCA_IR);
      if (ir) {
        const destino = resolverDestino(ir[1]);
        setMensajes((ms) => { const c = [...ms]; c[c.length - 1] = { ...c.at(-1), destino: destino ?? { noEncontrado: ir[1].trim() } }; return c; });
        if (destino) {
          location.hash = destino.ruta;
          if (matchMedia("(max-width: 759px)").matches) setAbierto(false); // en el móvil el chat tapa la página
        }
      }
    } catch (err) {
      // Plan B: la IA no está disponible → buscador local.
      setMensajes((ms) => [...ms.slice(0, -1), { role: "aviso", content: `${NOMBRE} no está disponible ahora (${err.message}). Te enseño lo que hay en Preparación PAU:` },
        { role: "busqueda", resultados: buscar(pregunta, { asignatura }) }]);
    } finally { setOcupado(false); }
  }

  if (!abierto) return <button className="bot-boton" onClick={() => setAbierto(true)} aria-label={`Preguntar a ${NOMBRE}`}>💬</button>;

  return (
    <section className={`bot-panel ${grande ? "grande" : ""}`} aria-label={`Chat con ${NOMBRE}`}>
      <header>
        <strong>{NOMBRE}</strong>
        <span className="suave">{modoBusqueda ? "buscando en la wiki" : "responde con tus apuntes"}</span>
        <button className={`bot-lupa ${modoBusqueda ? "activo" : ""}`} onClick={() => setModoBusqueda(!modoBusqueda)} title="Buscar en la wiki sin IA">⌕</button>
        <button className="bot-tamano" onClick={() => setGrande(!grande)} aria-label={grande ? "Volver al tamaño normal" : "Agrandar el chat"}
          title={grande ? "Volver al tamaño normal" : "Agrandar el chat"}>{grande ? "⤡" : "⤢"}</button>
        <button onClick={() => setAbierto(false)} aria-label="Cerrar">×</button>
      </header>
      <UsoClave uso={uso} />
      <div className="bot-mensajes">
        {!mensajes.length && <p className="suave">Pregúntame sobre la página que tienes abierta: te respondo solo con el material de Preparación PAU.
          {necesitaSesion && <> Para usar la IA, <button className="enlace-boton" onClick={() => entrar()}>entra con Google</button>; mientras, busco en la wiki.</>}</p>}
        {mensajes.map((m, i) => m.role === "busqueda" ? (
          <div key={i} className="bot-msg busqueda">
            {m.resultados.length ? m.resultados.map((r) => (
              <a key={r.enlace + r.titulo} href={`#/${r.enlace.replace(/^#\//, "")}`} onClick={() => setAbierto(false)}><strong>{r.titulo}</strong><span>{r.fragmento}</span></a>
            )) : <p className="suave">No encuentro nada sobre eso en Preparación PAU.</p>}
          </div>
        ) : (
          <div key={i} className={`bot-msg ${m.role}`}>
            {m.role === "assistant" ? (m.content ? <div className="wiki" dangerouslySetInnerHTML={{ __html: aHtmlConFormulas(sinMarca(m.content)) }} /> : <span className="suave">pensando…</span>) : m.content}
            {m.destino?.ruta && <a className="bot-destino" href={m.destino.ruta}>↪ {m.destino.titulo}</a>}
            {m.destino?.noEncontrado && <p className="suave">No encuentro ninguna página de «{m.destino.noEncontrado}» en Preparación PAU.</p>}
            {m.entrar && <> <button className="enlace-boton" onClick={() => entrar()}>Entrar con Google</button></>}
          </div>
        ))}
        <div ref={final} />
      </div>
      <form onSubmit={enviar}>
        <textarea value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={1500} rows={2}
          placeholder={modoBusqueda ? "¿Qué buscas?" : "Escribe tu duda…"} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) enviar(e); }} />
        <button disabled={ocupado || !texto.trim()}>{modoBusqueda ? "Buscar" : "Enviar"}</button>
      </form>
    </section>
  );
}
