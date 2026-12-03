// Conexión con Firebase. Solo se inicializa si hay configuración en .env; si no, la app va en modo local.
import { initializeApp } from "firebase/app";
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, onAuthStateChanged,
} from "firebase/auth";
import { getFirestore, doc, onSnapshot, setDoc, updateDoc, deleteField, serverTimestamp } from "firebase/firestore";

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};
export const CON_FIREBASE = Boolean(config.apiKey);

const app = CON_FIREBASE ? initializeApp(config) : null;
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;
if (auth) getRedirectResult(auth).catch(() => {}); // vuelve de la entrada por redirección

/** Entrar con Google. Si la ventana emergente falla (p. ej. instalada como app), entra por redirección. */
export async function entrar() {
  const proveedor = new GoogleAuthProvider();
  try {
    await signInWithPopup(auth, proveedor);
  } catch (e) {
    if (["auth/popup-blocked", "auth/popup-closed-by-user", "auth/cancelled-popup-request", "auth/operation-not-supported-in-this-environment"].includes(e.code)
      || matchMedia("(display-mode: standalone)").matches) {
      await signInWithRedirect(auth, proveedor);
    } else throw e;
  }
}
export const salir = () => signOut(auth);
export { onAuthStateChanged, doc, onSnapshot, setDoc, updateDoc, deleteField, serverTimestamp };
