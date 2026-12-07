// Wiki: la base de conocimiento completa. Al lado de cada página, las que la enlazan.
import { paginas, enlazadoDesde, aHtml, rutaDe } from "../domain/wiki.js";
import { useEffect, useRef } from "react";
import useAnimaciones from "../componentes/useAnimaciones.js";

export default function Wiki({ ruta }) {
  const [nombre = "index", seccion] = ruta;
  const p = paginas[nombre];
  const ref = useRef(null);
  useAnimaciones(ref, [nombre]);
  useEffect(() => { if (seccion) document.getElementById(seccion)?.scrollIntoView(); }, [nombre, seccion]);
  if (!p) return <><h1>Página no encontrada</h1><p><a href="#/wiki">Volver al índice</a></p></>;
  const entrantes = enlazadoDesde(nombre);
  return (
    <div className="wiki-pagina">
      <article ref={ref} className="wiki" dangerouslySetInnerHTML={{ __html: aHtml(p.cuerpo) }} />
      <aside className="tarjeta lateral">
        <div className="etiqueta">Enlazan aquí</div>
        {entrantes.length
          ? <ul>{entrantes.map((e) => <li key={e.nombre}><a href={rutaDe(e)}>{e.titulo}</a></li>)}</ul>
          : <p className="suave">Ninguna página todavía.</p>}
        <div className="etiqueta">Archivo</div>
        <p className="suave mono">wiki/{p.carpeta ? p.carpeta + "/" : ""}{p.nombre}.md</p>
      </aside>
    </div>
  );
}
