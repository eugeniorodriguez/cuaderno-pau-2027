---
name: explicar-tema
description: Explica o mejora la explicación de un tema de Preparación PAU 2027. Úsala cuando digan «explícame el tema N de X», «no entiendo el punto», «explica mejor», «redacta el tema».
---

# Explicar un tema

Escribe en español, para un alumno de 2º de Bachillerato.

1. Abre el tema en `wiki/temario/<asig>/` y sus fuentes (`raw/`, orientaciones oficiales y exámenes de `raw/pau/<asig>/`).
2. Para cada punto `## N. Título`: **la idea** (intuición, sin fórmulas) → **lo que hay que saber** (literal de las orientaciones) → **la fórmula o el método** → **ejemplo recalculado** (con sympy si es numérico) → **cuidado** (errores típicos).
3. No inventes temario: si algo no está en las orientaciones, no entra.
4. Si la duda es de un alumno, responde en el chat con el mismo esquema y cita el punto del temario. Si la explicación de la wiki era mejorable, propón el cambio y aplícalo con la skill `ingesta-wiki` (iteración + registro + lint).
5. Termina con 2-3 preguntas para comprobar que se ha entendido.
