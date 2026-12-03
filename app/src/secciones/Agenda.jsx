// Agenda: mis exámenes del instituto, en lista y en un calendario con un color por asignatura.
import { useState } from "react";
import { asignaturas } from "../domain/datos.js";
import { useCuaderno } from "../domain/contexto.jsx";
import { colorDe } from "../domain/colores.js";

const hoy = () => new Date().toISOString().slice(0, 10);
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const nombreDe = (id) => asignaturas.find((a) => a.id === id)?.nombre ?? id;
export const fechaBonita = (f) => new Date(f + "T12:00").toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short" });

export default function Agenda() {
  const { agenda, setAgenda, enNube } = useCuaderno();
  const [mes, setMes] = useState(() => hoy().slice(0, 7));
  const [nuevo, setNuevo] = useState({ fecha: hoy(), asignatura: asignaturas[0].id, titulo: "" });
  const proximos = agenda.filter((e) => e.fecha >= hoy());

  const anadir = (ev) => {
    ev.preventDefault();
    if (!nuevo.titulo.trim()) return;
    setAgenda([...agenda, { ...nuevo, titulo: nuevo.titulo.trim().slice(0, 80), id: crypto.randomUUID() }])
      .catch((e) => alert(`No se ha podido guardar: ${e.code ?? e.message}`));
    setNuevo({ ...nuevo, titulo: "" });
  };
  const quitar = (id) => setAgenda(agenda.filter((e) => e.id !== id));

  return (
    <>
      <h1>Agenda</h1>
      <p className="entradilla">Tus exámenes, con un color por asignatura. {enNube ? "Se guarda en tu cuenta." : "Se guarda en este navegador."}</p>
      <form className="tarjeta form-agenda" onSubmit={anadir}>
        <input type="date" value={nuevo.fecha} onChange={(e) => setNuevo({ ...nuevo, fecha: e.target.value })} required />
        <select value={nuevo.asignatura} onChange={(e) => setNuevo({ ...nuevo, asignatura: e.target.value })}>
          {asignaturas.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
        </select>
        <input placeholder="Qué entra (p. ej. Temas 5 y 6)" value={nuevo.titulo} maxLength={80} onChange={(e) => setNuevo({ ...nuevo, titulo: e.target.value })} />
        <button>Añadir</button>
      </form>
      <Calendario mes={mes} setMes={setMes} agenda={agenda} />
      <h2>Próximos</h2>
      {proximos.length ? (
        <ul className="lista-agenda">
          {proximos.map((e) => (
            <li key={e.id} style={{ borderLeftColor: colorDe(e.asignatura) }}>
              <span className="fecha">{fechaBonita(e.fecha)}</span>
              <span><strong>{nombreDe(e.asignatura)}</strong> · {e.titulo}</span>
              <button className="quitar" onClick={() => quitar(e.id)} aria-label="Quitar">×</button>
            </li>
          ))}
        </ul>
      ) : <p className="suave">No tienes exámenes apuntados.</p>}
    </>
  );
}

function Calendario({ mes, setMes, agenda }) {
  const [a, m] = mes.split("-").map(Number);
  const primero = new Date(a, m - 1, 1);
  const hueco = (primero.getDay() + 6) % 7; // lunes primero
  const dias = new Date(a, m, 0).getDate();
  const mover = (d) => { const f = new Date(a, m - 1 + d, 1); setMes(`${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, "0")}`); };
  return (
    <div className="tarjeta calendario">
      <div className="fila-cal">
        <button onClick={() => mover(-1)} aria-label="Mes anterior">‹</button>
        <strong>{MESES[m - 1]} {a}</strong>
        <button onClick={() => mover(1)} aria-label="Mes siguiente">›</button>
      </div>
      <div className="dias">
        {["L", "M", "X", "J", "V", "S", "D"].map((d) => <span key={d} className="cab">{d}</span>)}
        {Array.from({ length: hueco }, (_, i) => <span key={`h${i}`} />)}
        {Array.from({ length: dias }, (_, i) => {
          const f = `${mes}-${String(i + 1).padStart(2, "0")}`;
          const delDia = agenda.filter((e) => e.fecha === f);
          return (
            <span key={f} className={`dia ${f === hoy() ? "hoy" : ""}`} title={delDia.map((e) => `${nombreDe(e.asignatura)}: ${e.titulo}`).join("\n")}>
              {i + 1}
              <span className="marcas">{delDia.map((e) => <i key={e.id} style={{ background: colorDe(e.asignatura) }} />)}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
