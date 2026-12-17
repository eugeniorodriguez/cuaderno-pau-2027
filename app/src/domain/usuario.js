// Tus datos: progreso por tema (0-4), agenda de exámenes y notas (1º, 2º y PAU).
// Con sesión de Google se guardan en Firestore (usuarios/{uid}); sin ella, en este navegador (localStorage).
import { useEffect, useState, useCallback } from "react";
import { CON_FIREBASE, auth, db, onAuthStateChanged, doc, onSnapshot, setDoc, updateDoc, deleteField, serverTimestamp } from "./firebase.js";

const LOCAL = "cuaderno-pau-2027:datos";
const vacio = { progreso: {}, agenda: [], notas: null };
const leerLocal = () => { try { return { ...vacio, ...JSON.parse(localStorage.getItem(LOCAL)) }; } catch { return vacio; } };

/** Usuario de Firebase (null si no ha entrado; undefined mientras se comprueba). */
export function useSesion() {
  const [usuario, setUsuario] = useState(CON_FIREBASE ? undefined : null);
  useEffect(() => (CON_FIREBASE ? onAuthStateChanged(auth, (u) => setUsuario(u ?? null)) : undefined), []);
  return usuario;
}

export function useDatos(usuario) {
  const [datos, setDatos] = useState(leerLocal);
  const enNube = Boolean(usuario && db);
  const ref = enNube ? doc(db, "usuarios", usuario.uid) : null;

  useEffect(() => {
    if (!enNube) { setDatos(leerLocal()); return; }
    return onSnapshot(ref, (s) => setDatos({ ...vacio, ...(s.data() ?? {}) }));
  }, [enNube, usuario?.uid]);

  const guardarLocal = (nuevo) => { localStorage.setItem(LOCAL, JSON.stringify(nuevo)); setDatos(nuevo); };

  const setNivel = useCallback(async (tema, nivel) => {
    if (enNube) {
      await setDoc(ref, { progreso: { [tema]: nivel === 0 ? deleteField() : nivel }, actualizado: serverTimestamp() }, { merge: true });
    } else {
      const progreso = { ...datos.progreso, [tema]: nivel };
      if (!nivel) delete progreso[tema];
      guardarLocal({ ...datos, progreso });
    }
  }, [enNube, datos, ref]);

  const setAgenda = useCallback(async (agenda) => {
    agenda = [...agenda].sort((a, b) => a.fecha.localeCompare(b.fecha));
    if (enNube) await setDoc(ref, { agenda, actualizado: serverTimestamp() }, { merge: true });
    else guardarLocal({ ...datos, agenda });
  }, [enNube, datos, ref]);

  const setNotas = useCallback(async (notas) => {
    if (enNube) await setDoc(ref, { notas, actualizado: serverTimestamp() }, { merge: true });
    else guardarLocal({ ...leerLocal(), notas });
  }, [enNube, ref]);

  return { ...datos, enNube, setNivel, setAgenda, setNotas };
}
