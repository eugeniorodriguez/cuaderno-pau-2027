---
tags: [biologia, ejercicio, pau-2024, chargaff]
tipo: ejercicio
fuentes: [raw/pau/biologia/2024/Examen_Titular-A_BIOLOGIA.pdf, raw/pau/biologia/2024/Criterios_Titular-A_BIOLOGIA.pdf]
fecha_creacion: 2026-12-08
fecha_actualizacion: 2026-12-08
---
# Porcentajes de bases en cinco patógenos (reglas de Chargaff)

**PAU 2024 · Titular A · Bloque B, pregunta B.1 (1 punto)** · Tema: [[bio-t05-adn-genomas-y-replicacion]] · Fuente: [[bio-pau-2024]]

## Enunciado
En el laboratorio se analiza la secuencia de nucleótidos del genoma de varios agentes patógenos, y la única información
disponible es el porcentaje de adenina presente en las mismas, y el tipo de ácido nucleico de dichos patógenos. Las
muestras son: a) viroide aislado de planta de aguacate, 29 % adenina, ARN monocatenario; b) coronavirus aislado de
secreción nasal humana, 31 % adenina, ARN monocatenario; c) bacteria *Salmonella enteritidis* aislada de muestras de heces
humanas, 22 % adenina, ADN bicatenario; d) Parvovirus aislado de epitelio intestinal de perro, 27 % adenina, ADN
monocatenario; e) Birnavirus aislado de piel de gallina, 32 % adenina, ARN bicatenario. Teniendo en cuenta esta
información, deduzca de manera razonada, cuando sea posible, el porcentaje de las restantes bases nitrogenadas en cada una
de las muestras biológicas [1].

## Resolución
**La herramienta** ([[bio-t05-adn-genomas-y-replicacion#3. Problemas de ADN: Chargaff, secuencias complementarias y temperatura de fusión (B.1.2)|punto 3]], concepto [[bio-reglas-de-chargaff]]): en un ácido nucleico de **doble cadena**, cada
base está emparejada con su complementaria, así que %A = %T (o %U en ARN) y %G = %C. En uno de **cadena sencilla** no hay
emparejamiento obligado y no se puede deducir nada.

**Primero, clasifica cada muestra por el número de cadenas** (la frase «cuando sea posible» es la pista):

| Muestra | Ácido nucleico | ¿Se puede? | Resultado |
|---|---|---|---|
| a) viroide | ARN monocatenario | No | No hay complementariedad que aplicar |
| b) coronavirus | ARN monocatenario | No | Mismo caso |
| c) *Salmonella* | ADN bicatenario | Sí | **T = 22 %; G = C = 28 %** |
| d) parvovirus | ADN monocatenario | No | No hay complementariedad que aplicar |
| e) birnavirus | ARN bicatenario | Sí | **U = 32 %; G = C = 18 %** |

**Los cálculos (recalculados).**
- c) A = T = 22 % → A + T = 44 % → G + C = 100 − 44 = 56 % → **G = C = 28 %**.
- e) Es ARN: la pareja de la A es el **uracilo**. A = U = 32 % → A + U = 64 % → G + C = 36 % → **G = C = 18 %**.

Comprobación: 22 + 22 + 28 + 28 = 100 y 32 + 32 + 18 + 18 = 100.

## Cuidado
- En e) el error típico es escribir «32 % de timina»: en el ARN no hay timina, hay **uracilo**
  ([[bio-t04-acidos-nucleicos-y-vitaminas#2. ADN y ARN (A.3.4)|tema 4, punto 2]]).
- En las monocatenarias no inventes porcentajes ni repartas a partes iguales: la respuesta puntuable es **«no se puede
  deducir»**, razonando que no hay cadena complementaria.
- Que un patógeno sea un virus o una bacteria no importa: solo importa si su ácido nucleico tiene **una o dos cadenas**
  ([[bio-genoma-procariota-y-eucariota]] explica el genoma bacteriano).

## Cómo puntúa la PAU
Según los criterios oficiales, 0,2 puntos por muestra: a), b) y d), por razonar que al ser monocatenario no se puede
utilizar la complementariedad; c) 22 % T, 28 % C, 28 % G; e) 32 % U, 18 % C, 18 % G. En 2024 las preguntas del bloque B
(razonamiento) valían 1 punto.

**Comprobación:** porcentajes recalculados (suma 100 % en c y e) y contrastados con los criterios oficiales. El mismo
razonamiento sirve para la temperatura de fusión: el ADN de *Salmonella* (56 % de G + C) se desnaturalizaría a más
temperatura que uno con menos G + C (ver [[bio-gen-y-alelo]] y [[bio-replicacion-semiconservativa]] para el resto del bloque).

Volver al tema [[bio-t05-adn-genomas-y-replicacion]] · Otros ejercicios: [[bio-t05-e01-replicacion-en-una-bacteria-2026]] · [[bio-t05-e02-horquilla-de-replicacion-2024]].
