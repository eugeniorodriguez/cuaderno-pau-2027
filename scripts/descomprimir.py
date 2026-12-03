"""Descomprime un ZIP de la Junta arreglando los nombres (vienen en cp850) y dejándolos limpios para URLs.
Uso: python3 -I scripts/descomprimir.py fichero.zip carpeta_destino"""
import sys, zipfile, unicodedata, re, os

def limpio(nombre):
    s = unicodedata.normalize("NFD", nombre)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    s = re.sub(r"[^A-Za-z0-9._-]+", "-", s).strip("-")
    return s

zip_path, destino = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(zip_path) as z:
    for info in z.infolist():
        nombre = info.filename
        if not (info.flag_bits & 0x800):  # sin la marca UTF-8 → cp437 por defecto; en realidad es cp850
            try:
                nombre = nombre.encode("cp437").decode("cp850")
            except UnicodeError:
                pass  # Python ya lo decodificó bien (pasa en versiones recientes): se deja como está
        if info.is_dir() or "__MACOSX" in nombre or not nombre.lower().endswith(".pdf"):
            continue
        partes = [limpio(p) for p in nombre.split("/") if p]
        ruta = os.path.join(destino, partes[-1])  # aplanamos subcarpetas
        os.makedirs(destino, exist_ok=True)
        with z.open(info) as src, open(ruta, "wb") as dst:
            dst.write(src.read())
