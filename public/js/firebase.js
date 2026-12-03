// Conexión con Firebase. Todos los demás ficheros importan desde aquí.
// En localhost usa los emuladores; en Hosting usa la configuración real del proyecto.

import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getFirestore, connectFirestoreEmulator,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import {
  getAuth, connectAuthEmulator, signInAnonymously, onAuthStateChanged,
  GoogleAuthProvider, signInWithPopup, signOut,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

// Reexportamos todo Firestore para que los módulos solo importen de este fichero.
export * from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

export const LOCAL = ["localhost", "127.0.0.1"].includes(location.hostname);

async function cargarConfig() {
  if (LOCAL) {
    return { projectId: "demo-alguadaira", apiKey: "demo-key", authDomain: "demo-alguadaira.firebaseapp.com" };
  }
  // Firebase Hosting sirve la configuración del proyecto en esta URL reservada.
  const r = await fetch("/__/firebase/init.json");
  return r.json();
}

const app = initializeApp(await cargarConfig());
export const db = getFirestore(app);
export const auth = getAuth(app);

if (LOCAL) {
  connectFirestoreEmulator(db, location.hostname, 8080);
  connectAuthEmulator(auth, `http://${location.hostname}:9099`, { disableWarnings: true });
}

/** Devuelve el usuario actual; si no hay ninguno, entra como anónimo (alumnos). */
export function usuarioAnonimo() {
  return new Promise((resolve, reject) => {
    const stop = onAuthStateChanged(auth, async (u) => {
      if (u) { stop(); resolve(u); return; }
      try { await signInAnonymously(auth); } catch (e) { stop(); reject(e); }
    });
  });
}

/** Espera al primer estado de sesión, sin forzar ningún inicio de sesión. */
export function usuarioActual() {
  return new Promise((resolve) => {
    const stop = onAuthStateChanged(auth, (u) => { stop(); resolve(u); });
  });
}

export async function entrarComoAdmin() {
  return signInWithPopup(auth, new GoogleAuthProvider());
}

export async function salir() { return signOut(auth); }

/** Código corto y anónimo para que cada alumno se reconozca en pantalla (p. ej. "K7Q"). */
export function codigoDe(uid) {
  return uid.replace(/[^a-zA-Z0-9]/g, "").slice(-3).toUpperCase();
}
