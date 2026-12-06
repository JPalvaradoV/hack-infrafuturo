"""Baja el contacto público de cada corredora desde su ficha en la CMF.

Para cada corredora persona jurídica que usa la web (las de
``apps/web/data/generado.js``), lee su ficha de Identificación en el registro
público de la CMF: teléfono, domicilio, comuna, ciudad y nombre de fantasía.

- Todo lo bajado queda en ``cache/cmf/`` (el listado y cada ficha), así que se
  puede correr de nuevo sin volver a pedir lo que ya está.
- Escribe ``apps/web/data/contactos.js`` (``window.CONTACTOS``), con la fuente
  y la fecha de consulta de cada ficha. No toca ``generado.js``.
- Solo personas jurídicas: las personas naturales quedan fuera para no exponer
  datos personales (inv-5 §2.5).
- Una petición por segundo, para no cargar el sitio de la CMF.

Uso:  uv run python apps/web/scripts/fetch_contactos_cmf.py
"""

from __future__ import annotations

import html
import json
import re
import time
from datetime import date
from pathlib import Path

import httpx

RAIZ = Path(__file__).resolve().parents[3]
GENERADO = RAIZ / "apps/web/data/generado.js"
CACHE = RAIZ / "cache/cmf"
SALIDA = RAIZ / "apps/web/data/contactos.js"
BASE = "https://www.cmfchile.cl/institucional/mercados/"
LISTADO = BASE + "consulta_busqueda.php?mercado=S"
PAUSA_S = 1.0
CAMPOS = {
    "Nombre de fantasía": "fantasia",
    "Teléfono": "tel",
    "Domicilio": "dom",
    "Comuna": "comuna",
    "Ciudad": "ciudad",
    "Tipo de persona": "tipo",
}
# Otros rótulos de la ficha: si un campo viene vacío, el siguiente rótulo no es su valor.
ROTULOS = set(CAMPOS) | {
    "Vigencia",
    "R.U.T",
    "Código de la institución",
    "Nombre / Razón Social",
    "Número de inscripción",
    "Tipo documento nombramiento",
    "Nro. documento nombramiento",
    "Fecha documento nombramiento",
    "Región",
    "Casilla",
}


def ruts_de_la_web() -> set[str]:
    texto = GENERADO.read_text(encoding="utf-8")
    datos = json.loads(texto[texto.index("{") : texto.rindex("}") + 1])
    return {k["rut"] for lista in datos["corredores"]["seguros"].values() for k in lista}


def _texto(pagina: str) -> list[str]:
    pagina = re.sub(r"(?s)<script.*?</script>|<style.*?</style>", "", pagina)
    partes = re.split(r"<[^>]+>", pagina)
    return [t for t in (html.unescape(p).strip() for p in partes) if t]


def leer_ficha(pagina: str) -> dict:
    trozos = _texto(pagina)
    ficha = {}
    for i, t in enumerate(trozos[:-1]):
        if t in CAMPOS and CAMPOS[t] not in ficha:
            valor = trozos[i + 1]
            # Un campo vacío deja al siguiente rótulo como "valor": se descarta.
            if valor not in ROTULOS:
                ficha[CAMPOS[t]] = valor
    return ficha


def main() -> None:
    CACHE.mkdir(parents=True, exist_ok=True)
    agente = {"User-Agent": "Mozilla/5.0 (Guia de Ruta, hackathon)"}
    cliente = httpx.Client(timeout=30, headers=agente)

    listado = CACHE / "listado.html"
    if not listado.exists():
        listado.write_text(cliente.get(LISTADO).text, encoding="utf-8")
    patron = r'(entidad\.php\?[^"]*?rut=(\d+)[^"]*?tipoentidad=CSJUR[^"]*)'
    enlaces = dict(re.findall(patron, listado.read_text(encoding="utf-8")))
    enlaces = {rut: html.unescape(url) for url, rut in enlaces.items()}

    contactos: dict[str, dict] = {}
    faltan = sorted(ruts_de_la_web())
    for n, rut in enumerate(faltan, 1):
        url = enlaces.get(rut)
        if not url:
            continue  # no está como persona jurídica vigente en el listado
        archivo = CACHE / f"{rut}.json"
        if archivo.exists():
            ficha = json.loads(archivo.read_text(encoding="utf-8"))
            contactos[rut] = {k: v for k, v in ficha.items() if v not in ROTULOS}
            continue
        try:
            r = cliente.get(BASE + url)
            r.raise_for_status()
        except httpx.HTTPError as e:
            print(f"  {rut}: {e}")
            continue
        ficha = leer_ficha(r.text)
        if ficha.get("tipo") != "Persona Jurídica":
            continue
        ficha.pop("tipo", None)
        ficha["url"] = BASE + url
        ficha["consultado"] = date.today().isoformat()
        archivo.write_text(json.dumps(ficha, ensure_ascii=False), encoding="utf-8")
        contactos[rut] = ficha
        if n % 25 == 0:
            print(f"  {n}/{len(faltan)}")
        time.sleep(PAUSA_S)

    cuerpo = json.dumps(
        {
            "fuente": "CMF, registro de corredores de seguros persona jurídica, "
            "ficha de Identificación",
            "verificacion": "texto_leido",
            "contactos": contactos,
        },
        ensure_ascii=False,
        separators=(",", ":"),
    )
    SALIDA.write_text(
        "// Generado por apps/web/scripts/fetch_contactos_cmf.py. No editar a mano.\n"
        f"window.CONTACTOS = {cuerpo};\n",
        encoding="utf-8",
    )
    print(f"OK {SALIDA.relative_to(RAIZ)}: {len(contactos)} de {len(faltan)} corredoras con ficha")


if __name__ == "__main__":
    main()
