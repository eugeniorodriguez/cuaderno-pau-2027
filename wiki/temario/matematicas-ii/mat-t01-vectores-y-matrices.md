---
tags: [matematicas-ii, temario, a-sentido-numerico]
tipo: tema
fuentes: [raw/pau/matematicas-ii/orientaciones-2026-2027.pdf, raw/matesenaccion/conceptos.json]
fecha_creacion: 2026-12-03
fecha_actualizacion: 2026-12-17
---
# Vectores, matrices y determinantes

> **Explicación:** esqueleto · **Iteración:** 3

**Asignatura:** [[matematicas-ii]] · **Bloque:** A · Sentido numérico · **Fuente:** [[mat-orientaciones-2026-2027]]

## 1. Vectores en el espacio
**Lo que hay que saber (orientaciones):**
- Adición de vectores. Producto de un escalar por un vector.
- Producto escalar de dos vectores en el espacio: definición, propiedades y aplicaciones.
- Producto vectorial de dos vectores en el espacio: definición, propiedades y aplicaciones.
- Producto mixto de tres vectores en el espacio: definición, propiedades y aplicaciones.
- Conceptos de base y de dependencia e independencia lineal.

## 2. Matrices: tipos y operaciones
**Lo que hay que saber (orientaciones):**
- Conjuntos de vectores y matrices: estructura, comprensión y propiedades.
- Concepto de matriz fila, columna, cuadrada, diagonal, triangular, nula, identidad, traspuesta, simétrica y antisimétrica.
- Adición y producto de matrices. Producto de un escalar por una matriz. Uso adecuado de las propiedades.
- Potencia de una matriz cuadrada: cálculo de la potencia de una matriz en situaciones cíclicas.

**Notación oficial:**
- AB es el producto de A por B; Aᵗ, la traspuesta; A⁻¹, la inversa de la matriz regular A.
- Iₙ es la matriz identidad de orden n y Oₙ la matriz nula de orden n.

### Verlo en movimiento
Animaciones de [[matesenaccion-conceptos|matesenaccion.com]], una por cada cosa que piden las orientaciones.

**Qué es una matriz.** Una tabla de m filas y n columnas (dimensión m×n). El elemento aᵢⱼ está en la fila i y la
columna j: primero la fila, después la columna. Una **matriz fila** es 1×n y una **matriz columna**, m×1.

```anim
mat-elemento
```

**Tipos de matrices cuadradas.** Fíjate en dónde están los ceros: debajo de la diagonal (triangular superior), encima
(triangular inferior), fuera de ella (diagonal) o en todas partes (nula Oₙ). La identidad Iₙ tiene unos en la diagonal.
En la simétrica cada aᵢⱼ es igual a aⱼᵢ; en la antisimétrica es su opuesto, y por eso su diagonal es de ceros.

```anim
mat-tipos
```

**La traspuesta.** Aᵗ cambia filas por columnas: aᵢⱼ pasa a la posición (j, i), como un reflejo sobre la diagonal.
Una matriz es simétrica si A = Aᵗ y antisimétrica si Aᵗ = −A.

```anim
mat-traspuesta
```

**Suma y producto por un número.** Casilla a casilla: cada elemento del resultado sale solo de los que están en su
mismo sitio. Por eso solo se suman matrices de la misma dimensión.

```anim
mat-suma
```

**Producto de matrices.** Cada elemento de AB es una fila de A por una columna de B (término a término, y se suma).
Solo se puede si las dimensiones de dentro coinciden: (m×**n**)·(**n**×p) da m×p.

```anim
mat-producto
```

**Lo que el producto no cumple.** En general **AB ≠ BA**. Con A = (1 2; 0 1) y B = (1 0; 3 1) sale
AB = (7 2; 3 1), pero BA = (1 2; 3 7): cambiar el orden cambia el resultado. Por eso (A + B)² = A² + AB + BA + B²,
y no A² + 2AB + B².

```anim
mat-no-conmuta
```

**Potencias en situaciones cíclicas.** Se calculan A², A³… hasta ver el patrón (o hasta que vuelve a salir I o A).
Si R⁴ = I, entonces Rⁿ solo depende del resto de dividir n entre 4: R²⁰²⁷ = R³ porque 2027 = 4·506 + 3.

```anim
mat-potencias
```


## 3. Determinantes, matriz inversa y rango
**Lo que hay que saber (orientaciones):**
- Determinante: definición, propiedades y cálculo para una matriz cuadrada de orden menor o igual que 3.
- Matriz inversa: definición, propiedades y cálculo para una matriz cuadrada, con determinante no nulo, de orden menor o igual que 3.
- Cálculo del rango de una matriz, posiblemente dependiente de uno o dos parámetros, aplicando el método de Gauss o determinantes.

**Notación oficial:**
- |A| o det(A) es el determinante de la matriz cuadrada A.

## Lo imprescindible
Pendiente (se redacta en la ingesta).

## Cómo cae en la PAU
Entra en el ejercicio de **Álgebra** (uno de los 5 que respondes) y sus productos de vectores se usan en **Geometría**.
En el modelo oficial 2026-27:
- **E4.1** (optativo): matrices A y B; a) hallar a y b para que A² = 4I (1,25 puntos); b) con a = −1 y b = 1, hallar X tal que A²X = Bᵗ (0,75 puntos).
- **E2** (obligatorio, Geometría): volumen de un tetraedro, que se calcula con el producto mixto.

## Ejercicios
Pendientes: llegarán con los exámenes de [[mat-pau-2024]], [[mat-pau-2025]] y [[mat-pau-2026]].

## Dudas abiertas
- Esqueleto sacado de las orientaciones oficiales: falta redactar la explicación.
- El documento pone los vectores y las matrices en el mismo bloque A; el examen los reparte entre Álgebra y Geometría.

## Relacionado
[[mat-t06-sistemas-de-ecuaciones]] · [[mat-t05-geometria-del-espacio]] · [[mat-t08-resolucion-de-problemas]].

[[mat-t02-limites-y-continuidad]] →

## Registro de iteraciones
- **1 · 2026-12-03:** esqueleto creado a partir de las orientaciones oficiales 2026-2027.
- **2 · 2026-12-17:** animaciones de matrices (tipos, traspuesta, suma, producto, AB ≠ BA y potencias) traídas de matesenaccion.com en el punto 2.
- **3 · 2026-12-17:** la animación de AB ≠ BA pasa a ser con números (la de la F girada no se entendía).
