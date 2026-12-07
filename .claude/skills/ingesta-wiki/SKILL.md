---
name: ingesta-wiki
description: Ingesta de material en la wiki de Preparación PAU 2027. Úsala cuando digan «procesa», «he subido apuntes», «añade a la wiki», «ingesta», «mete este tema» o dejen archivos en raw/inbox/.
---

# Ingesta en la wiki (patrón LLM Wiki de Karpathy)

Escribe todo en español. Lee antes `CLAUDE.md` y `PROMPT.md` §0 y §3. Las fuentes de `raw/` **nunca se editan**.

## Pasos
1. **Archiva lo de `raw/inbox/`**: muévelo a `raw/apuntes/<asig>/`, `raw/ejercicios/<asig>/` o `raw/pau/<asig>/` con nombre en kebab-case sin tildes.
2. **Lee cada fuente entera**, también las páginas que son imagen (abre el PDF con Read, página a página). El texto de `pdftotext` no basta cuando hay fórmulas, matrices o tablas.
3. **Página de fuente** en `wiki/fuentes/<cod>-<nombre>.md` (tipo `fuente`, el archivo en `fuentes:`), con las **erratas** encontradas y su corrección.
4. **Conceptos** en `wiki/conceptos/<asig>/<bloque>/<cod>-<concepto>.md` (Qué es · Ejemplo · Cuidado · Dónde se usa · Conceptos relacionados) y **patrones** de problema en `wiki/problemas/<asig>/<bloque>/`.
5. **Actualiza el tema** (`wiki/temario/<asig>/`): cada punto `## N. Título` con la idea · lo que hay que saber (orientaciones, literal) · ejemplo **recalculado** · cuidado; y «Lo imprescindible», «Cómo cae en la PAU» (preguntas reales con año), «Ejercicios», «Dudas abiertas» y «Registro de iteraciones». Sube la iteración en la ficha. Solo un profesor la marca como `validado`.
6. **Recalcula todo** lo numérico con sympy (venv en el scratchpad: `python3 -m venv … && pip install sympy`). Nada se copia sin comprobar.
7. **Actualiza** la página de la asignatura, `index.md`, `hot.md` y `log.md` (fecha, páginas creadas y actualizadas, lo que se extrajo).
8. **Lint**: `python3 .claude/skills/ingesta-wiki/lint.py` desde la raíz. 0 errores. Informa de las cifras (páginas, enlaces, avisos).
9. Termina con **3-5 preguntas de comprobación** sobre lo ingerido.

## Convenciones (las comprueba lint.py)
- Frontmatter con exactamente `tags`, `tipo`, `fuentes`, `fecha_creacion`, `fecha_actualizacion`.
- Nombres únicos en toda la wiki, con el prefijo de 3 letras de la asignatura (mat, his, qui…).
- Mínimo 8 enlaces `[[…]]` por página temática y 5 entrantes. Enlaces a secciones: `[[tema#3. Título|punto 3]]`.
- Animaciones: un bloque de código de lenguaje `anim` con el nombre (ver la skill `animaciones`).
