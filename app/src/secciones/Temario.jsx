// Temario: asignatura → tema, con las pestañas explicación · ejercicios · wiki.
// Todo sale de la wiki: wiki/asignaturas/<asig>.md y wiki/temario/<asig>/*.md.
import { useEffect, useRef, useState } from "react";
import { itinerarios } from "../domain/datos.js";
import { paginas, temasDe, secciones, aHtml, enlazadoDesde, rutaDe } from "../domain/wiki.js";
import Vacio from "../componentes/Vacio.jsx";
import Nivel from "../componentes/Nivel.jsx";
import useAnimaciones from "../componentes/useAnimaciones.js";

export default function Temario({ ruta }) {
  const [asig, tema, punto] = ruta;
  if (tema) return <Tema nombre={tema} punto={punto} />;
  if (asig) return <Asignatura nombre={asig} />;
  return <Lista />;
}

/** Portada del temario: las asignaturas por itinerario. */
function Lista() {
  return (
    <>
      <h1>Temario</h1>
      <p className="entradilla">Cada tema, punto por punto, siguiendo las orientaciones oficiales de la PAU.</p>
      {itinerarios.map((it) => (
        <section key={it.id}>
          <h2>{it.nombre}</h2>
          <div className="rejilla">
            {it.asignaturas.map((a) => {
              const n = temasDe(a.id).length;
              const contenido = <><strong>{a.nombre}</strong>
                <span className="suave">{n ? `${n} temas` : "Faltan las orientaciones oficiales"}</span></>;
              return n
                ? <a key={a.id} href={`#/temario/${a.id}`} className="tarjeta asignatura enlace">{contenido}</a>
                : <div key={a.id} className="tarjeta asignatura apagada">{contenido}</div>;
            })}
          </div>
        </section>
      ))}
    </>
  );
}

/** Página de una asignatura: cómo es el examen y la lista de temas. */
function Asignatura({ nombre }) {
  const p = paginas[nombre];
  const ref = useRef(null);
  useAnimaciones(ref, [nombre]);
  if (!p) return <Vacio titulo="Asignatura sin temario todavía" fase={2}>Faltan sus orientaciones oficiales.</Vacio>;
  return (
    <>
      <a href="#/temario" className="volver">← Temario</a>
      <article ref={ref} className="wiki" dangerouslySetInnerHTML={{ __html: aHtml(p.cuerpo) }} />
    </>
  );
}

const PESTANAS = [["explicacion", "Explicación"], ["ejercicios", "Ejercicios"], ["wiki", "Wiki"]];
const DE_EXPLICACION = /^(\d+\.|lo imprescindible|cómo cae)/i;
const DE_EJERCICIOS = /^ejercicios/i;

/** Un tema, con sus pestañas y la lista de puntos para saltar a cada uno. */
function Tema({ nombre, punto }) {
  const p = paginas[nombre];
  const [pestana, setPestana] = useState("explicacion");
  const ref = useRef(null);
  useAnimaciones(ref, [nombre, pestana]);
  useEffect(() => { setPestana("explicacion"); }, [nombre]);
  useEffect(() => { if (punto) document.getElementById(punto)?.scrollIntoView({ behavior: "smooth" }); }, [punto, pestana]);
  if (!p) return <Vacio titulo="Tema no encontrado">Vuelve al <a href="#/temario">temario</a>.</Vacio>;

  const partes = secciones(p.cuerpo);
  const [cabecera] = partes;
  const puntos = partes.filter((s) => /^\d+\./.test(s.titulo));
  const de = (re) => partes.filter((s) => re.test(s.titulo));
  const resto = partes.filter((s) => s.titulo && !DE_EXPLICACION.test(s.titulo) && !DE_EJERCICIOS.test(s.titulo));
  const pintar = (lista) => lista.map((s) => `<h2 id="${s.id}">${s.titulo}</h2>${aHtml(s.md)}`).join("");
  const asignatura = paginas[p.asignatura];
  const temas = temasDe(p.asignatura);
  const i = temas.findIndex((t) => t.nombre === nombre);
  const entrantes = enlazadoDesde(nombre);

  return (
    <div className="tema-pagina" ref={ref}>
      <a href={`#/temario/${p.asignatura}`} className="volver">← {asignatura?.titulo ?? "Temario"}</a>
      <div className="wiki" dangerouslySetInnerHTML={{ __html: aHtml(cabecera.md) }} />
      <Nivel tema={nombre} />
      <div className="pestanas" role="tablist">
        {PESTANAS.map(([id, texto]) => (
          <button key={id} role="tab" aria-selected={pestana === id} className={pestana === id ? "activa" : ""} onClick={() => setPestana(id)}>{texto}</button>
        ))}
      </div>

      {pestana === "explicacion" && (
        <div className="tema-cuerpo">
          {puntos.length > 1 && (
            <nav className="puntos tarjeta" aria-label="Puntos del tema">
              <div className="etiqueta">Puntos</div>
              <ol>{puntos.map((s) => <li key={s.id}><a href={`#/temario/${p.asignatura}/${nombre}/${s.id}`}>{s.titulo.replace(/^\d+\.\s*/, "")}</a></li>)}</ol>
            </nav>
          )}
          <article className="wiki" dangerouslySetInnerHTML={{ __html: pintar(de(DE_EXPLICACION)) }} />
        </div>
      )}
      {pestana === "ejercicios" && <article className="wiki" dangerouslySetInnerHTML={{ __html: pintar(de(DE_EJERCICIOS)) }} />}
      {pestana === "wiki" && (
        <div className="wiki-pagina">
          <article className="wiki" dangerouslySetInnerHTML={{ __html: pintar(resto) }} />
          <aside className="tarjeta lateral">
            <div className="etiqueta">Enlazan aquí</div>
            <ul>{entrantes.map((e) => <li key={e.nombre}><a href={rutaDe(e)}>{e.titulo}</a></li>)}</ul>
            <div className="etiqueta">Archivo</div>
            <p className="suave mono">wiki/{p.carpeta}/{p.nombre}.md</p>
          </aside>
        </div>
      )}

      <nav className="anterior-siguiente">
        {i > 0 ? <a href={rutaDe(temas[i - 1])}>← {temas[i - 1].titulo}</a> : <span />}
        {i < temas.length - 1 ? <a href={rutaDe(temas[i + 1])}>{temas[i + 1].titulo} →</a> : <span />}
      </nav>
    </div>
  );
}
