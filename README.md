# Cuaderno PAU 2027

App para preparar la PAU de Andalucía (junio de 2027), construida en directo con alumnos de 2º de Bachillerato
del IES Alguadaíra el 18 de diciembre de 2026.

- **Conceptos** de cada asignatura, enlazados, con explicación y animación (Matemáticas: [matesenaccion.com](https://matesenaccion.com)).
- **Exámenes PAU 2024, 2025 y 2026** de las asignaturas de Ciencias y Tecnología y de Humanidades y Ciencias Sociales.
  Fuente: [web oficial de la Junta de Andalucía](https://www.juntadeandalucia.es/economiaconocimientoempresasyuniversidad/sguit/g_b_examenes_anteriores.php). Los derechos de los exámenes son de sus autores; aquí solo se recopilan para estudiar.
- **Pregúntale a Claude** en cada concepto (solo durante la charla).

Hecho con Claude Desktop (de pago). El código y el contenido de este repositorio son gratuitos.

## Cómo está hecho
- `scripts/scraping-examenes.mjs`: lee la tabla oficial de la Junta y descarga los exámenes (despacio, con reintentos y una copia local de la tabla).
- `scripts/conceptos-matesenaccion.mjs`: trae los conceptos de Matemáticas de matesenaccion.com.
- `wiki/`: la wiki del resto de asignaturas, una página Markdown por concepto, redactada con Claude a partir de las orientaciones oficiales (patrón *LLM Wiki* de Andrej Karpathy). `scripts/compilar-wiki.mjs` la compila para la app.
- `public/`: la app (HTML + JavaScript sin compilación) sobre Firebase Hosting y Firestore.

---

# Para el presentador

La presentación ES la app: el proyector, los móviles de los alumnos y tu panel están sincronizados con Firebase.

| Ruta | Quién | Qué |
|---|---|---|
| `/` | Alumnos (QR) | Lo que hay en pantalla, encuestas, el juego y los módulos construidos en directo |
| `/presentar` | Proyector | Diapositivas. Con sesión de admin: → / ← / mando / espacio para avanzar, `f` pantalla completa |
| `/admin` | Tú (portátil o móvil) | Control, notas de cada diapositiva, juego del corrector, moderación, "Recargar móviles" |

## Ensayar en local
```bash
export JAVA_HOME=$(brew --prefix openjdk@21)/libexec/openjdk.jdk/Contents/Home
firebase emulators:start --project demo   # el proyecto de prueba, nunca el real
```
Abre http://127.0.0.1:5050/admin (entrar con Google del emulador), http://127.0.0.1:5050/presentar y, como "alumno", http://localhost:5050 (otro origen = otro usuario).
Para hacerte admin en el emulador: en http://127.0.0.1:4000/firestore crea `admins/<tu uid>` (el uid sale en /admin).

## Publicar
El proyecto real es `cuaderno-pau-2027` (https://cuaderno-pau-2027.web.app), con Firestore y Authentication (Anónimo + Google) ya activados.
- `firebase deploy` publica la app y las reglas.
- Para ser admin: entra en `/admin` con tu cuenta de Google y crea en la consola de Firestore el documento `admins/<tu uid>` (el uid sale en /admin).

## Juego del prompt corrector
- El prompt corrector y la tarea están en `public/js/slides.js` (`PROMPT_CORRECTOR`, `TAREA_JUEGO`).
- La corrección se hace **con Claude Desktop, sin API**: en /admin, "1 · Copiar pendientes para Claude" copia el prompt corrector con todos los prompts; lo pegas en Claude Desktop, copias su respuesta (un JSON) y la pegas en /admin → "Poner las notas".
- Opcional: con una clave de la API de Claude (en el desplegable "Con clave de la API") corrige solo y se activa "Pregúntale a Claude". La clave solo vive en esa pestaña; no se guarda en Firebase.

## Puntos de control (plan B en directo)
`git tag` muestra los puntos de control. Si algo falla en directo: `git checkout <tag> && firebase deploy`, y luego "Recargar móviles".

## Después de la charla
Bloquea Firestore (`allow read, write: if false;`), haz `firebase deploy --only firestore:rules` y borra los datos.
