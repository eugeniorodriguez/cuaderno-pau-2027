---
tags: [matematicas-ii, examen, pau-2026]
tipo: examen
fuentes: [raw/pau/matematicas-ii/2026/Examen-Titular-Matematicas-II.pdf, raw/pau/matematicas-ii/2026/Criterios-Titular-Matematicas-II.pdf]
fecha_creacion: 2026-12-07
fecha_actualizacion: 2026-12-07
---
# PAU 2026 · Matemáticas II · Convocatoria ordinaria

**Asignatura:** [[matematicas-ii]] · **Fuente:** [[mat-pau-2026]]

El examen titular de junio de 2026 duraba **1 hora y 30 minutos** y tenía **seis ejercicios de 2,5 puntos**: dos
obligatorios (el 1, de optimización, y el 2, de geometría) y dos bloques con optatividad, de los que había que hacer
**uno de cada bloque**: el bloque 1 (3.1 sistemas o 3.2 determinantes) y el bloque 2 (4.1 integrales o 4.2
probabilidad). Si se respondían los dos ejercicios de un mismo bloque, solo se corregía el que aparecía primero en el
papel. Se podía usar calculadora no programable y regla, y se daba la tabla de la normal. En cada ejercicio, 0,25 puntos
valoran la expresión correcta de los procesos. Aquí se resuelven **los seis**.

> **Nota:** en 2027 el formato cambia a **7 ejercicios de 2 puntos** (ver [[matematicas-ii]]). Los contenidos que se
> preguntan aquí siguen valiendo; lo que cambia es el reparto.

Todos los resultados están recalculados con sympy.

## Ejercicio 1 (optimización)

Una ventana tiene forma de rectángulo y está coronada por un semicírculo. Sabiendo que el perímetro de la ventana mide 8
metros, halla las dimensiones de la ventana que permitan la mayor entrada de luz.

```anim
ventana-optima
```

**Resolución**

1. **Traducir «mayor entrada de luz».** La luz que entra es proporcional a la superficie acristalada: hay que
   **maximizar el área** de la ventana. Es un problema de [[mat-t03-derivadas-y-aplicaciones#8. Extremos absolutos y optimización|optimización (punto 8 de Derivadas)]].
2. **Variables.** Llamamos *r* al radio del semicírculo (así la base del rectángulo mide 2r) y *h* a la altura del
   rectángulo. Se elige *r* y no la base para que la longitud de la semicircunferencia, πr, quede sin fracciones.
3. **Función a maximizar con dos variables.** Área = rectángulo + medio círculo:
   S(r, h) = 2r·h + πr²/2.
4. **Ligadura (perímetro).** El perímetro es lo que se ve por fuera: la base (2r), los dos lados (2h) y la
   semicircunferencia (πr). El lado de arriba del rectángulo **no** cuenta, porque queda dentro de la ventana:
   2r + 2h + πr = 8  ⇒  h = (8 − 2r − πr)/2.
5. **Función de una variable.** Sustituimos h:
   S(r) = r·(8 − 2r − πr) + πr²/2 = 8r − 2r² − (π/2)r².
   Dominio: r > 0 y h > 0, es decir, 0 < r < 8/(2 + π).
6. **Puntos críticos.** S'(r) = 8 − 4r − πr = 8 − (4 + π)r = 0  ⇒  r = 8/(4 + π) ≈ 1,120 m, que está dentro del dominio.
7. **Comprobar que es máximo.** S''(r) = −(4 + π) < 0 para todo r, así que en r = 8/(4 + π) hay un máximo relativo
   ([[mat-t03-derivadas-y-aplicaciones#6. Monotonía y extremos relativos|punto 6 de Derivadas]]). Como S es una parábola
   que abre hacia abajo, ese máximo relativo es también el **máximo absoluto** en el dominio.
8. **Dimensiones.** h = (8 − (2 + π)·8/(4 + π))/2 = 16/(2(4 + π)) = 8/(4 + π). Curiosamente, **la altura del rectángulo
   coincide con el radio**.

**Resultado:** **base del rectángulo 2r = 16/(4 + π) ≈ 2,24 m, altura del rectángulo h = 8/(4 + π) ≈ 1,12 m y radio
del semicírculo r = 8/(4 + π) ≈ 1,12 m** (área máxima 32/(4 + π) ≈ 4,48 m²).

**Cuidado:**
- Sumar al perímetro el lado superior del rectángulo (2r de más): cambia toda la cuenta.
- Usar la circunferencia entera (2πr) o el área del círculo entero (πr²) en vez de la mitad.
- Confundir radio con diámetro: si llamas x a la base, el radio es x/2.
- No justificar que el punto crítico es un máximo (segunda derivada o signo de S').
- Dar solo r y no «las dimensiones»: hay que decir base y altura del rectángulo (y el radio).

**Cómo puntúa la PAU:** hasta 0,5 por plantear la función a maximizar con dos variables, f(x, y); hasta 0,25 por la
ecuación del perímetro; hasta 0,5 por escribir la función de una sola variable, f(x). El resto (1,25 puntos) se reparte
entre el cálculo del punto crítico, la justificación de que es máximo y las dimensiones, más 0,25 de expresión.

## Ejercicio 2 (geometría del espacio)

Considera los puntos A(1, 2, 0), B(2, m, 1), C(3, 4, 2) y D(1, −1, m).

a) [1 punto] Halla los valores de m para los cuales los puntos anteriores son coplanarios.

b) [1,5 puntos] Para m = 1, calcula el área del triángulo de vértices A, B, C y el volumen del tetraedro de vértices
A, B, C, D.

**Resolución**

**a)** Cuatro puntos son coplanarios si y solo si los tres vectores que salen de uno de ellos son linealmente
dependientes, es decir, si su producto mixto (el determinante que forman) es 0
([[mat-t05-geometria-del-espacio#3. Posiciones relativas (geometría afín)|punto 3 de Geometría]] y
[[mat-t01-vectores-y-matrices#3. Determinantes, matriz inversa y rango|punto 3 de Vectores y matrices]]).

- AB = (1, m − 2, 1), AC = (2, 2, 2), AD = (0, −3, m).
- [AB, AC, AD] = det [ [1, m − 2, 1], [2, 2, 2], [0, −3, m] ]. Desarrollando por la primera fila:
  1·(2m + 6) − (m − 2)·(2m − 0) + 1·(−6 − 0) = 2m + 6 − 2m² + 4m − 6 = −2m² + 6m = −2m(m − 3).
- Se anula si m = 0 o m = 3.

**Resultado a):** **los cuatro puntos son coplanarios para m = 0 y para m = 3.**

**b)** Con m = 1: B(2, 1, 1), D(1, −1, 1), y por tanto AB = (1, −1, 1), AC = (2, 2, 2), AD = (0, −3, 1).

- **Área del triángulo.** El módulo del producto vectorial es el área del paralelogramo que forman AB y AC; el
  triángulo es la mitad ([[mat-t05-geometria-del-espacio#4. Ángulos, distancias, áreas y volúmenes (geometría métrica)|punto 4 de Geometría]]).
  AB × AC = ((−1)·2 − 1·2, 1·2 − 1·2, 1·2 − (−1)·2) = (−4, 0, 4), |AB × AC| = √(16 + 0 + 16) = √32 = 4√2.
  Área = 4√2 / 2 = 2√2 u².
- **Volumen del tetraedro.** Es la sexta parte del valor absoluto del producto mixto (el paralelepípedo se descompone
  en 6 tetraedros iguales). Con m = 1, [AB, AC, AD] = −2·1·(1 − 3) = 4 (también (AB × AC)·AD = 0 + 0 + 4 = 4).
  Volumen = |4| / 6 = 2/3 u³.

**Resultado b):** **área del triángulo ABC = 2√2 ≈ 2,83 u²; volumen del tetraedro ABCD = 2/3 ≈ 0,67 u³.**

**Cuidado:**
- Usar los puntos en vez de los vectores en el determinante: hay que restar el mismo punto (aquí A) a los otros tres.
- Olvidar el 1/2 del área (eso es el paralelogramo) o el 1/6 del volumen (eso es el paralelepípedo).
- Olvidar el valor absoluto: el producto mixto puede salir negativo y un volumen no.
- En b) no sustituir m = 1 en B **y** en D: los dos dependen de m.

**Cómo puntúa la PAU:** a) hasta 0,5 por el planteamiento (condición de coplanariedad con el determinante o el rango);
b) hasta 0,5 por el planteamiento (producto vectorial y producto mixto); el resto, por los cálculos.

## Ejercicio 3.1 (sistemas de ecuaciones · bloque 1)

Considera el sistema
- 3x − y = a²
- (1 − a)y + 2z = 0
- 4y + (3 − a)z = a − 5

a) [1,75 puntos] Discútelo según los valores de a.

b) [0,75 puntos] Para a = 0 resuelve el sistema, si es posible.

**Resolución**

**a)** Se discute con el teorema de Rouché-Frobenius comparando el rango de la matriz de coeficientes A y el de la
ampliada A* ([[mat-t06-sistemas-de-ecuaciones#3. Discusión y resolución de sistemas|punto 3 de Sistemas]]).

- A = [ [3, −1, 0], [0, 1 − a, 2], [0, 4, 3 − a] ], A* = [ [3, −1, 0 | a²], [0, 1 − a, 2 | 0], [0, 4, 3 − a | a − 5] ].
- Desarrollando por la primera columna (solo tiene un elemento no nulo):
  |A| = 3·[(1 − a)(3 − a) − 8] = 3·(a² − 4a − 5) = 3(a − 5)(a + 1).
- **Valores críticos:** |A| = 0 ⇔ a = 5 o a = −1.

Casos:
- **a ≠ −1 y a ≠ 5:** |A| ≠ 0, rg A = rg A* = 3 = número de incógnitas ⇒ **sistema compatible determinado**.
- **a = −1:** A* = [ [3, −1, 0 | 1], [0, 2, 2 | 0], [0, 4, 4 | −6] ]. El menor [ [3, −1], [0, 2] ] = 6 ≠ 0, así que rg A = 2.
  En la ampliada, el menor con las columnas 1, 2 y términos independientes vale
  det [ [3, −1, 1], [0, 2, 0], [0, 4, −6] ] = 3·(−12 − 0) = −36 ≠ 0, así que rg A* = 3. Se ve también a simple vista: las
  ecuaciones 2.ª y 3.ª dicen 2y + 2z = 0 y 4y + 4z = −6, es decir, y + z = 0 e y + z = −3/2, que se contradicen.
  rg A = 2 ≠ rg A* = 3 ⇒ **sistema incompatible**.
- **a = 5:** A* = [ [3, −1, 0 | 25], [0, −4, 2 | 0], [0, 4, −2 | 0] ]. La 3.ª fila es la 2.ª cambiada de signo, así que
  rg A = rg A* = 2 < 3 ⇒ **sistema compatible indeterminado** (un parámetro). Sus soluciones son
  (x, y, z) = (25/3 + λ/6, λ/2, λ), λ ∈ ℝ.

**Resultado a):** **si a ≠ −1 y a ≠ 5, compatible determinado; si a = −1, incompatible; si a = 5, compatible
indeterminado.**

**b)** Para a = 0 el sistema es compatible determinado (0 no es valor crítico):
3x − y = 0, y + 2z = 0, 4y + 3z = −5.
De la 2.ª, y = −2z; en la 3.ª, −8z + 3z = −5 ⇒ z = 1, y = −2; en la 1.ª, 3x = y = −2 ⇒ x = −2/3.
Comprobación: 3·(−2/3) − (−2) = 0 ✓; −2 + 2 = 0 ✓; −8 + 3 = −5 ✓.

**Resultado b):** **x = −2/3, y = −2, z = 1.**

**Cuidado:**
- Al desarrollar |A|, olvidar el factor 3 o equivocar el signo de −8: (1 − a)(3 − a) − 4·2.
- En a = −1 concluir «compatible indeterminado» solo porque |A| = 0: hay que mirar el rango de la ampliada.
- En b) no comprobar la solución en las tres ecuaciones.

**Cómo puntúa la PAU:** a) hasta 0,5 por calcular el determinante de la matriz de coeficientes y hasta 0,5 por los
valores críticos; el resto, por estudiar bien cada caso. b) 0,75 por resolver el sistema.

## Ejercicio 3.2 (determinantes · bloque 1)

Considera la matriz A = [ [α, β, 1], [2, α, β], [3, 4, α] ] que cumple |A| = −2.

a) [1,5 puntos] Calcula el determinante
det [ [−3, −4, −α], [α − 2, β − α, 1 − β], [8, 4α, 4β] ]

b) [1 punto] Calcula |A⁻¹(Aᵗ)²A|.

**Resolución**

No se conocen α ni β, así que no se puede desarrollar: hay que relacionar el determinante con |A| usando las
**propiedades de los determinantes** ([[mat-t01-vectores-y-matrices#3. Determinantes, matriz inversa y rango|punto 3 de Vectores y matrices]]).

**a)** Llamamos F₁ = (α, β, 1), F₂ = (2, α, β), F₃ = (3, 4, α) a las filas de A. Las filas del determinante pedido son:
- 1.ª: (−3, −4, −α) = −F₃.
- 2.ª: (α − 2, β − α, 1 − β) = F₁ − F₂.
- 3.ª: (8, 4α, 4β) = 4F₂.

Entonces:
- det(−F₃, F₁ − F₂, 4F₂) = (−1)·4·det(F₃, F₁ − F₂, F₂) (un factor común de una fila sale fuera del determinante).
- det(F₃, F₁ − F₂, F₂) = det(F₃, F₁, F₂) − det(F₃, F₂, F₂) = det(F₃, F₁, F₂), porque un determinante con dos filas
  iguales vale 0 (o, lo que es lo mismo, sumar a una fila un múltiplo de otra no cambia el determinante).
- det(F₃, F₁, F₂) = det(F₁, F₂, F₃): pasar de (F₃, F₁, F₂) a (F₁, F₂, F₃) son **dos** intercambios de filas, y cada uno
  cambia el signo; dos cambios lo dejan igual.

Por tanto, el determinante vale −4·|A| = −4·(−2) = 8.

**Resultado a):** **el determinante vale 8.**

**b)** Se usa que el determinante de un producto es el producto de los determinantes, que |Aᵗ| = |A| y que
|A⁻¹| = 1/|A| (A es invertible porque |A| = −2 ≠ 0):
|A⁻¹(Aᵗ)²A| = |A⁻¹|·|Aᵗ|²·|A| = (1/|A|)·|A|²·|A| = |A|² = (−2)² = 4.

**Resultado b):** **|A⁻¹(Aᵗ)²A| = 4.**

Comprobación numérica: α = 2, β = 2 cumplen |A| = −2, y con esos valores sympy da 8 en a) y 4 en b).

**Cuidado:**
- Sacar el 4 «de toda la matriz» como 4³: solo multiplica una fila, así que sale un único 4.
- Olvidar el signo de −F₃ o contar mal los intercambios de filas (uno solo cambiaría el signo y daría −8).
- En b), «simplificar» A⁻¹ y A como si las matrices conmutaran: con matrices no se puede, pero con sus determinantes
  (que son números) sí.
- Escribir |A⁻¹| = −|A| o |A⁻¹| = |A|: es el inverso, 1/|A|.

**Cómo puntúa la PAU:** a) hasta 1,25 por aplicar correctamente las propiedades de los determinantes que se usen;
b) hasta 0,75 por aplicar correctamente las propiedades. El resto, por el resultado.

## Ejercicio 4.1 (integrales · bloque 2)

Dada la función f : ℝ → ℝ definida por f(x) = (8eˣ − 4e²ˣ)/(1 + eˣ), halla la primitiva de f cuya gráfica tiene por
tangente a la recta y = 2x + 12 ln(2) en el punto de abscisa x = 0.
(Sugerencia: puedes hacer el cambio eˣ = t).

**Resolución**

1. **Integral indefinida por cambio de variable** ([[mat-t04-integrales#1. Primitivas|punto 1 de Integrales]]).
   Con eˣ = t: eˣ dx = dt, es decir, dx = dt/t.
   ∫ (8eˣ − 4e²ˣ)/(1 + eˣ) dx = ∫ (8t − 4t²)/(1 + t) · dt/t = ∫ (8 − 4t)/(1 + t) dt.
2. **Integral racional.** El grado del numerador es igual al del denominador: se divide.
   (8 − 4t)/(1 + t) = −4 + 12/(1 + t)  (comprobación: −4(1 + t) + 12 = 8 − 4t ✓).
   ∫ (−4 + 12/(1 + t)) dt = −4t + 12 ln|1 + t| + C.
3. **Deshacer el cambio.** Como 1 + eˣ > 0, no hace falta el valor absoluto:
   F(x) = −4eˣ + 12 ln(1 + eˣ) + C.
4. **Usar la tangente.** Que la recta y = 2x + 12 ln 2 sea tangente a la gráfica de F en x = 0 da dos condiciones
   ([[mat-t03-derivadas-y-aplicaciones#4. Recta tangente y recta normal|punto 4 de Derivadas]]):
   - **pendiente:** F'(0) = f(0) = (8 − 4)/2 = 2, que coincide con la pendiente de la recta (es automático porque F' = f:
     sirve de comprobación);
   - **punto de tangencia:** F(0) debe ser la ordenada de la recta en x = 0, que es 12 ln 2.
   F(0) = −4 + 12 ln 2 + C = 12 ln 2  ⇒  C = 4.

**Resultado:** **F(x) = −4eˣ + 12 ln(1 + eˣ) + 4.**

Comprobación: F'(x) = −4eˣ + 12eˣ/(1 + eˣ) = (−4eˣ − 4e²ˣ + 12eˣ)/(1 + eˣ) = (8eˣ − 4e²ˣ)/(1 + eˣ) = f(x) ✓.

**Cuidado:**
- Olvidar cambiar el dx: sin el dt/t, la integral sale mal desde el principio.
- Dividir mal o integrar 12/(1 + t) como 12 ln t.
- No deshacer el cambio y dar la respuesta en t.
- Usar la pendiente (2) para hallar C: la pendiente ya la fija f; la constante se saca con el **punto** (0, 12 ln 2).

**Cómo puntúa la PAU:** hasta 1,75 por el cálculo de ∫ f(x) dx (cambio de variable e integral racional); el resto,
por imponer la condición de tangencia y obtener la constante.

## Ejercicio 4.2 (probabilidad · bloque 2)

Disponemos de dos bolsas con monedas de oro y monedas de plata. En la primera hay 2 monedas de oro y 3 monedas de plata.
En la segunda hay 6 monedas de oro y 3 de plata. Sin mirar, extraemos una moneda al azar de la primera bolsa y la
depositamos en la segunda bolsa. Luego extraemos una moneda de la segunda bolsa.

a) [0,75 puntos] Calcula la probabilidad de que la segunda moneda sea de oro, sabiendo que la moneda que se extrajo de la
primera bolsa era de plata.

b) [1,75 puntos] Calcula la probabilidad de que la moneda que se extrajo de la primera bolsa fuera de plata, sabiendo
que la segunda moneda es de oro.

**Resolución**

Es un experimento en dos etapas: conviene un **diagrama de árbol** y los teoremas de la probabilidad total y de Bayes
([[mat-t07-probabilidad#2. Probabilidad condicionada, total y Bayes|punto 2 de Probabilidad]]).

Sucesos: O₁ / P₁ = la primera moneda es de oro / de plata; O₂ = la segunda moneda es de oro.
- P(O₁) = 2/5, P(P₁) = 3/5.
- Si la primera es de oro, la segunda bolsa queda con 7 de oro y 3 de plata: P(O₂ | O₁) = 7/10.
- Si la primera es de plata, la segunda bolsa queda con 6 de oro y 4 de plata: P(O₂ | P₁) = 6/10 = 3/5.

**a)** Lo que se pide es una probabilidad condicionada: P(O₂ | P₁). Sabiendo que pasó una de plata, la segunda bolsa
tiene 10 monedas, 6 de oro.

**Resultado a):** **P(O₂ | P₁) = 6/10 = 3/5 = 0,6.**

**b)** Ahora la condición va «hacia atrás» (se conoce el resultado final y se pregunta por la primera etapa): es Bayes.
- Probabilidad total: P(O₂) = P(O₁)·P(O₂ | O₁) + P(P₁)·P(O₂ | P₁) = (2/5)(7/10) + (3/5)(6/10) = 14/50 + 18/50 = 32/50 = 16/25.
- Bayes: P(P₁ | O₂) = P(P₁)·P(O₂ | P₁) / P(O₂) = (18/50)/(32/50) = 18/32 = 9/16.

**Resultado b):** **P(P₁ | O₂) = 9/16 = 0,5625.**

**Cuidado:**
- Olvidar que la moneda pasada cambia la segunda bolsa: tiene 10 monedas, no 9.
- En a), multiplicar P(P₁)·P(O₂ | P₁) = 9/25: eso es P(P₁ ∩ O₂), no la condicionada que se pide.
- En b), confundir P(P₁ | O₂) con P(O₂ | P₁): no son iguales (9/16 frente a 3/5).

**Cómo puntúa la PAU:** a) hasta 0,25 por expresar la probabilidad de cada suceso y hasta 0,25 por identificar lo
pedido como probabilidad condicionada. b) hasta 0,25 por identificarla como condicionada y hasta 0,5 por aplicar bien
el teorema de Bayes; el resto, por la probabilidad total y el resultado.

## Erratas y observaciones

- **Enunciado:** ninguna errata. Todos los datos son coherentes: en el 3.2 existen valores reales con |A| = −2 (por
  ejemplo α = β = 2), y en el 4.1 la pendiente de la recta (2) coincide con f(0), como debe ser para que el problema
  tenga solución.
- **Criterios oficiales:** no traen las soluciones numéricas, solo el reparto parcial de puntos, así que los resultados
  de esta página no se pueden cotejar con ellos (se han comprobado con sympy). El desglose no suma el total en ningún
  ejercicio (por ejemplo, en el 1 solo se detallan 1,25 de 2,5 puntos); el resto se entiende que va al cálculo y al
  resultado.
- En el ejercicio 1, «mayor entrada de luz» se interpreta, como es habitual, como **área máxima** de la ventana.
- El examen incluye la tabla de la normal, pero ningún ejercicio de este modelo la necesita.

Volver a [[matematicas-ii]].
