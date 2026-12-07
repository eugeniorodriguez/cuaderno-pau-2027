---
tags: [matematicas-ii, ejercicio, pau-2024, derivadas]
tipo: ejercicio
fuentes: [raw/pau/matematicas-ii/2024/Examen_Reserva-A_MATEMATICAS-II.pdf, raw/pau/matematicas-ii/2024/Criterios_Reserva-A_MATEMATICAS-II.pdf]
fecha_creacion: 2026-12-07
fecha_actualizacion: 2026-12-07
---
# Crecimiento, curvatura e inflexión de (x² + 1)·eˣ

**PAU 2024 · Reserva A · Ejercicio 1 (2,5 puntos)** · Tema: [[mat-t03-derivadas-y-aplicaciones]] · Fuente: [[mat-pau-2024]]

## Enunciado
Sea la función f: ℝ → ℝ definida por f(x) = (x² + 1)·eˣ.
- a) [1 punto] Calcula los intervalos de crecimiento y de decrecimiento de f.
- b) [1,5 puntos] Determina los intervalos de concavidad y de convexidad de f y los puntos de inflexión de su gráfica (abscisas donde se obtienen y valores que alcanzan).

## Resolución
**a) Crecimiento** ([[mat-t03-derivadas-y-aplicaciones#6. Monotonía y extremos relativos|punto 6]], concepto [[mat-monotonia-y-extremos]]).
1. Derivamos con la regla del producto ([[mat-t03-derivadas-y-aplicaciones#2. Reglas de derivación y regla de la cadena|punto 2]], [[mat-regla-de-la-cadena]]):
   f′(x) = 2x·eˣ + (x² + 1)·eˣ = (x² + 2x + 1)·eˣ = **(x + 1)²·eˣ**.
2. f′(x) = 0 ⟺ x = −1 (eˣ nunca se anula).
3. Signo: (x + 1)² ≥ 0 y eˣ > 0, así que **f′(x) ≥ 0 para todo x** y solo vale 0 en x = −1.

**Resultado a):** f es **creciente en todo ℝ**; no hay intervalos de decrecimiento ni extremos relativos.

**b) Curvatura** ([[mat-t03-derivadas-y-aplicaciones#7. Curvatura y puntos de inflexión|punto 7]], concepto [[mat-curvatura-e-inflexion]]).
1. f″(x) = 2(x + 1)·eˣ + (x + 1)²·eˣ = (x + 1)(x + 3)·eˣ.
2. f″(x) = 0 ⟺ x = −3 o x = −1.
3. Signo de f″ (eˣ > 0): en (−∞, −3), positiva (f″(−4) > 0); en (−3, −1), negativa (f″(−2) < 0); en (−1, +∞), positiva (f″(0) > 0).

**Resultado b):** f es **convexa en (−∞, −3) ∪ (−1, +∞)** y **cóncava en (−3, −1)** (convenio de la PAU: f″ > 0 convexa).
Puntos de inflexión: **x = −3, con f(−3) = 10/e³ ≈ 0,4979**, y **x = −1, con f(−1) = 2/e ≈ 0,7358**.

## Cuidado
- En x = −1 la derivada se anula y **no hay extremo**: f′ no cambia de signo. Es un punto de inflexión con tangente horizontal ([[mat-derivada]]).
- Saca factor común eˣ antes de estudiar el signo: te ahorras errores.

## Cómo puntúa la PAU
Según los criterios oficiales: en a), hasta 0,5 puntos por calcular dónde se anula la derivada; en b), hasta 1 punto por
calcular dónde se anula la segunda derivada. El resto, por el estudio del signo y las conclusiones. Además, 0,25 puntos del
ejercicio valoran la expresión correcta de los procesos.

**Comprobación:** recalculado con sympy (f′, f″, sus ceros, signos y valores).

Volver al tema [[mat-t03-derivadas-y-aplicaciones]] · Otros ejercicios: [[mat-t03-e02-extremos-absolutos-a-trozos-2025]] · [[mat-t03-e03-parametros-de-un-polinomio-2026]].
