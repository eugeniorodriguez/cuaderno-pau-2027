---
tags: [registro]
tipo: registro
fuentes: []
fecha_creacion: 2026-12-03
fecha_actualizacion: 2026-12-08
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

## 2026-12-08 · Plan B del directo: ADN, genomas y replicación (Biología)
- Rama `plan-b-biologia-replicacion` (sin fusionar con `main`).
- Leídos página a página las orientaciones (bloque B, modelo y criterios) y los exámenes y criterios de Biología 2024-2026; localizadas todas las preguntas de ADN, genoma y replicación.
- Actualizado: [[bio-t05-adn-genomas-y-replicacion]] (iteración 2, borrador): los 4 bloques de saberes en 9 puntos (idea, orientaciones literales, explicación, ejemplo y cuidado), lo imprescindible, lo que ha caído en 2024-2026, dudas abiertas y 5 preguntas de comprobación.
- Creados 3 ejercicios resueltos: [[bio-t05-e01-replicacion-en-una-bacteria-2026]], [[bio-t05-e02-horquilla-de-replicacion-2024]] y [[bio-t05-e03-reglas-de-chargaff-2024]].
- Creados 7 conceptos (`conceptos/biologia/genetica-molecular/`): [[bio-replicacion-semiconservativa]], [[bio-horquilla-de-replicacion]], [[bio-fragmentos-de-okazaki]], [[bio-enzimas-de-la-replicacion]], [[bio-reglas-de-chargaff]], [[bio-gen-y-alelo]] y [[bio-genoma-procariota-y-eucariota]].
- Actualizadas las fuentes [[bio-pau-2024]], [[bio-pau-2025]], [[bio-pau-2026]] y [[bio-orientaciones-2026-2027]] (el ejercicio 1 del modelo salió idéntico en la ordinaria de 2026), [[biologia]], [[index]] y [[hot]].
- Comprobados los porcentajes de Chargaff y la cadena complementaria de 2026; sin erratas nuevas en las preguntas usadas.
