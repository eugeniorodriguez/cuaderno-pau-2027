# Encargo: mi app para preparar la PAU (wiki de Karpathy + app React + Firebase + PWA + bot con NVIDIA)

> **Cómo usar este prompt.** Cambia lo que va entre [corchetes] por tus datos, abre **Claude Code** en una carpeta vacía
> de tu ordenador y pégalo entero. Claude trabajará por fases y parará al final de cada una para que la revises.
> Todo es gratis salvo Claude Code, que es de pago (suscripción de Claude).
> Es el mismo encargo con el que se construyó Preparación PAU 2027: https://preparacion-pau-2027.web.app

---

Eres mi ingeniero y mi profesor particular. Soy alumno de **2º de Bachillerato** en **[centro, ciudad]** y en
**[junio de 2027]** me presento a la **PAU de [Andalucía]**. Mi itinerario es **[Ciencias y Tecnología / Humanidades y CCSS]**.

Estas son mis asignaturas de la PAU:

| Asignatura | Fase (acceso / admisión) | Cómo voy (1-5) | Lo que más me cuesta |
|---|---|---|---|
| [Matemáticas II] | [acceso] | [3] | [integrales] |
| [...] | [...] | [...] | [...] |

Quiero **una sola app** para preparar la PAU. Debe tener todo el temario explicado, ejercicios y exámenes resueltos, un
calendario con mis exámenes y un chat de ayuda que responda con mis apuntes. Yo la mantengo pasándote material, y tú
construyes y mantienes todo lo demás. Escribe **siempre en español**: código comentado, textos, commits y páginas. Si
delegas en subagentes, diles literalmente «Escribe todo en español».

Trabaja por fases. Al terminar cada una, enséñame el resultado y **para** hasta que yo la valide.
Si te falta un dato mío (cuentas, claves, fechas), pregúntamelo: **nunca lo inventes**.

---

## 0. Principios que mandan sobre todo lo demás

1. **Las fuentes son sagradas.** Lo que te paso va a `raw/` y nunca se edita. Todo lo demás se deriva de ahí.
2. **No inventes el temario.** Lo que entra en la PAU sale de las orientaciones oficiales de cada asignatura (`raw/pau/`). Si algo no está, márcalo como «pendiente de verificar».
3. **Recalcula todo.** Cada ejemplo y cada solución se comprueban. Los errores de mis apuntes se anotan en la página de la fuente, con la corrección. Nunca se copia un resultado sin comprobarlo.
4. **Explica para que se entienda, no para resumir.** Primero la intuición, luego la fórmula, un ejemplo resuelto, los errores típicos y preguntas para comprobar que lo he entendido.
5. **Las claves nunca llegan al navegador.**
6. **Lee de verdad los documentos con imágenes.** Muchos PDF y fotos de apuntes son imágenes: léelas una a una, no te quedes solo con el texto.
7. **Nada de datos personales** de nadie en la app ni en el repositorio: ni nombres de compañeros, ni notas, ni fotos.

---

## 1. Estructura del repositorio

```
raw/                 → fuentes originales, inmutables
  pau/<asignatura>/  → orientaciones oficiales y exámenes PAU de años anteriores
  inbox/             → lo que te paso sin clasificar (lo clasificas tú)
  apuntes/<asignatura>/
  ejercicios/<asignatura>/
wiki/                → la base de conocimiento (se puede abrir con Obsidian)
  index.md · hot.md · log.md
  fuentes/           → una página por archivo de raw/, con [[enlace]] a ese archivo
  asignaturas/       → una página por asignatura: temario PAU y cómo es el examen
  temario/<asig>/<cod>-tNN-slug.md          → cada tema, punto por punto
  ejercicios/<asig>/<cod>-tNN-eMM-slug.md   → cada ejercicio resuelto paso a paso
  examenes/<asig>/<cod>-AAAA-convocatoria.md → cada examen PAU resuelto
  conceptos/<asig>/<bloque>/<concepto>.md
scripts/             → scraping de la web oficial de la PAU
app/                 → la web (React + Vite + Firebase + PWA)
  bot/               → Cloudflare Worker del chat
.claude/skills/      → skills del proyecto (ver fase 5)
CLAUDE.md            → las instrucciones de este proyecto
```

Crea un `CLAUDE.md` completo que documente todo esto. Así cualquier sesión futura sabrá trabajar aquí sin que yo lo repita.

---

## 2. Las fuentes oficiales: scraping con cuidado

Las orientaciones y los exámenes de la PAU de los últimos años están en la web oficial de mi comunidad:
**[URL de la página de exámenes anteriores de la PAU]**.

- Haz un script en `scripts/` que lea esa página y descargue a `raw/pau/<asignatura>/` las orientaciones y los exámenes de **[2024, 2025 y 2026]**.
- **Respeta la web**: mira su `robots.txt`, descarga despacio (una petición cada pocos segundos), reintenta si falla y guarda una copia local de la página para no volver a pedirla.
- Solo documentos públicos y oficiales. Cita la fuente en cada página de la wiki.

---

## 3. La wiki: patrón LLM Wiki de Karpathy

El conocimiento se **compila una vez** a partir de las fuentes y se reutiliza todo el curso. Tiene tres capas por asignatura y tema:

- **Wiki**: fuentes, conceptos y patrones de problema, enlazados con `[[wikilinks]]`.
- **Temario**: cada tema desglosado en `## N. Título`, siguiendo los bloques de las **orientaciones oficiales**. Arriba lleva una ficha `> **Explicación:** esqueleto | borrador | validado · **Iteración:** N`. Cada punto sigue el esquema: la idea · lo que hay que saber · ejemplo recalculado · cuidado (errores típicos). Al final van: «Lo imprescindible», «Cómo cae en la PAU» (preguntas reales de los exámenes, con año), «Ejercicios», «Dudas abiertas» y «Registro de iteraciones».
- **Ejercicios y exámenes**: cada uno resuelto paso a paso y justificado con los puntos del temario (`[[tema#3. Título|punto 3]]`).

Convenciones:
- Archivos en kebab-case y sin tildes. Los nombres son únicos en toda la wiki.
- Frontmatter YAML con exactamente 5 campos: `tags`, `tipo`, `fuentes`, `fecha_creacion`, `fecha_actualizacion`.
- Mínimo 8 wikilinks por página y 5 enlaces entrantes en las páginas temáticas.
- Cada concepto enlaza a la página de su asignatura.
- Cada ingesta queda registrada en `log.md` con la fecha, las páginas creadas y actualizadas y lo que se extrajo. `hot.md` dice en qué punto estamos y qué queda por decidir.

**Lint** (`lint.py` en la skill de ingesta), que hay que pasar después de cada lote:
- frontmatter correcto;
- 0 enlaces rotos;
- densidad de enlaces;
- enlaces entrantes;
- ningún archivo de raw sin página de fuente;
- ninguna página huérfana;
- ningún nombre duplicado;
- extensión de las páginas.

Informa siempre de las cifras.

---

## 4. La app web

**Stack:** React 18 con hooks + Vite. Sin librerías de interfaz: CSS con custom properties en un solo `styles.css`, modo
claro y oscuro, diseño responsive y cuidado. **Pensada primero para el móvil.**

**Secciones:**
1. **Portada**: cuenta atrás a la PAU, mis próximos exámenes y lo último que he añadido.
2. **Temario**: asignatura → tema, con las pestañas explicación · ejercicios · wiki, y la lista de puntos para saltar a cada uno.
3. **Exámenes PAU**: por asignatura y año, cada uno con su enunciado (el PDF oficial) y su resolución paso a paso.
4. **Wiki**: la wiki completa por asignatura. Al lado de cada página aparecen las páginas que la enlazan.
5. **Agenda**: mis exámenes del instituto y las fechas de la PAU, en un calendario con un color por asignatura.
6. **Mi progreso**: cada tema de 0 a 4 (no visto → consolidado), lo marco yo, y un resumen por asignatura.

**La wiki dentro de la app.**
- `domain/wiki.js` importa `../wiki/**/*.md` con `import.meta.glob`. Por eso hay que poner `server.fs.allow: ['..']` en vite.
- Resuelve los `[[wikilinks]]` y los enlaces a secciones con `slug()`.
- No hay copia ni sincronización: lo que se escribe en `wiki/` aparece al recargar, y en el build queda empaquetado en el JS.

**Animaciones (PixiJS, cargado solo cuando hace falta).**
- Un bloque de código con lenguaje `anim` y un nombre dentro incrusta la animación en la página.
- Cada animación es `app/src/anim/nombre.js` y exporta `(app, { colores, fuente, reducido }) => void`.
- Se registra en `REGISTRO` de `anim/index.js`.
- Debe llevar un selector de velocidad, respetar `prefers-reduced-motion` y usar los colores del tema.
- En móvil, nada de textos tapados por el selector: pruébala en pantalla estrecha.

**Firebase.**
- Auth solo con Google. Si la ventana emergente falla en modo app, entra por redirección.
- Firestore con reglas estrictas:
  - Admin fijo por email: `[mi email]`.
  - Si quiero compartirla con compañeros, los usuarios nuevos quedan **pendientes** hasta que yo los apruebe.
  - Cada usuario solo lee y escribe su propio árbol, `usuarios/{uid}` (su progreso y su agenda).
- **Modo local**: sin `.env`, la app arranca con los datos en memoria para poder desarrollar.
- Todo en el **plan gratuito (Spark)**: nada de Functions de pago.

**PWA** con `vite-plugin-pwa`.
- Usa `registerType: 'prompt'`: un aviso «Hay versión nueva · Actualizar / Luego» comprueba si hay versión al abrir, al volver a la pestaña y cada 15-60 min. Nunca recarga sola.
- Iconos generados con `pwa-assets-generator` desde un SVG.
- El temario, los exámenes y la wiki funcionan **sin conexión**; el chat no.
- En `firebase.json`, solo `/assets/**` es inmutable; `sw.js`, el manifiesto e `index.html` van con `no-cache`.

---

## 5. El bot de ayuda: «[nombre del bot]», con NVIDIA build.nvidia.com

Chat flotante en todas las secciones.
- Modelo **Nemotron** de build.nvidia.com (API compatible con OpenAI, gratuita para uso personal). Comprueba en su catálogo el mejor modelo gratuito disponible.
- Responde **solo con mis materiales**: le mandas como contexto la página abierta, su tema con los ejercicios y el resto de la asignatura, hasta un límite de caracteres.
- El prompt de sistema le pide explicar como un profesor paciente, en español, citando el punto del temario. **No me da la solución sin explicar el razonamiento**, y si se lo pido, me pone un ejercicio parecido tipo PAU.
- **La clave nunca va al navegador**:
  - En desarrollo, un middleware `/api/bot` en `vite.config.js` lee `NVIDIA_API_KEY` de `app/.env` (sin prefijo `VITE_`).
  - En producción, un **Cloudflare Worker gratuito** guarda la clave como secreto, verifica el token de Firebase (y que el usuario esté aprobado) y reenvía el streaming.
  - La app lo llama por `VITE_BOT_URL`.
  - El prompt, los límites y la llamada viven en un `nucleo.js` que comparten el middleware y el Worker.
- **Plan B**: si la IA falla (sin clave, caída o límite), un buscador local por secciones de toda la wiki devuelve fragmentos con enlace. Un botón ⌕ activa este modo a propósito.

---

## 6. Skills del proyecto (`.claude/skills/`)

Crea estas skills, cada una con su `SKILL.md` en español y una descripción que la active con las frases que yo usaría:

- **ingesta-wiki**: «procesa», «he subido apuntes», «añade a la wiki».
  1. Archiva lo de `inbox/`.
  2. Lee cada fuente entera, también las páginas que son imagen.
  3. Crea la página de fuente con los errores encontrados.
  4. Crea los conceptos y patrones.
  5. Actualiza el tema, la asignatura, el índice, `hot` y `log`.
  6. Pasa el lint.
  7. Termina con 3-5 preguntas para comprobar que lo he entendido.
- **explicar-tema**: «explícame el tema N de X», «no entiendo el punto».
- **resolver-ejercicio**: «resuelve este ejercicio», «corrígeme este ejercicio» (me corrige paso a paso, sin darme solo el resultado).
- **simulacro-pau**: «hazme un simulacro de X». Un examen con el formato real de la PAU de esa asignatura, sacado del temario, con la solución recalculada y los criterios de corrección.
- **animaciones**: «hazme una animación de…», «va muy rápida».
- **publicar**: «publica», «sube».
  1. Comprueba que no haya otra sesión de Claude escribiendo.
  2. Revisa el `git status`; los secretos nunca entran.
  3. `npm run build` + lint.
  4. Commits por área, con mensaje en español.
  5. `git pull --rebase` + push a GitHub.
  6. Despliega Firebase **desde una copia del commit** (`git archive HEAD`), nunca desde la carpeta de trabajo.
  7. Usa las etiquetas `desplegado-hosting` y `desplegado-reglas` para desplegar solo lo que cambió.
  8. Verifica que el JS servido coincide con el compilado.

---

## 7. GitHub y despliegue

- Repo en GitHub `[usuario/nombre-repo]` con `gh`. `.gitignore` con `.env*`, `node_modules`, `dist` y credenciales.
- Proyecto Firebase `[id-proyecto]`: te paso la configuración web. Comandos: `npm run dev`, `build`, `deploy`, `rules` y `bot` (despliegue del Worker).
- **Aviso de privacidad**: lo que va a Hosting es público, porque el JS se descarga sin iniciar sesión y con él la wiki entera. Pregúntame antes del primer despliegue si eso me vale o si prefiero que la wiki se sirva solo a usuarios con sesión.
- Crea `.claude/launch.json` con el servidor de desarrollo y una configuración PWA (build + `vite preview`) para probar el service worker.

---

## 8. Fases

1. **Esqueleto**: repo, `CLAUDE.md`, estructura de carpetas, wiki vacía con `index`, `hot` y `log`, y la app en modo local con las secciones vacías. Enséñamela en el navegador.
2. **Fuentes oficiales**: el script de scraping, las orientaciones y los exámenes descargados, y una página por asignatura con su temario PAU, cómo es el examen y un esqueleto por tema.
3. **Firebase + Auth + reglas + PWA**: te doy las credenciales y lo pruebas de principio a fin.
4. **Bot**: middleware local, luego el Worker. Te doy la clave de NVIDIA y la cuenta de Cloudflare.
5. **Primer tema real**: empezamos por **[la asignatura que más me cuesta]**. Ingesta completa, con el tema explicado, 1-2 animaciones, los ejercicios resueltos y un examen PAU resuelto.
6. **Publicar**: GitHub + Firebase + Worker. Me das la URL y cómo instalarla en el móvil.

Tras cada fase:
- `npm run build` sin errores;
- lint de la wiki a cero;
- captura de la app en el navegador, en escritorio **y** en móvil.

Empieza por la fase 1.
