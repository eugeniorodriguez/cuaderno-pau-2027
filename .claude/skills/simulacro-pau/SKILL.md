---
name: simulacro-pau
description: Prepara un simulacro de examen con el formato real de la PAU. Úsala cuando digan «hazme un simulacro de X», «examen de prueba», «ponme un examen tipo PAU».
---

# Simulacro PAU

1. Lee el formato oficial en `wiki/asignaturas/<asig>.md` («Cómo es el examen») y el modelo 2026-27 de las orientaciones.
2. Monta un examen con **la misma estructura** (número de preguntas, opcionalidad, puntos, duración), sacando las preguntas del temario de la wiki y del estilo de los exámenes de `raw/pau/<asig>/`. No copies un examen oficial entero: mezcla y varía datos.
3. Entrega dos partes: el **enunciado** (para hacerlo cronometrado) y, aparte, la **solución recalculada con sympy** y los **criterios de corrección** por apartado.
4. Si el alumno lo hace y te pasa sus respuestas, corrígelo con la skill `resolver-ejercicio` y dile qué temas repasar (con enlaces).
