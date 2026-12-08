---
tags: [registro]
tipo: registro
fuentes: []
fecha_creacion: 2026-12-03
fecha_actualizacion: 2026-12-03
---
# Registro de ingestas

## 2026-12-03 · Fase 1, esqueleto
- Creados: [[index]], [[hot]] y este registro.
- Movidas a `raw/pau/` las orientaciones 2026-27 de Historia de España y de Lengua Castellana y Literatura II, la copia de la tabla de la Junta y el catálogo de asignaturas.
- Movidos a `raw/matesenaccion/` los conceptos de Matemáticas II traídos de matesenaccion.com.
- La wiki anterior (54 páginas) queda en `wiki-v1/` hasta migrarla.

## 2026-12-03 · Fase 2, fuentes oficiales (primera parte)
- Creadas: [[historia-de-espana]], [[lengua-castellana-y-literatura-ii]], 29 temas de Historia (`temario/historia-de-espana/`) y 23 de Lengua (`temario/lengua-castellana-y-literatura-ii/`), migrados de `wiki-v1/` con la ficha «borrador · iteración 1».
- Fuentes: [[his-orientaciones-2026-2027]], [[len-orientaciones-2026-2027]], [[pau-tabla-junta]], [[pau-catalogo]] y [[matesenaccion-conceptos]].
- Lint: 62 páginas, 0 errores, avisos de densidad de enlaces en los temas.
- No se ha podido descargar nada nuevo: la web de la Junta no responde.

## 2026-12-03 · Fase 2, fuentes oficiales (segunda parte)
- Descargadas (desde otra red: la anterior estaba bloqueada) las orientaciones 2026-2027 de las 16 asignaturas que faltaban y los exámenes de 2024-2026 de las 18.
- Creadas 16 páginas de asignatura y 138 temas esqueleto, repartidos entre 4 subagentes que leyeron cada documento entero.
- Creadas 73 páginas de fuente (orientaciones y exámenes por año), con las erratas encontradas.
- Lint: 286 páginas, 2623 enlaces, 0 errores, 143 avisos.

## 2026-12-03 · Fase 3 (app, sin cambios en la wiki)
- Entrada con Google, progreso por tema y agenda en Firestore (o en el navegador sin sesión), reglas estrictas y PWA instalable con aviso de versión nueva.
- Firestore de Preparación PAU movido de EE. UU. (nam5) a Europa (eur3): base de datos borrada (solo tenía restos de la app anterior) y creada de nuevo, con las reglas publicadas.

## 2026-12-07 · Fase 4 (app, sin cambios en la wiki)
- Plati, la IA de Preparación PAU: modelo gratuito de NVIDIA (Nemotron 3.5 Lightning, sin razonamiento previo), middleware local con la clave en 1Password y Cloudflare Worker que exige sesión de Google. Plan B: buscador local de la wiki.

## 2026-12-07 · Fase 5, primer tema real: derivadas (Matemáticas II)
- Partido el antiguo tema de Análisis en [[mat-t02-limites-y-continuidad]], [[mat-t03-derivadas-y-aplicaciones]] y [[mat-t04-integrales]]; Matemáticas II pasa de 6 a 8 temas (renumerados) y el punto de probabilidad del bloque B pasa a [[mat-t07-probabilidad]].
- [[mat-t03-derivadas-y-aplicaciones]] explicado (10 puntos, borrador, iteración 3), con lo que ha caído en 2024-2026 y dos animaciones (recta-tangente, ventana-optima).
- Creados 8 conceptos (analisis/), 3 ejercicios PAU resueltos y el examen [[mat-2026-titular]] resuelto entero. Todo recalculado con sympy.
- Corregida una fórmula mal leída del texto extraído (2024 titular B: es (x − 1/2)·e^(−x²)): se comprobó en el PDF.
- Lint: 300 páginas, 0 errores.

## 2026-12-08 · Fase 6, publicación
- Publicada la app desde una copia del commit (git archive) en https://cuaderno-pau-2027.web.app, con las reglas de Firestore y el Worker de Plati. El JS servido coincide con el compilado.
- Manual de una página para alumnos en `MANUAL.md`.
