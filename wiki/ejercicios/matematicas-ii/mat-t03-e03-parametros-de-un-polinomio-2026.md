---
tags: [matematicas-ii, ejercicio, pau-2026, derivadas]
tipo: ejercicio
fuentes: [raw/pau/matematicas-ii/2026/Examen-Titular-Matematicas-II_Ex.pdf, raw/pau/matematicas-ii/2026/Criterios-Titular-Matematicas-II_Ex.pdf]
fecha_creacion: 2026-12-07
fecha_actualizacion: 2026-12-07
---
# Hallar los parámetros de un polinomio con la derivada y la tangente

**PAU 2026 · Convocatoria extraordinaria · Ejercicio 2 (2,5 puntos)** · Tema: [[mat-t03-derivadas-y-aplicaciones]] · Fuente: [[mat-pau-2026]]

## Enunciado
Se sabe que la función f: ℝ → ℝ definida por f(x) = x³ + ax² + bx + c verifica que: f(1) = 0, x = 0 es un punto crítico de
la función y la recta tangente a su gráfica en x = −1 es paralela a la recta de ecuación y + 3x = 0. Determina a, b y c.

## Resolución
Cada condición del enunciado es una ecuación. Derivada: f′(x) = 3x² + 2ax + b ([[mat-t03-derivadas-y-aplicaciones#2. Reglas de derivación y regla de la cadena|punto 2]]).
1. **f(1) = 0** → 1 + a + b + c = 0.
2. **x = 0 es punto crítico** → f′(0) = 0 → **b = 0** ([[mat-t03-derivadas-y-aplicaciones#6. Monotonía y extremos relativos|punto 6]], [[mat-monotonia-y-extremos]]).
3. **Tangente en x = −1 paralela a y + 3x = 0**: esa recta es y = −3x, de pendiente −3. Paralela = misma pendiente, así que
   f′(−1) = −3 → 3 − 2a + b = −3 → con b = 0, **a = 3** ([[mat-t03-derivadas-y-aplicaciones#4. Recta tangente y recta normal|punto 4]], [[mat-recta-tangente]]).
4. Sustituyendo en la primera: 1 + 3 + 0 + c = 0 → **c = −4**.

**Resultado:** **a = 3, b = 0, c = −4**, es decir, f(x) = x³ + 3x² − 4.
Comprobación: f(1) = 1 + 3 − 4 = 0 ✓ · f′(0) = 0 ✓ · f′(−1) = 3 − 6 = −3 ✓.

## Cuidado
- La pendiente de y + 3x = 0 es **−3**, no 3: despeja y antes de leerla.
- «Punto crítico» significa derivada nula; no hace falta que sea máximo o mínimo.

## Cómo puntúa la PAU
Según los criterios oficiales: hasta 0,5 puntos por la ecuación de f(1) = 0, hasta 0,5 por la de x = 0 punto crítico y hasta
0,75 por aplicar la condición de la recta tangente.

**Comprobación:** recalculado con sympy (sistema de tres ecuaciones y verificación de las tres condiciones).

Volver al tema [[mat-t03-derivadas-y-aplicaciones]] · Otros ejercicios: [[mat-t03-e01-crecimiento-y-curvatura-2024]] · [[mat-t03-e02-extremos-absolutos-a-trozos-2025]] · Más: [[mat-derivada]] · [[mat-optimizacion]].
