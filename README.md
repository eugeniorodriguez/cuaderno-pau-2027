# App de la charla Alguadaíra 2026

La presentación ES la app: el proyector, los móviles de los alumnos y tu panel están sincronizados con Firebase.

| Ruta | Quién | Qué |
|---|---|---|
| `/` | Alumnos (QR) | Lo que hay en pantalla, encuestas, el juego y los módulos construidos en directo |
| `/presentar` | Proyector | Diapositivas. Con sesión de admin: → / ← / mando / espacio para avanzar, `f` pantalla completa |
| `/admin` | Tú (portátil o móvil) | Control, notas de cada diapositiva, juego del corrector, moderación, "Recargar móviles" |

## Ensayar en local
```bash
export JAVA_HOME=$(brew --prefix openjdk@21)/libexec/openjdk.jdk/Contents/Home
firebase emulators:start
```
Abre http://127.0.0.1:5050/admin (entrar con Google del emulador), http://127.0.0.1:5050/presentar y, como "alumno", http://localhost:5050 (otro origen = otro usuario).
Para hacerte admin en el emulador: en http://127.0.0.1:4000/firestore crea `admins/<tu uid>` (el uid sale en /admin).

## Publicar de verdad (una vez)
1. Crear el proyecto en Firebase y activar **Firestore** y **Authentication → Anónimo + Google**.
2. `firebase use --add` y elegir el proyecto.
3. `firebase deploy`
4. Entrar en `/admin` con tu cuenta de Google y crear en Firestore el documento `admins/<tu uid>`.

## Juego del prompt corrector
- El prompt corrector y la tarea están en `public/js/slides.js` (`PROMPT_CORRECTOR`, `TAREA_JUEGO`).
- La corrección la hace Claude desde **tu navegador** en /admin: pega allí la clave de la API (sácala de 1Password). No se publica ni se guarda en Firebase; solo vive en esa pestaña.
- Marca "Corregir automáticamente" para que corrija cada prompt según llega.

## Puntos de control (plan B en directo)
`git tag` muestra los puntos de control. Si algo falla en directo: `git checkout <tag> && firebase deploy`, y luego "Recargar móviles".

## Después de la charla
Bloquea Firestore (`allow read, write: if false;`), haz `firebase deploy --only firestore:rules` y borra los datos.
