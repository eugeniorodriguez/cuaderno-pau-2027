# App de la charla · IES Alguadaíra 2026

Esta app se construye **en directo** durante una charla para alumnos de 2º de Bachillerato (17–18 años).
Los alumnos la usan desde el móvil mientras ven en el proyector cómo Claude la amplía.

## Reglas importantes
- **Todo anónimo.** Nunca pidas nombres, correos, fotos ni ningún dato personal.
- **Moderación.** Cualquier texto escrito por alumnos que se muestre a los demás o en el proyector debe quedar pendiente hasta que el admin lo apruebe en /admin.
- **Cambios pequeños y rápidos.** Estamos en directo: prioriza que funcione a la primera. No reestructures lo que ya existe.
- Interfaz y textos en **español**, pensada primero para **móvil**.
- Comprueba que no hay errores antes de decir que está listo.

## Estructura
- `public/index.html` + `js/alumno.js`: vista del móvil.
- `public/presentar.html` + `js/presentar.js`: el proyector (diapositivas de `js/slides.js`).
- `public/admin.html` + `js/admin.js`: panel del presentador (control, notas, moderación).
- `js/firebase.js`: conexión. **Importa siempre de aquí** (reexporta todo Firestore, más `db`, `auth`).
- `js/estado.js`: utilidades (`esc()` para escapar HTML: úsalo SIEMPRE con texto de alumnos).
- `firestore.rules`: reglas de seguridad. Cada colección nueva necesita sus reglas (hay un hueco marcado al final).

## Cómo se añade una funcionalidad: un módulo
1. Crea `public/js/modulos/<id>.js` con `export default { id, titulo, alumno(el, ctx), proyector?(el, ctx), admin?(el, ctx) }`.
   - `ctx = { uid, codigo, esAdmin }`. Los alumnos ya han entrado de forma anónima (`uid`).
   - `proyector` puede devolver una función para dejar de escuchar Firestore.
2. Regístralo en `public/js/modulos/index.js`.
3. Si hay una diapositiva `{ tipo: "modulo", modulo: "<id>" }` en `slides.js`, el proyector mostrará `proyector()` ahí.
4. Añade sus reglas en `firestore.rules`. Un admin se reconoce con `esAdmin()`.
5. Publica con `firebase deploy` y pulsa "Recargar móviles" en /admin.

Estilos: usa las clases que ya existen en `css/estilo.css` (`tarjeta`, `opciones`, `fila`, `suave`, `nota-grande`…).

## La wiki de conceptos (patrón LLM Wiki de Karpathy)
- Fuentes en bruto: `public/examenes/<asignatura>/` (orientaciones oficiales y exámenes PAU 2024-2026).
- Wiki compilada: `wiki/<asignatura>/<id-concepto>.md`, con cabecera `titulo`, `bloque`, `orden`, `descripcion`, `fuente`.
  Los enlaces entre conceptos se escriben `[[id-concepto]]` o `[[id|texto]]`. Mira `wiki/historia-de-espana/` como ejemplo.
- **No inventes el temario:** los conceptos y su orden salen de las orientaciones oficiales. Cita en «Cómo cae en la PAU» preguntas reales.
- Compila con `node scripts/compilar-wiki.mjs` (comprueba los enlaces y genera `public/datos/wiki.json`). La app lo muestra sola.

## Probar en local
`firebase emulators:start --project demo` (necesita Java) y abrir http://127.0.0.1:5050.
