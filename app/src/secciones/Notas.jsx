// Notas: tus notas de 1º, las de 2º por trimestre y las de la PAU, y una calculadora de lo que necesitas sacar en lo que
// te queda para llegar a tu nota objetivo. Las reglas del cálculo (y de dónde salen) están en domain/notas.js.
import { useEffect, useRef, useState } from "react";
import { asignaturas } from "../domain/datos.js";
import { useCuaderno } from "../domain/contexto.jsx";
import { entrar, CON_FIREBASE } from "../domain/firebase.js";
import { NOTAS_VACIAS, EJERCICIOS, calcular, necesitas, pendientes, finalSegundo, esReligion } from "../domain/notas.js";

const nombreDe = (id) => asignaturas.find((a) => a.id === id)?.nombre ?? EXTRA_MODALIDAD[id] ?? id;
const EXTRA_MODALIDAD = { "ciencias-generales": "Ciencias Generales", "dibujo-artistico-ii": "Dibujo Artístico II", "analisis-musical-ii": "Análisis Musical II", "artes-escenicas-ii": "Artes Escénicas II" };
// Materias de modalidad de la fase de acceso (Real Decreto 534/2024, art. 12.2).
const MODALIDAD = ["matematicas-ii", "matematicas-aplicadas-a-las-cc-sociales-ii", "latin-ii", ...Object.keys(EXTRA_MODALIDAD)];
const HISTORIA = ["historia-de-espana", "historia-de-la-filosofia"];
const IDIOMAS = asignaturas.filter((a) => a.id.startsWith("lengua-extranjera")).map((a) => a.id);
const SUGERENCIAS_1 = ["Lengua Castellana y Literatura I", "Lengua Extranjera I (Inglés)", "Filosofía", "Educación Física", "Matemáticas I", "Matemáticas Aplicadas a las CC. Sociales I",
  "Física y Química", "Biología, Geología y Ciencias Ambientales", "Dibujo Técnico I", "Tecnología e Ingeniería I", "Economía", "Historia del Mundo Contemporáneo", "Latín I", "Griego I", "Religión"];
const SUGERENCIAS_2 = [...asignaturas.map((a) => a.nombre), "Religión"];

const nuevoId = () => crypto.randomUUID().slice(0, 8);
const f2 = (x) => (x == null ? "—" : x.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 3 }));

/** Caja para una nota de 0 a 10: acepta coma o punto; vacía = pendiente. */
function Nota({ valor, alCambiar, etiqueta, max = 10 }) {
  const [texto, setTexto] = useState(valor === "" || valor == null ? "" : String(valor).replace(".", ","));
  useEffect(() => { setTexto(valor === "" || valor == null ? "" : String(valor).replace(".", ",")); }, [valor]);
  const mal = texto !== "" && !(Number(texto.replace(",", ".")) >= 0 && Number(texto.replace(",", ".")) <= max);
  return (
    <input className={`nota ${mal ? "mal" : ""}`} inputMode="decimal" placeholder="—" aria-label={etiqueta} value={texto}
      onChange={(e) => {
        const t = e.target.value.replace(/[^\d.,]/g, "").slice(0, 5);
        setTexto(t);
        const n = Number(t.replace(",", "."));
        if (t === "") alCambiar("");
        else if (/\d$/.test(t) && n >= 0 && n <= max) alCambiar(Math.round(n * 100) / 100);
      }} />
  );
}

export default function Notas() {
  const { notas: guardadas, setNotas, enNube, usuario } = useCuaderno();
  // Copia local para escribir sin esperas; se guarda (en tu cuenta o en el navegador) 0,7 s después del último cambio.
  const [n, setN] = useState(() => ({ ...NOTAS_VACIAS, ...(guardadas ?? {}), pau: { ...NOTAS_VACIAS.pau, ...(guardadas?.pau ?? {}) } }));
  // Cambios tuyos sin guardar todavía: mientras los haya, no se pisan con lo que llega de la cuenta; en cuanto se guardan,
  // esta pantalla vuelve a seguir lo guardado (así ves al momento lo que apuntes en el móvil o en otra pestaña).
  const edicion = useRef(0), guardada = useRef(0);
  const [estado, setEstado] = useState("");
  useEffect(() => {
    if (edicion.current === guardada.current) setN({ ...NOTAS_VACIAS, ...(guardadas ?? {}), pau: { ...NOTAS_VACIAS.pau, ...(guardadas?.pau ?? {}) } });
  }, [guardadas, usuario?.uid]);
  // Al entrar o salir de la cuenta, manda lo guardado allí.
  useEffect(() => { guardada.current = edicion.current; }, [usuario?.uid]);
  useEffect(() => {
    if (edicion.current === guardada.current) return; // el cambio viene de lo guardado, no de ti
    const version = edicion.current;
    setEstado("Guardando…");
    const t = setTimeout(() => setNotas(n)
      .then(() => { guardada.current = Math.max(guardada.current, version); setEstado(enNube ? "Guardado en tu cuenta" : "Guardado en este navegador"); })
      .catch((e) => setEstado(`No se ha podido guardar (${e.code ?? e.message})`)), 700);
    return () => clearTimeout(t);
  }, [n]);
  const cambiar = (f) => { edicion.current++; setN((v) => f(structuredClone(v))); };

  return (
    <>
      <h1>Mis notas</h1>
      <p className="entradilla">
        Apunta tus notas de 1º, las de 2º por trimestre y las de la PAU que vayas teniendo, y la calculadora te dice cuánto
        tienes que sacar en lo que te queda para llegar a tu nota.{" "}
        {enNube ? "Se guarda en tu cuenta." : CON_FIREBASE
          ? <>Ahora se guarda solo en este navegador: <button className="enlace-boton" onClick={() => entrar()}>entra con Google</button> para tenerlas en todos tus dispositivos.</>
          : "Se guarda en este navegador."}
        {estado && <span className="suave"> · {estado}</span>}
      </p>

      <Calculadora n={n} cambiar={cambiar} />

      <h2>1º de Bachillerato</h2>
      <div className="tarjeta notas-tabla">
        <div className="fila cabeza"><span>Materia</span><span>Nota final</span><span /></div>
        {n.primero.map((m, i) => (
          <div className="fila" key={m.id}>
            <input list="sugerencias-1" value={m.nombre} placeholder="Materia" maxLength={60} onChange={(e) => cambiar((v) => { v.primero[i].nombre = e.target.value; return v; })} />
            <Nota valor={m.nota} etiqueta={`Nota de ${m.nombre}`} alCambiar={(x) => cambiar((v) => { v.primero[i].nota = x; return v; })} />
            <button className="quitar" aria-label="Quitar" onClick={() => cambiar((v) => { v.primero.splice(i, 1); return v; })}>×</button>
            {esReligion(m.nombre) && <small className="suave nota-aviso">Religión no cuenta para la nota media.</small>}
          </div>
        ))}
        <button className="anadir" disabled={n.primero.length >= 30} onClick={() => cambiar((v) => { v.primero.push({ id: nuevoId(), nombre: "", nota: "" }); return v; })}>+ Añadir materia</button>
      </div>
      <datalist id="sugerencias-1">{SUGERENCIAS_1.map((s) => <option key={s} value={s} />)}</datalist>

      <h2>2º de Bachillerato</h2>
      <div className="tarjeta notas-tabla segundo">
        <div className="fila cabeza"><span>Materia</span><span title="1.er trimestre">1.º T</span><span title="2.º trimestre">2.º T</span><span title="3.er trimestre">3.º T</span><span>Final</span><span>Media</span><span /></div>
        {n.segundo.map((m, i) => {
          const media = finalSegundo(m, null);
          return (
            <div className="fila" key={m.id}>
              <input list="sugerencias-2" value={m.nombre} placeholder="Materia" maxLength={60} onChange={(e) => cambiar((v) => { v.segundo[i].nombre = e.target.value; return v; })} />
              {["t1", "t2", "t3", "final"].map((k) => (
                <Nota key={k} valor={m[k]} etiqueta={`${m.nombre} · ${k === "final" ? "nota final" : `${k[1]}.º trimestre`}`} alCambiar={(x) => cambiar((v) => { v.segundo[i][k] = x; return v; })} />
              ))}
              <span className="media">{media == null ? "—" : f2(Math.round(media * 100) / 100)}</span>
              <button className="quitar" aria-label="Quitar" onClick={() => cambiar((v) => { v.segundo.splice(i, 1); return v; })}>×</button>
            </div>
          );
        })}
        <button className="anadir" disabled={n.segundo.length >= 30} onClick={() => cambiar((v) => { v.segundo.push({ id: nuevoId(), nombre: "", t1: "", t2: "", t3: "", final: "" }); return v; })}>+ Añadir materia</button>
        <p className="suave">La nota final la pone tu profesorado; mientras no la tengas, se estima con la media de los trimestres.</p>
      </div>
      <datalist id="sugerencias-2">{SUGERENCIAS_2.map((s) => <option key={s} value={s} />)}</datalist>

      <h2>PAU</h2>
      <div className="tarjeta notas-tabla pau">
        <h3>Fase de acceso (obligatoria)</h3>
        {EJERCICIOS.map(({ clave, nombre }) => (
          <div className="fila" key={clave}>
            {clave === "lengua" && <span className="materia">{nombre}</span>}
            {clave !== "lengua" && (
              <select value={n.pau[clave]} aria-label={nombre} onChange={(e) => cambiar((v) => { v.pau[clave] = e.target.value; return v; })}>
                {{ historia: HISTORIA, idioma: IDIOMAS, modalidad: MODALIDAD }[clave].map((id) => <option key={id} value={id}>{nombreDe(id)}</option>)}
              </select>
            )}
            <Nota valor={n.pau.acceso?.[clave] ?? ""} etiqueta={`Nota PAU de ${nombre}`} alCambiar={(x) => cambiar((v) => { v.pau.acceso = { ...v.pau.acceso, [clave]: x }; return v; })} />
            {clave === "modalidad" ? (
              <select className="pond" value={n.pau.pondModalidad} aria-label="Ponderación de la materia de modalidad en tu grado"
                onChange={(e) => cambiar((v) => { v.pau.pondModalidad = Number(e.target.value); return v; })}>
                <option value={0.2}>pondera 0,2</option><option value={0.1}>pondera 0,1</option><option value={0}>no pondera</option>
              </select>
            ) : <span />}
          </div>
        ))}
        <h3>Fase de admisión (voluntaria, para subir nota)</h3>
        {n.pau.admision.map((m, i) => (
          <div className="fila" key={m.id}>
            <select value={m.materia} aria-label="Materia de admisión" onChange={(e) => cambiar((v) => { v.pau.admision[i].materia = e.target.value; return v; })}>
              {asignaturas.filter((a) => a.id === m.materia || ![n.pau.historia, n.pau.idioma, n.pau.modalidad, "lengua-castellana-y-literatura-ii"].includes(a.id))
                .map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
            </select>
            <Nota valor={m.nota} etiqueta={`Nota PAU de ${nombreDe(m.materia)}`} alCambiar={(x) => cambiar((v) => { v.pau.admision[i].nota = x; return v; })} />
            <select className="pond" value={m.pond} aria-label="Ponderación en tu grado" onChange={(e) => cambiar((v) => { v.pau.admision[i].pond = Number(e.target.value); return v; })}>
              <option value={0.2}>pondera 0,2</option><option value={0.1}>pondera 0,1</option><option value={0}>no pondera</option>
            </select>
            <button className="quitar" aria-label="Quitar" onClick={() => cambiar((v) => { v.pau.admision.splice(i, 1); return v; })}>×</button>
          </div>
        ))}
        <button className="anadir" disabled={n.pau.admision.length >= 4} onClick={() => cambiar((v) => {
          const libre = asignaturas.find((a) => ![n.pau.historia, n.pau.idioma, n.pau.modalidad, "lengua-castellana-y-literatura-ii", ...v.pau.admision.map((x) => x.materia)].includes(a.id));
          v.pau.admision.push({ id: nuevoId(), materia: libre?.id ?? asignaturas[0].id, nota: "", pond: 0.2 }); return v;
        })}>+ Añadir materia</button>
        <p className="suave">
          Hasta 3 materias de 2º más una segunda lengua extranjera. Cuentan las <strong>dos</strong> que más te suban (con 5 o más), cada una
          por su ponderación (0,1 o 0,2), que depende del grado: mírala en la{" "}
          <a href="https://www.juntadeandalucia.es/boja/2026/112/47.html" target="_blank" rel="noreferrer">tabla de ponderaciones del BOJA</a>.
          La materia de modalidad de la fase de acceso también puede contar (pendiente de verificar en esa tabla).
        </p>
      </div>
    </>
  );
}

function Calculadora({ n, cambiar }) {
  const objetivo = Number(String(n.objetivo).replace(",", "."));
  const hayObjetivo = n.objetivo !== "" && objetivo > 0 && objetivo <= 14;
  const falta = pendientes(n);
  const ahora = calcular(n);
  const hayMaterias = n.primero.length + n.segundo.length > 0;
  // Media de lo que ya tienes en Bachillerato (sin Religión): punto de partida del deslizador.
  const conocidas = [...n.primero.filter((m) => !esReligion(m.nombre)).map((m) => m.nota),
    ...n.segundo.filter((m) => !esReligion(m.nombre)).flatMap((m) => (m.final !== "" ? [m.final] : [m.t1, m.t2, m.t3]))].filter((v) => v !== "" && v != null);
  const mediaActual = conocidas.length ? conocidas.reduce((s, x) => s + Number(x), 0) / conocidas.length : null;
  const [b, setB] = useState(null);
  const bach = b ?? Math.round((mediaActual ?? 7) * 4) / 4;

  const igual = hayObjetivo && hayMaterias ? necesitas(n, objetivo) : null;
  const conB = hayObjetivo && hayMaterias && falta.bach ? necesitas(n, objetivo, { b: bach }) : null;

  return (
    <section className="tarjeta destacada calculadora" aria-label="Calculadora de nota">
      <div className="calc-objetivo">
        <label htmlFor="objetivo">Nota que quiero <span className="suave">(de admisión, sobre 14)</span></label>
        <input id="objetivo" className="nota grande" inputMode="decimal" placeholder="p. ej. 12,5" value={n.objetivo}
          onChange={(e) => { const t = e.target.value.replace(/[^\d.,]/g, "").slice(0, 6); cambiar((v) => { v.objetivo = t; return v; }); }} />
      </div>

      {!hayMaterias ? <p className="suave">Empieza apuntando tus materias de 1º y 2º aquí abajo.</p> : (
        <>
          <div className="calc-cifras">
            <Cifra titulo="Nota media de Bachillerato" valor={ahora.nmb} nota={falta.bach ? `con lo que tienes: ${mediaActual == null ? "—" : f2(Math.round(mediaActual * 100) / 100)}` : "sin Religión"} />
            <Cifra titulo="Prueba de acceso" valor={ahora.prueba} nota={falta.pau ? "te faltan exámenes" : ahora.prueba < 4 ? "necesitas 4 o más" : "media de los 4 ejercicios"} />
            <Cifra titulo="Nota de acceso" valor={ahora.acceso} nota="60 % Bachillerato + 40 % prueba" />
            <Cifra titulo="Nota de admisión" valor={ahora.admision} nota="acceso + 2 mejores ponderadas" grande />
          </div>
          <p className="suave">Te quedan {falta.bach} nota{falta.bach === 1 ? "" : "s"} de Bachillerato y {falta.pau} examen{falta.pau === 1 ? "" : "es"} de la PAU por apuntar.</p>

          {hayObjetivo && igual && (
            <div className="calc-respuesta">
              {igual.yaLlegas && <p className="ok">🎉 Ya llegas a {f2(objetivo)} con lo que tienes (siempre que apruebes lo que falta).</p>}
              {igual.imposible && <p className="malo">Ni con un 10 en todo lo que queda llegas a {f2(objetivo)}: como mucho, {f2(igual.maximo)}. Prueba con más materias de admisión o mira si ponderan 0,2.</p>}
              {igual.x != null && (
                <p className="grande-respuesta">Necesitas sacar de media <strong>{f2(igual.x)}</strong> en todo lo que te queda
                  {falta.bach && falta.pau ? " (Bachillerato y PAU)" : falta.bach ? " de Bachillerato" : " de la PAU"}.</p>
              )}
              {conB && falta.pau > 0 && (
                <div className="calc-reparto">
                  <label>Si en lo que queda de Bachillerato sacas <strong>{f2(bach)}</strong>
                    <input type="range" min="5" max="10" step="0.25" value={bach} onChange={(e) => setB(Number(e.target.value))} />
                  </label>
                  <p>
                    {conB.yaLlegas && <>con cualquier nota aprobada en la PAU ya llegas.</>}
                    {conB.imposible && <>ni con un 10 en la PAU llegas (máximo {f2(conB.maximo)}).</>}
                    {conB.x != null && <>en la PAU necesitas de media <strong>{f2(conB.x)}</strong>.</>}
                  </p>
                  <TablaReparto n={n} objetivo={objetivo} />
                </div>
              )}
            </div>
          )}
          {!hayObjetivo && <p className="suave">Escribe arriba la nota que quieres (por ejemplo, la nota de corte de tu grado) y te digo cuánto necesitas.</p>}
        </>
      )}
    </section>
  );
}

function Cifra({ titulo, valor, nota, grande }) {
  return (
    <div className={`cifra ${grande ? "principal" : ""}`}>
      <span className="suave">{titulo}</span>
      <strong>{f2(valor)}</strong>
      <small className="suave">{nota}</small>
    </div>
  );
}

/** Combinaciones: con tal nota en Bachillerato, cuánto necesitas en la PAU. */
function TablaReparto({ n, objetivo }) {
  const filas = [5, 6, 7, 8, 9, 10].map((b) => ({ b, r: necesitas(n, objetivo, { b }) }));
  return (
    <table className="tabla-reparto">
      <thead><tr><th>Bachillerato (lo que queda)</th>{filas.map(({ b }) => <th key={b}>{b}</th>)}</tr></thead>
      <tbody><tr><th>PAU (lo que queda)</th>{filas.map(({ b, r }) => (
        <td key={b} className={r.imposible ? "malo" : ""}>{r.yaLlegas ? "✓" : r.imposible ? "✗" : f2(r.x)}</td>
      ))}</tr></tbody>
    </table>
  );
}
