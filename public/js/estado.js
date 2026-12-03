// Estado compartido de la charla: qué diapositiva se ve y en qué paso está.
import { db, doc, onSnapshot, setDoc, getDoc, serverTimestamp } from "./firebase.js";
import { SLIDES } from "./slides.js";

export const refEstado = doc(db, "estado", "actual");

export function escucharEstado(cb) {
  return onSnapshot(refEstado, (s) => {
    const d = s.data() || {};
    const slide = Math.min(Math.max(d.slide ?? 0, 0), SLIDES.length - 1);
    cb({ slide, paso: d.paso ?? 0, recargar: d.recargar ?? 0, enDirecto: d.enDirecto ?? false, claude: d.claude ?? false });
  });
}

/** Avanza (+1) o retrocede (-1) un paso; al agotar los pasos cambia de diapositiva. */
export function siguiente({ slide, paso }, dir) {
  const pasos = SLIDES[slide].pasos ?? 0;
  if (dir > 0) {
    if (paso < pasos) return { slide, paso: paso + 1 };
    if (slide < SLIDES.length - 1) return { slide: slide + 1, paso: 0 };
    return { slide, paso };
  }
  if (paso > 0) return { slide, paso: paso - 1 };
  if (slide > 0) return { slide: slide - 1, paso: SLIDES[slide - 1].pasos ?? 0 };
  return { slide, paso };
}

export function irA(nuevo) {
  return setDoc(refEstado, { slide: nuevo.slide, paso: nuevo.paso, t: serverTimestamp() }, { merge: true });
}

/** Interruptores de la charla: enDirecto (muestra la pestaña "Charla") y claude (activa "Pregúntale a Claude"). */
export function cambiar(campo, valor) {
  return setDoc(refEstado, { [campo]: valor }, { merge: true });
}

export function recargarMoviles() {
  return setDoc(refEstado, { recargar: Date.now() }, { merge: true });
}

/** Recarga la página cuando el presentador pulsa "Recargar móviles" (p. ej. tras un deploy). */
export function vigilarRecarga() {
  let primero = null;
  return onSnapshot(refEstado, (s) => {
    const r = s.data()?.recargar ?? 0;
    if (primero === null) primero = r;
    else if (r !== primero) location.reload();
  });
}

export async function soyAdmin(user) {
  if (!user) return false;
  try { return (await getDoc(doc(db, "admins", user.uid))).exists(); }
  catch { return false; }
}

export const quitarHtml = (s = "") => s.replace(/<br\s*\/?>/g, " ").replace(/<[^>]+>/g, "");
export const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
