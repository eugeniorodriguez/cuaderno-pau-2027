---
tags: [matematicas-ii, concepto, analisis, derivadas]
tipo: concepto
fuentes: [raw/pau/matematicas-ii/orientaciones-2026-2027.pdf, raw/matesenaccion/conceptos.json]
fecha_creacion: 2026-12-07
fecha_actualizacion: 2026-12-07
---
# La regla de la cadena

**Asignatura:** [[matematicas-ii]] · **Tema:** [[mat-t03-derivadas-y-aplicaciones#2. Reglas de derivación y regla de la cadena|Derivadas y aplicaciones, punto 2]]

## Qué es
Para derivar una **función compuesta** f(g(x)) se deriva la de fuera dejando dentro lo mismo y se multiplica por la derivada de la de dentro: **[f(g(x))]′ = f′(g(x))·g′(x)**.

## Ejemplo
[sen(x²)]′ = cos(x²)·2x · [e^(−x²)]′ = −2x·e^(−x²) · [ln(1 + x)]′ = 1/(1 + x).

## Cuidado
El error típico es olvidar el factor g′(x). Después de derivar, saca factor común para ver el signo.

## Dónde se usa
- En la PAU: ejercicios resueltos [[mat-t03-e01-crecimiento-y-curvatura-2024]], [[mat-t03-e02-extremos-absolutos-a-trozos-2025]], [[mat-t03-e03-parametros-de-un-polinomio-2026]] y el examen [[mat-2026-titular]].
- Con animaciones en matesenaccion.com: [La regla de la cadena](https://matesenaccion.com/2bach/reglas-derivacion/) (ver [[matesenaccion-conceptos]]).

## Conceptos relacionados
[[mat-derivada]] · [[mat-derivabilidad]] · [[mat-recta-tangente]] · [[mat-regla-de-lhopital]] · [[mat-monotonia-y-extremos]] · [[mat-curvatura-e-inflexion]] · [[mat-optimizacion]]
