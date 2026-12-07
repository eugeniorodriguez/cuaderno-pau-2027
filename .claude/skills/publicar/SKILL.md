---
name: publicar
description: Publica el Cuaderno PAU 2027 (GitHub + Firebase + Worker). Úsala cuando digan «publica», «sube», «despliega», «ponlo en la web».
---

# Publicar

1. Comprueba que no haya otra sesión de Claude escribiendo en el repositorio (`git status` limpio salvo lo tuyo; si hay cambios ajenos, pregunta).
2. Revisa `git status`: **los secretos nunca entran** (`.env*`, `.env.op`, claves). 
3. `npm --prefix app run build` sin errores + `python3 .claude/skills/ingesta-wiki/lint.py` con 0 errores.
4. Commits por área (wiki, app, bot, scripts), con mensaje en español.
5. `git pull --rebase` + `git push`.
6. Despliega Firebase **desde una copia del commit**, nunca desde la carpeta de trabajo:
   `rm -rf /tmp/cuaderno-despliegue && mkdir -p /tmp/cuaderno-despliegue && git archive HEAD | tar -x -C /tmp/cuaderno-despliegue`, copia allí `app/.env` y `app/.env.production` (no están en git), `npm --prefix app ci && npm --prefix app run build` y `firebase deploy` desde esa copia.
7. Usa las etiquetas `desplegado-hosting` y `desplegado-reglas`: despliega solo lo que cambió desde la etiqueta (`git diff --name-only desplegado-hosting HEAD`), y mueve la etiqueta después.
8. El bot: si cambió `app/bot/`, `cd app/bot && npx wrangler deploy`.
9. Verifica que el JS servido coincide con el compilado (compara el nombre con hash de `dist/index.html` con el de la web publicada).
