---
tags: [matematicas-ii, temario, b-sentido-de-la-medida]
tipo: tema
fuentes: [raw/pau/matematicas-ii/orientaciones-2026-2027.pdf, raw/matesenaccion/conceptos.json]
fecha_creacion: 2026-12-03
fecha_actualizacion: 2026-12-07
---
# Derivadas y sus aplicaciones

> **Explicación:** borrador · **Iteración:** 3

**Asignatura:** [[matematicas-ii]] · **Bloque:** B · Sentido de la medida · **Fuente:** [[mat-orientaciones-2026-2027]]

La derivada mide **cuánto cambia una función en cada instante**. Con ella sabes dónde sube o baja una gráfica, dónde
tiene un pico o un valle, hacia dónde se curva y cuál es la mejor solución de un problema (la ventana que deja pasar más
luz, la caja más barata…). Es el tema que más cae en la PAU de Matemáticas II.

## 1. La derivada: tasa de variación instantánea
**La idea.** Si vas en coche, la velocidad media de un trayecto es «distancia entre tiempo». La velocidad que marca el
velocímetro *en este instante* es lo que obtienes al hacer ese trayecto cada vez más corto. La derivada es eso para
cualquier función: la tasa de variación media hecha instantánea. Geométricamente, es la **pendiente de la recta tangente**.

```anim
recta-tangente
```

**Lo que hay que saber (orientaciones):**
- Distinción entre función derivada y el valor de la derivada en un punto. Determinación del dominio de derivabilidad de una función.

**La fórmula.** f′(a) = lím (h → 0) [f(a + h) − f(a)] / h. La función f′ asocia a cada x el valor f′(x).

**Ejemplo (recalculado).** f(x) = x² en a = 1: [(1 + h)² − 1] / h = (2h + h²) / h = 2 + h → **f′(1) = 2**. La tangente a la
parábola en (1, 1) sube 2 unidades por cada unidad que avanzas.

**Cuidado.** f′(a) es un **número** (la pendiente en un punto); f′(x) es una **función**. En la PAU no se pide derivar por
la definición, pero sí entender que la derivada es una pendiente. Concepto: [[mat-derivada]].

## 2. Reglas de derivación y regla de la cadena
**La idea.** No se deriva con límites cada vez: hay una tabla de derivadas y unas reglas para sumas, productos, cocientes y,
sobre todo, para **funciones compuestas** (una función dentro de otra).

**Lo que hay que saber (orientaciones):**
- Conocimiento y uso del teorema de derivación para funciones compuestas (la regla de la cadena).

**Las fórmulas.** (f·g)′ = f′g + fg′ · (f/g)′ = (f′g − fg′)/g² · **[f(g(x))]′ = f′(g(x))·g′(x)**.

**Ejemplo (recalculado).**
- [sen(x²)]′ = cos(x²)·2x = **2x·cos(x²)**.
- [e³ˣ·ln(x)]′ = 3e³ˣ·ln(x) + e³ˣ/x.
- [(x² + 1)·eˣ]′ = 2x·eˣ + (x² + 1)·eˣ = **(x + 1)²·eˣ** (sacar factor común eˣ te deja el signo a la vista: ver [[mat-t03-e01-crecimiento-y-curvatura-2024]]).

**Cuidado.** El error más típico es olvidar multiplicar por la derivada de «lo de dentro». Saca siempre factor común antes
de estudiar el signo. Concepto: [[mat-regla-de-la-cadena]].

## 3. Derivabilidad y funciones a trozos
**La idea.** Una función es derivable en un punto si su gráfica no tiene allí un salto ni un «pico»: la tangente por la
izquierda y por la derecha es la misma. **Derivable implica continua**, pero no al revés: |x| es continua en 0 y no es
derivable (tiene un pico).

**Lo que hay que saber (orientaciones):**
- Conocimiento de la relación existente entre continuidad y derivabilidad de una función en un punto.
- Derivadas laterales.
- Continuidad y derivabilidad de funciones definidas a trozos.

**El método para una función a trozos en el punto de unión x = a:**
1. Continuidad: límite por la izquierda = límite por la derecha = f(a). Si falla, **no es derivable** y has acabado.
2. Derivadas laterales: deriva cada trozo y sustituye x = a. Si coinciden, es derivable y f′(a) es ese valor.

**Ejemplo (recalculado, PAU 2025).** f(x) = 1 − eˣ si 0 ≤ x < 1; f(x) = 2x − 1 − e si 1 ≤ x ≤ 2. En x = 1 los dos trozos valen
1 − e (continua), pero las derivadas laterales son −e y 2: **no es derivable en x = 1**. Resuelto entero en
[[mat-t03-e02-extremos-absolutos-a-trozos-2025]].

**Cuidado.** Derivar los trozos no basta: en el punto de unión hay que comprobar **antes** la continuidad. Y cuando el
enunciado dice «sabiendo que f es derivable», eso te da **dos ecuaciones** (continuidad y derivadas iguales) para hallar
dos parámetros. Concepto: [[mat-derivabilidad]].

## 4. Recta tangente y recta normal
**La idea.** La tangente es la recta que «roza» la gráfica en un punto con su misma inclinación; la normal es la
perpendicular a ella en ese punto.

**Lo que hay que saber (orientaciones):**
- Determinación de la ecuación de la recta tangente y de la ecuación de la recta normal a la gráfica de una función en un punto.

**Las fórmulas.** Tangente en x = a: **y − f(a) = f′(a)·(x − a)**. Normal: **y − f(a) = −1/f′(a)·(x − a)** (si f′(a) ≠ 0; si
f′(a) = 0, la normal es la recta vertical x = a).

**Ejemplo (recalculado).** f(x) = ln(x) en a = e: f(e) = 1 y f′(e) = 1/e. Tangente: y − 1 = (1/e)(x − e) → **y = x/e**.
Normal: y − 1 = −e(x − e) → **y = −e·x + e² + 1**.

**Cuidado.** «Tangente paralela a una recta» significa **misma pendiente**: iguala f′(x) a la pendiente de esa recta. Y la
recta y + 3x = 0 tiene pendiente **−3** (despeja y). Concepto: [[mat-recta-tangente]].

## 5. Regla de L'Hôpital
**La idea.** Si un límite da 0/0 o ∞/∞, puedes sustituir el cociente f/g por el cociente de sus derivadas f′/g′.

**Lo que hay que saber (orientaciones):**
- Derivadas: interpretación y aplicación al cálculo de límites (regla de L’Hôpital).

**Ejemplo (recalculado).**
- lím (x → 0) (eˣ − 1)/x → 0/0 → lím eˣ/1 = **1**.
- lím (x → 0) (1 − cos x)/x² → 0/0 → lím sen x/(2x) → 0/0 → lím cos x/2 = **1/2** (se puede aplicar varias veces).

**Cuidado.** Se derivan numerador y denominador **por separado** (no es la derivada de un cociente). Antes de aplicarla,
**escribe que es una indeterminación**: los criterios de la PAU lo puntúan. Las indeterminaciones 0·∞ e ∞ − ∞ hay que
reescribirlas antes como cociente. Más límites en [[mat-t02-limites-y-continuidad]]. Concepto: [[mat-regla-de-lhopital]].

## 6. Monotonía y extremos relativos
**La idea.** Donde la derivada es positiva la función **crece**; donde es negativa, **decrece**. Un máximo relativo es un
punto donde pasa de crecer a decrecer; un mínimo, al revés.

**Lo que hay que saber (orientaciones):**
- Determinación, usando la derivación, de los intervalos de crecimiento y de decrecimiento de una función.
- Estudio de los puntos críticos de una función (puntos con derivada nula) y los puntos en los que la función no es derivable.

**El método.**
1. Dominio de f.
2. Calcula f′ y **factorízala**.
3. Puntos críticos: f′(x) = 0, más los puntos donde f no es derivable.
4. Tabla de signos de f′ en los intervalos que delimitan → crece (+) / decrece (−).
5. Extremos: donde f′ **cambia de signo**. Da la abscisa **y el valor** f(x).

**Ejemplo (recalculado).** f(x) = x³ − 3x: f′(x) = 3(x − 1)(x + 1). Crece en (−∞, −1) ∪ (1, +∞), decrece en (−1, 1).
**Máximo relativo en (−1, 2)** y **mínimo relativo en (1, −2)**.

**Cuidado.** f′(x) = 0 **no basta** para que haya extremo: en f(x) = (x² + 1)·eˣ, f′(x) = (x + 1)²eˣ se anula en x = −1 pero
nunca es negativa, así que **siempre crece** y no hay extremo ([[mat-t03-e01-crecimiento-y-curvatura-2024]]). Y la PAU
pide «abscisas donde se obtienen y valores que se alcanzan»: da las dos cosas. Concepto: [[mat-monotonia-y-extremos]].

## 7. Curvatura y puntos de inflexión
**La idea.** La segunda derivada dice hacia dónde se curva la gráfica. En la PAU de Andalucía se usa este convenio:
**convexa si f″(x) > 0** (forma de ∪) y **cóncava si f″(x) < 0** (forma de ∩). Un punto de inflexión es donde cambia la
curvatura.

**Lo que hay que saber (orientaciones):**
- Determinación, usando la derivación, de los intervalos de concavidad (f″(x) < 0) y convexidad (f″(x) > 0) de una función.

**Ejemplo (recalculado).** f(x) = x³ − 3x: f″(x) = 6x. Cóncava en (−∞, 0), convexa en (0, +∞) y **punto de inflexión en
(0, 0)**.

**Cuidado.** Hay libros que usan el convenio contrario: en la PAU manda el de las orientaciones (el de arriba). Igual que
antes, f″(x) = 0 no basta: tiene que **cambiar de signo**. Concepto: [[mat-curvatura-e-inflexion]].

## 8. Extremos absolutos y optimización
**La idea.** El máximo absoluto es el valor más alto de toda la función en su dominio. En un intervalo cerrado [a, b] está
siempre en uno de estos sitios: un **punto crítico**, un punto **no derivable** o un **extremo del intervalo**.

**Lo que hay que saber (orientaciones):**
- Uso de la teoría de funciones continuas y de funciones derivables para resolver problemas de extremos relativos y absolutos.
- Resolución de problemas de optimización relacionados con la geometría o con las ciencias experimentales y sociales, e interpretación del resultado obtenido dentro del contexto.

**Extremos absolutos en [a, b]:** calcula f en todos los candidatos y compara. Ejemplo resuelto en
[[mat-t03-e02-extremos-absolutos-a-trozos-2025]]: el mínimo absoluto está en el punto no derivable y el máximo, en un borde.

**Optimización en cuatro pasos.**
1. **Variables y dibujo**: ¿qué hay que hacer máximo o mínimo?
2. **Función a optimizar** y **condición** (la ligadura) que relaciona las variables.
3. Despeja con la condición y deja **una sola variable**; fija su dominio.
4. Deriva, iguala a cero, **comprueba** que es máximo o mínimo (signo de f′ o f″) y **responde en el contexto** con unidades.

**Ejemplo (recalculado, PAU 2026).** Ventana = rectángulo coronado por un semicírculo, perímetro 8 m, máxima luz (área).
Con radio r y altura h del rectángulo: 2h + 2r + πr = 8 → h = (8 − 2r − πr)/2, y A(r) = 2rh + πr²/2. A′(r) = 0 da
**r = 8/(4 + π) ≈ 1,12 m**: ancho ≈ **2,24 m**, altura del rectángulo ≈ **1,12 m**, área ≈ 4,48 m². Resuelto entero en
[[mat-2026-titular]].

```anim
ventana-optima
```

**Cuidado.** El perímetro de la ventana **no incluye** el lado de abajo del semicírculo (está «dentro»). Y no te quedes en
r: el enunciado pide **las dimensiones**. Concepto: [[mat-optimizacion]].

## 9. Representación gráfica de funciones
**La idea.** Juntar todo lo anterior para dibujar la gráfica a mano con lo esencial.

**Lo que hay que saber (orientaciones):**
- Estudio y representación aproximada de funciones polinómicas, racionales, exponenciales, logarítmicas, trigonométricas y definidas a trozos, con límites y derivadas.
- Representación aproximada de y = f(x) indicando: dominio, simetrías, periodicidad, cortes con los ejes, asíntotas, crecimiento y decrecimiento, extremos relativos, concavidad y convexidad y puntos de inflexión.
- Aplicación de los conceptos de límite, continuidad y derivabilidad al esbozo y al estudio de situaciones modelizables mediante funciones.

**Guion de estudio:** dominio → simetrías → cortes con los ejes → asíntotas ([[mat-t02-limites-y-continuidad]]) →
crecimiento y extremos (punto 6) → curvatura e inflexión (punto 7) → tabla de valores → dibujo.

**Cuidado.** Si tu dibujo contradice tus cálculos (una asíntota que la gráfica no respeta, un máximo que «baja»), revisa los
cálculos: el dibujo es una comprobación.

## 10. Leer la gráfica de f y de f′
**Lo que hay que saber (orientaciones):**
- Conocida la representación gráfica de una función o de su derivada, obtener información de la propia función (límites, límites laterales, continuidad, asíntotas, derivabilidad, crecimiento y decrecimiento, etc.).

**Cómo se lee la gráfica de f′:**
- Donde la gráfica de f′ está **por encima del eje**, f **crece**; por debajo, f decrece.
- Donde f′ **corta el eje cambiando de signo**, f tiene un **extremo relativo** (de + a −: máximo; de − a +: mínimo).
- Donde f′ **crece**, f es **convexa**; donde f′ decrece, f es cóncava. Los extremos de f′ son puntos de inflexión de f.

**Cuidado.** Es muy fácil leer la gráfica de f′ como si fuera la de f. Escribe primero en el margen «esto es f′».

## Lo imprescindible
- **f′(a) es la pendiente de la tangente** en x = a. Tangente: y − f(a) = f′(a)(x − a).
- **Regla de la cadena**: deriva lo de fuera y multiplica por la derivada de lo de dentro. Factoriza f′ antes de estudiar su signo.
- **A trozos**: primero continuidad, luego derivadas laterales.
- **f′ > 0 crece, f′ < 0 decrece**; extremo donde f′ **cambia de signo** (no basta con f′ = 0).
- **f″ > 0 convexa (∪), f″ < 0 cóncava (∩)** (convenio de la PAU de Andalucía).
- **Extremos absolutos en [a, b]**: compara críticos, no derivables y bordes.
- **Optimización**: función + condición → una variable → derivar → comprobar → responder con unidades.

## Cómo cae en la PAU
Es el tema más preguntado del Análisis. Lo que ha caído en los exámenes oficiales:
- **Crecimiento y extremos**: 2024 titular B (f(x) = (x − 1/2)·e^(−x²), con extremos absolutos), 2024 suplente B (ln((x² + 1)/x)),
  2025 titular A (ln(x)/x²), 2025 suplente 2 B (1/(1 − |x|)², en (−1, 1)). Ver [[mat-pau-2024]] y [[mat-pau-2025]].
- **Curvatura e inflexión**: 2024 reserva A ((x² + 1)eˣ, resuelto en [[mat-t03-e01-crecimiento-y-curvatura-2024]]) y 2024
  suplente A (arc tg(x + π)).
- **Tangente y normal**: 2024 titular A (ln x y la recta por A(1, 0) y B(e, 1)), 2025 suplente 1 A (en el punto de
  inflexión de (x − 1)eˣ), 2025 suplente 2 B (normal paralela a una tangente).
- **Derivabilidad a trozos con parámetros**: 2024 reserva A, 2025 suplente 2 A ([[mat-t03-e02-extremos-absolutos-a-trozos-2025]]),
  2026 suplente 1.
- **Parámetros con condiciones de derivada**: 2024 titular B, 2026 extraordinaria ([[mat-t03-e03-parametros-de-un-polinomio-2026]]).
- **Optimización**: 2026 ordinaria, la ventana ([[mat-2026-titular]], ver [[mat-pau-2026]]).
- **Modelo oficial 2026-27**: el **E5.2** (optativo) pide los extremos absolutos de una función a trozos en [0, 3] (hasta 1,5
  puntos por estudiar la derivabilidad y los puntos críticos), y el **E3** usa L'Hôpital para un límite con parámetros.

Desde 2027 el examen tiene 7 ejercicios de 2 puntos y **2 de los 5 que respondes son de Análisis** ([[matematicas-ii]]).

## Ejercicios
1. [[mat-t03-e01-crecimiento-y-curvatura-2024]] · crecimiento, curvatura e inflexión (PAU 2024).
2. [[mat-t03-e02-extremos-absolutos-a-trozos-2025]] · derivabilidad a trozos y extremos absolutos (PAU 2025).
3. [[mat-t03-e03-parametros-de-un-polinomio-2026]] · hallar parámetros con la derivada y la tangente (PAU 2026).
4. Ejercicio 1 de [[mat-2026-titular]] · optimización: la ventana (PAU 2026).

Más explicaciones con animaciones en matesenaccion.com: [la derivada](https://matesenaccion.com/2bach/derivada-definicion/),
[reglas de derivación](https://matesenaccion.com/2bach/reglas-derivacion/),
[recta tangente](https://matesenaccion.com/2bach/recta-tangente-normal/),
[crecimiento y extremos](https://matesenaccion.com/2bach/monotonia-extremos/),
[curvatura](https://matesenaccion.com/2bach/curvatura-inflexion/),
[L'Hôpital](https://matesenaccion.com/2bach/regla-lhopital/) y
[optimización](https://matesenaccion.com/2bach/optimizacion/) (ver [[matesenaccion-conceptos]]).

## Dudas abiertas
- Explicación redactada con Claude a partir de las orientaciones oficiales y de los exámenes 2024-2026; todos los ejemplos
  están recalculados con sympy. Falta que la revise un profesor de Matemáticas antes de marcarla como **validada**.
- Preguntas para comprobar que lo has entendido: ¿por qué (x² + 1)eˣ no tiene extremos aunque su derivada se anule? ¿Qué
  dos ecuaciones te da «f es derivable en x = 1»? ¿Dónde puede estar el máximo absoluto de una función en [a, b]?

## Relacionado
[[mat-t02-limites-y-continuidad]] · [[mat-t04-integrales]] · [[mat-t08-resolucion-de-problemas]].

← [[mat-t02-limites-y-continuidad]] · [[mat-t04-integrales]] →

## Registro de iteraciones
- **1 · 2026-12-03:** esqueleto creado a partir de las orientaciones oficiales 2026-2027.
- **2 · 2026-12-07:** separado del antiguo tema «Análisis: límites, derivadas e integrales», que era demasiado grande.
- **3 · 2026-12-07:** ingesta completa: explicación de los 10 puntos con ejemplos recalculados, lo que ha caído en 2024-2026, 3 ejercicios PAU resueltos, el examen de 2026 resuelto, 8 conceptos y 2 animaciones.
