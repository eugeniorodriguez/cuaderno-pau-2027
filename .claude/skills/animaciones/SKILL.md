---
name: animaciones
description: Crea o ajusta animaciones PixiJS de la app. Úsala cuando digan «hazme una animación de…», «anima esto», «va muy rápida», «no se ve en el móvil».
---

# Animaciones (PixiJS)

- Cada animación es `app/src/anim/<nombre>.js` y exporta por defecto `(app, { colores, fuente, reducido }) => void` (puede devolver una función de limpieza). Regístrala en `REGISTRO` de `app/src/anim/index.js`.
- Se incrusta en la wiki con un bloque de código de lenguaje `anim` cuyo contenido es el nombre.
- Obligatorio: selector de velocidad, respetar `prefers-reduced-motion` (`reducido`), usar los colores del tema (`colores`), números con coma decimal, y en móvil (375 px) ningún texto tapado por el selector.
- Los valores que muestre la animación tienen que ser **correctos**: compruébalos con sympy.
- Pruébala en el navegador en escritorio **y** en móvil, en claro **y** en oscuro, antes de darla por buena. `npm --prefix app run build` sin errores.
