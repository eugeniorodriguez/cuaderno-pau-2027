# Preparación PAU 2027

App para preparar la **PAU de Andalucía (junio de 2027)**: temario explicado, exámenes PAU resueltos, una wiki de
conceptos enlazados, agenda, progreso y un bot de ayuda que responde con tus apuntes.

Hecha con **Claude Code** (de pago) a partir del encargo de [PROMPT.md](PROMPT.md). El código y el contenido de este
repositorio son gratuitos: descárgalo, cámbialo y hazte la tuya.

**Para alumnos:** [MANUAL.md](MANUAL.md) (instalarla en el móvil, entrar y usar a Plati).

## Hazte la tuya
1. Abre [PROMPT.md](PROMPT.md), cambia lo que va entre [corchetes] por tus datos.
2. Abre Claude Code en una carpeta vacía y pégalo. Trabajará por fases y parará en cada una para que la revises.

## Probar esta app
```bash
npm --prefix app install
npm --prefix app run dev
```
Abre http://localhost:5174. Sin configurar Firebase funciona en modo local.

## El bot de ayuda («Plati»)
Responde solo con el material de Preparación PAU usando un modelo gratuito de NVIDIA (build.nvidia.com). La clave nunca llega al
navegador: en desarrollo la usa un middleware de Vite (`NVIDIA_API_KEY`, sin prefijo `VITE_`) y en producción un Cloudflare
Worker gratuito (`app/bot/`) que además comprueba que hayas entrado con Google. Si no hay clave o la IA falla, busca en la wiki.

## De dónde salen los datos
- Orientaciones y exámenes: [web oficial de la Junta de Andalucía](https://www.juntadeandalucia.es/economiaconocimientoempresasyuniversidad/sguit/g_b_examenes_anteriores.php) (scraping despacio, con copia local). Los derechos de los exámenes son de sus autores; aquí solo se recopilan para estudiar.
- Matemáticas II: conceptos y animaciones de [matesenaccion.com](https://matesenaccion.com).
- Las explicaciones de la wiki están redactadas con Claude a partir de esas fuentes: si ves un error, abre un *issue*.
