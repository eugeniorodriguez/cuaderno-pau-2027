#!/usr/bin/env python3
"""Lint de la wiki (PROMPT.md §3). Uso: python3 .claude/skills/ingesta-wiki/lint.py [raíz del repo]

Errores (hacen fallar el lint):
  frontmatter incorrecto · enlaces rotos · archivos de raw/ sin página de fuente · páginas huérfanas · nombres duplicados
Avisos (se informan con cifras, no bloquean):
  densidad de enlaces (mín. 8 por página) · enlaces entrantes (mín. 5 en páginas temáticas) · extensión de las páginas
"""
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

RAIZ = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parents[3])
WIKI, RAW = RAIZ / "wiki", RAIZ / "raw"

CAMPOS = ["tags", "tipo", "fuentes", "fecha_creacion", "fecha_actualizacion"]
TIPOS = {"indice", "estado", "registro", "fuente", "asignatura", "tema", "ejercicio", "examen", "concepto", "patron"}
TEMATICAS = {"tema", "concepto", "patron"}       # las que deben recibir al menos 5 enlaces
MIN_ENLACES, MIN_ENTRANTES = 8, 5
EXTENSION = {"tema": (150, 5000), "concepto": (80, 2500), "patron": (80, 2500), "asignatura": (100, 5000)}
ENLACE = re.compile(r"\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|[^\]]*)?\]\]")


def leer(ruta):
    texto = ruta.read_text(encoding="utf-8")
    m = re.match(r"^---\n(.*?)\n---\n?(.*)$", texto, re.S)
    if not m:
        return None, texto
    meta = {}
    for linea in m.group(1).splitlines():
        if ":" in linea:
            k, v = linea.split(":", 1)
            meta[k.strip()] = v.strip()
    return meta, m.group(2)


def lista(valor):
    valor = (valor or "").strip()
    if valor.startswith("[") and valor.endswith("]"):
        return [x.strip().strip("'\"") for x in valor[1:-1].split(",") if x.strip()]
    return [valor] if valor else []


def main():
    errores, avisos = defaultdict(list), defaultdict(list)
    archivos = sorted(WIKI.rglob("*.md"))
    nombres = Counter(a.stem for a in archivos)
    for nombre, n in nombres.items():
        if n > 1:
            errores["nombres duplicados"].append(f"{nombre} ({n} veces)")

    paginas = {}
    for a in archivos:
        meta, cuerpo = leer(a)
        rel = a.relative_to(RAIZ)
        if meta is None:
            errores["frontmatter"].append(f"{rel}: sin frontmatter")
            meta = {}
        elif list(meta) != CAMPOS:
            errores["frontmatter"].append(f"{rel}: campos {list(meta)} (deben ser exactamente {CAMPOS})")
        elif meta["tipo"] not in TIPOS:
            errores["frontmatter"].append(f"{rel}: tipo «{meta['tipo']}» desconocido")
        elif not re.fullmatch(r"\d{4}-\d{2}-\d{2}", meta["fecha_creacion"]) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", meta["fecha_actualizacion"]):
            errores["frontmatter"].append(f"{rel}: fechas con formato AAAA-MM-DD")
        enlaces = [e.strip() for e in ENLACE.findall(cuerpo)]
        paginas[a.stem] = {"ruta": rel, "meta": meta, "cuerpo": cuerpo, "enlaces": enlaces}

    entrantes = defaultdict(set)
    for nombre, p in paginas.items():
        for e in p["enlaces"]:
            if e not in paginas:
                errores["enlaces rotos"].append(f"{p['ruta']}: [[{e}]]")
            elif e != nombre:
                entrantes[e].add(nombre)

    # Archivos de raw/ sin página de fuente (se cuentan los que cita el campo «fuentes» de una página tipo fuente)
    citados = {f for p in paginas.values() if p["meta"].get("tipo") == "fuente" for f in lista(p["meta"].get("fuentes"))}
    for f in sorted(RAW.rglob("*")):
        if f.is_file() and not f.name.startswith("."):
            rel = str(f.relative_to(RAIZ))
            if rel not in citados:
                errores["raw sin página de fuente"].append(rel)

    for nombre, p in paginas.items():
        tipo = p["meta"].get("tipo")
        if nombre != "index" and not entrantes[nombre]:
            errores["páginas huérfanas"].append(str(p["ruta"]))
        if tipo in TEMATICAS | {"asignatura"} and len(set(p["enlaces"])) < MIN_ENLACES:
            avisos["densidad de enlaces"].append(f"{nombre}: {len(set(p['enlaces']))}")
        if tipo in TEMATICAS and len(entrantes[nombre]) < MIN_ENTRANTES:
            avisos["enlaces entrantes"].append(f"{nombre}: {len(entrantes[nombre])}")
        if tipo in EXTENSION:
            palabras = len(re.findall(r"\w+", p["cuerpo"]))
            minimo, maximo = EXTENSION[tipo]
            if not minimo <= palabras <= maximo:
                avisos["extensión"].append(f"{nombre}: {palabras} palabras (entre {minimo} y {maximo})")

    total_enlaces = sum(len(p["enlaces"]) for p in paginas.values())
    print(f"Wiki: {len(paginas)} páginas · {total_enlaces} enlaces · {Counter(p['meta'].get('tipo') for p in paginas.values())}")
    for titulo, cosas in errores.items():
        print(f"\n✗ {titulo}: {len(cosas)}")
        for c in cosas[:15]:
            print(f"   - {c}")
        if len(cosas) > 15:
            print(f"   … y {len(cosas) - 15} más")
    for titulo, cosas in avisos.items():
        print(f"\n⚠ {titulo}: {len(cosas)}")
        for c in cosas[:8]:
            print(f"   - {c}")
        if len(cosas) > 8:
            print(f"   … y {len(cosas) - 8} más")
    n = sum(len(c) for c in errores.values())
    print(f"\n{'✔ Lint sin errores' if n == 0 else f'✗ {n} errores'} · {sum(len(c) for c in avisos.values())} avisos")
    sys.exit(1 if n else 0)


if __name__ == "__main__":
    main()
