---
tags: [matematicas-ii, ejercicio, pau-2025, derivadas]
tipo: ejercicio
fuentes: [raw/pau/matematicas-ii/2025/Examen_Suplente2-A_Matematicas-II.pdf, raw/pau/matematicas-ii/2025/Criterios_Suplente2-A_Matematicas-II.pdf]
fecha_creacion: 2026-12-07
fecha_actualizacion: 2026-12-07
---
# Derivabilidad a trozos y extremos absolutos

**PAU 2025 · Suplente 2 A · Ejercicio 1, obligatorio (2,5 puntos)** · Tema: [[mat-t03-derivadas-y-aplicaciones]] · Fuente: [[mat-pau-2025]]

## Enunciado
Sea f: [0, 2] → ℝ la función definida por f(x) = 1 − eˣ si 0 ≤ x < 1; f(x) = 2x − 1 − e si 1 ≤ x ≤ 2.
- a) [1 punto] Estudia la derivabilidad de f.
- b) [1,5 puntos] Halla los extremos absolutos de f (abscisas donde se obtienen y valores que se alcanzan).

## Resolución
**a) Derivabilidad** ([[mat-t03-derivadas-y-aplicaciones#3. Derivabilidad y funciones a trozos|punto 3]], concepto [[mat-derivabilidad]]).
1. En [0, 1) y en (1, 2] cada trozo es una función elemental derivable: f′(x) = −eˣ en (0, 1) y f′(x) = 2 en (1, 2).
2. En x = 1, primero la **continuidad**: lím (x → 1⁻) (1 − eˣ) = 1 − e y f(1) = 2 − 1 − e = 1 − e. Es continua.
3. **Derivadas laterales** en x = 1: por la izquierda −e¹ = −e ≈ −2,718; por la derecha 2. No coinciden.

**Resultado a):** f es derivable en (0, 1) ∪ (1, 2) y **no es derivable en x = 1** (la gráfica tiene un pico).
(En los extremos 0 y 2 del intervalo solo tienen sentido las derivadas laterales.)

**b) Extremos absolutos** ([[mat-t03-derivadas-y-aplicaciones#8. Extremos absolutos y optimización|punto 8]], concepto [[mat-monotonia-y-extremos]]).
1. Puntos críticos: −eˣ = 0 no tiene solución y 2 ≠ 0, así que **no hay** puntos con f′ = 0.
2. Candidatos: el punto no derivable x = 1 y los extremos del intervalo, x = 0 y x = 2.
3. Valores: f(0) = 1 − 1 = 0 · f(1) = 1 − e ≈ −1,7183 · f(2) = 4 − 1 − e = 3 − e ≈ 0,2817.
4. Como f es continua en [0, 2] (cerrado y acotado), alcanza su máximo y su mínimo absolutos, y están entre esos candidatos.

**Resultado b):** **máximo absoluto en x = 2, valor 3 − e ≈ 0,28**; **mínimo absoluto en x = 1, valor 1 − e ≈ −1,72**.

## Cuidado
- No te quedes en los puntos con f′ = 0: aquí no hay ninguno, y los extremos están en un **pico** y en un **borde**.
- Usa la continuidad en [0, 2] para justificar que los extremos absolutos existen (teorema de Weierstrass).

## Cómo puntúa la PAU
Según los criterios oficiales: en a), hasta 0,25 puntos por la derivabilidad en [0, 1) ∪ (1, 2] (el resto, por el estudio en
x = 1); en b), hasta 0,5 puntos por justificar los dos extremos absolutos.

**Comprobación:** recalculado con sympy (límites laterales, derivadas laterales y valores en los candidatos).

Volver al tema [[mat-t03-derivadas-y-aplicaciones]] · Otros ejercicios: [[mat-t03-e01-crecimiento-y-curvatura-2024]] · [[mat-t03-e03-parametros-de-un-polinomio-2026]] · Más: [[mat-derivada]].
