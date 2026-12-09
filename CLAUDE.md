# Preparación PAU 2027

App para preparar la PAU de Andalucía (junio de 2027): temario explicado, exámenes resueltos, una wiki de conceptos
enlazados, agenda, progreso y un bot de ayuda. Se construye siguiendo el encargo de [PROMPT.md](PROMPT.md), por fases.

**Escribe siempre en español**: código comentado, textos, commits y páginas. Si delegas en subagentes, diles
literalmente «Escribe todo en español».

## Principios (mandan sobre todo lo demás)
1. **Las fuentes son sagradas.** `raw/` nunca se edita; todo lo demás se deriva de ahí.
2. **No inventes el temario.** Lo que entra en la PAU sale de las orientaciones oficiales (`raw/pau/`). Si algo no está, «pendiente de verificar».
3. **Recalcula todo.** Ningún resultado se copia sin comprobarlo. Las erratas se anotan en la página de la fuente.
4. **Explica para que se entienda**: intuición → fórmula → ejemplo resuelto → errores típicos → preguntas de comprobación.
5. **Las claves nunca llegan al navegador** ni al repositorio (`.env*` está en `.gitignore`). Los secretos se guardan en 1Password.
6. **Lee de verdad los documentos con imágenes**, página a página.
7. **Nada de datos personales** de nadie en la app ni en el repositorio.
8. Trabaja **por fases**: al acabar cada una, enséñala (captura en escritorio y en móvil) y para hasta que se valide.

## Estructura
```
raw/                 fuentes originales, inmutables
  pau/<asignatura>/  orientaciones oficiales y exámenes PAU (scraping de la web de la Junta)
  pau/catalogo.json  itinerarios y asignaturas, generado por scripts/scraping-examenes.mjs
  pau/tabla-junta.html  copia local de la tabla oficial (por si la web no responde)
  matesenaccion/     conceptos de Matemáticas II traídos de matesenaccion.com
  inbox/ apuntes/ ejercicios/
wiki/                la base de conocimiento (se puede abrir con Obsidian)
  index.md · hot.md · log.md
  fuentes/ asignaturas/ temario/<asig>/ ejercicios/<asig>/ examenes/<asig>/ conceptos/<asig>/<bloque>/
scripts/             scraping de la web oficial y de matesenaccion.com
app/                 la web: React 18 + Vite + Firebase (Auth con Google y Firestore) + PWA
  bot/               el bot «Plati»: nucleo.js (prompt, límites y llamada a NVIDIA), worker.js (Cloudflare Worker), wrangler.toml
  src/componentes/Bot.jsx · src/domain/buscador.js   chat flotante y buscador local (plan B)
  src/domain/firebase.js, usuario.js, contexto.jsx   sesión y tus datos (progreso y agenda)
  src/domain/        datos, rutas y la lectura de la wiki (wiki.js)
  src/secciones/     Portada, Temario, Exámenes, Wiki, Agenda, Progreso
  src/styles.css     todos los estilos (variables, claro/oscuro, móvil primero)
firestore.rules      cada usuario solo lee y escribe usuarios/{uid}; todo lo demás, cerrado
.claude/launch.json  servidor de desarrollo
```

## La wiki (patrón LLM Wiki de Karpathy)
- Se **compila una vez** a partir de `raw/` y se reutiliza todo el curso.
- Archivos en kebab-case y sin tildes; nombres únicos en toda la wiki.
- Frontmatter YAML con exactamente 5 campos: `tags`, `tipo`, `fuentes`, `fecha_creacion`, `fecha_actualizacion`.
- Enlaces con `[[nombre]]`, `[[nombre|texto]]` o `[[nombre#Sección|texto]]`. Mínimo 8 por página y 5 entrantes en las páginas temáticas.
- Temas: `## N. Título` por punto, con la ficha `> **Explicación:** esqueleto | borrador | validado · **Iteración:** N` y las secciones finales que pide PROMPT.md.
- Cada ingesta se registra en `log.md`; `hot.md` dice en qué punto estamos.
- La app lee `wiki/**/*.md` directamente con `import.meta.glob` (`app/src/domain/wiki.js`): no hay que compilar nada aparte.

## Cómo se trabaja
- Desarrollo: `npm --prefix app run dev` → http://localhost:5174. Sin `app/.env` arranca en **modo local** (tus datos en localStorage); con él, conecta con Firebase (copia `app/.env.example`).
- Probar la PWA (service worker): `npm --prefix app run build && npm --prefix app run preview -- --port 4174`.
- Iconos de la PWA: se generan desde `app/public/icono.svg` con `npm --prefix app run iconos`.
- Compilar: `npm --prefix app run build` (tiene que acabar sin errores antes de dar algo por terminado).
- Lint de la wiki: `python3 .claude/skills/ingesta-wiki/lint.py` (0 errores antes de dar algo por terminado; informa de las cifras).
- Descargar fuentes oficiales: `node scripts/scraping-examenes.mjs` (despacio, con reintentos y copia local; reintenta solo lo que falta).
- Bot en local: `NVIDIA_API_KEY` en el entorno (mejor con 1Password: `op run --env-file=app/bot/.env.op -- npm --prefix app run dev`). Sin clave, el bot pasa al buscador local.
- Bot en producción: Worker `cuaderno-pau-bot` en Cloudflare (https://cuaderno-pau-bot.hermanito.workers.dev). Desplegar: `cd app/bot && npx wrangler deploy`. Clave como secreto, leída de 1Password y comprobada antes de subirla (si `op` falla, wrangler sube un secreto vacío). `VITE_BOT_URL` va en `app/.env.production`, que solo usa el build.
- Publicar: skill `publicar` (despliega desde una copia del commit; etiquetas `desplegado-hosting` y `desplegado-reglas`). Proyecto `cuaderno-pau-2027`, sirve `app/dist` en dos sitios: `preparacion-pau-2027` (la dirección buena) y `cuaderno-pau-2027` (la antigua).

## Fases (PROMPT.md §8)
1. Esqueleto ✔
2. Fuentes oficiales y una página por asignatura ✔ (18 asignaturas, 190 temas)
3. Firebase + Auth + reglas + PWA ✔ (entrada con Google probada; falta ver el progreso guardado en Firestore)
4. Bot «Plati» con NVIDIA (middleware local + Cloudflare Worker) ✔ (probado con sesión de Google)
5. Primer tema real ✔ (Matemáticas II · derivadas, en borrador hasta que lo revise un profesor)
6. Publicar ✔ (https://preparacion-pau-2027.web.app, y la antigua https://cuaderno-pau-2027.web.app sigue funcionando · manual para alumnos en MANUAL.md)

A partir de aquí: ingesta tema a tema con la skill `ingesta-wiki` y publicación con la skill `publicar`.
