"""Genera apps/web/data/generado.js a partir de los datos versionados del repo.

Entradas (solo lectura):
- data/curated/corredores_pj_ramos_202512.csv  (CMF, intermediación por ramo, dic-2025)
- data/seed/graph_data.json                    (snapshot de 9.120 licitaciones)
- data/curated/comunas_cut.json                (346 comunas con su código CUT)

Salida: un archivo .js que asigna ``window.DATOS``. Es .js y no .json para que
el sitio funcione también abriendo index.html con doble clic (file:// no deja
hacer fetch).

El puntaje de corredores que se calcula acá es PROVISIONAL: usa los componentes
para los que ya hay datos (experiencia, foco y trayectoria; la cercanía la suma
el navegador según la región de la pyme). Cuando J3 deje ``PuntajeRamo``
calculado en packages/core, este script debe leerlo en vez de calcularlo.

Uso:  uv run python apps/web/scripts/build_data.py
"""

from __future__ import annotations

import csv
import json
import math
import re
from bisect import bisect_left
from collections import Counter, defaultdict
from datetime import UTC, date, datetime
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[3]
CSV_CORREDORES = RAIZ / "data/curated/corredores_pj_ramos_202512.csv"
SEED = RAIZ / "data/seed/graph_data.json"
COMUNAS = RAIZ / "data/curated/comunas_cut.json"
SALIDA = RAIZ / "apps/web/data/generado.js"

# Seguro -> ramos CMF que lo intermedian. Las claves calzan con
# NORMATIVA.seguros en data/normativa.js.
SEGUROS: dict[str, list[int]] = {
    "carga": [17],
    "rc": [15],
    "flota": [10, 16],
    "accidentes": [31, 110, 210],
    "dron": [12],
    "garantia": [24],
    "incendio": [1, 3],
    "terremoto": [4, 6],
    "perdida": [2, 5],
    "robo": [8],
    "cristales": [9],
    "trc": [21],
    "contratista": [20],
    "maquinaria": [22],
    "electronico": [23],
    "rc_prof": [14],
    "agricola": [35],
    "casco_mar": [11],
    "carga_mar": [18],
}
RAMOS_TOTAL = {99, 100, 200}  # subtotales: no se suman a la cartera
PRIMA_MINIMA_MS = 20_000  # filtro duro: M$20.000 al año en el ramo
PESO_EXPERIENCIA = 30
PESO_FOCO = 25
PESO_TRAYECTORIA = 10
FOCO_TOPE = 0.5
TRAYECTORIA_ANIOS = 20
TOP_NACIONAL = 40  # se guardan las mejores del país...
TOP_REGIONAL = 8  # ...y las mejores de cada región, para rankear con cercanía
LICITACIONES_POR_REGION = 6

REGIONES_SEED = {
    "Región de Arica y Parinacota": 15,
    "Región de Tarapacá": 1,
    "Región de Antofagasta": 2,
    "Región de Atacama": 3,
    "Región de Coquimbo": 4,
    "Región de Valparaíso": 5,
    "Región Metropolitana de Santiago": 13,
    "Región del Libertador General Bernardo O´Higgins": 6,
    "Región del Maule": 7,
    "Región del Ñuble": 16,
    "Región del Biobío": 8,
    "Región de la Araucanía": 9,
    "Región de Los Ríos": 14,
    "Región de los Lagos": 10,
    "Región Aysén del General Carlos Ibáñez del Campo": 11,
    "Región de Magallanes y de la Antártica": 12,
}

# Rubro -> categorías (nivel1) de Mercado Público que le calzan. Transporte y
# pesca usan además un patrón sobre el nombre, porque su categoría es amplia.
RUBROS_NIVEL1: dict[str, set[str]] = {
    "transporte": set(),
    "construccion": {
        "Servicios de construcción y mantenimiento",
        "Obras",
        "Obras MINVU",
        "Artículos para estructuras, obras y construcciones",
    },
    "comercio": {
        "Equipos, accesorios y suministros de oficina",
        "Ropa, maletas y productos de aseo personal",
        "Muebles y mobiliario",
        "Muebles, accesorios, electrodomésticos y productos electrónicos",
        "Equipos y suministros de limpieza",
        "Productos de papel",
    },
    "gastronomia": {"Alimentos, bebidas y tabaco"},
    "agro": {
        "Servicios agrícolas, pesqueros, forestales y relacionados con la fauna",
        "Artículos para plantas y animales",
    },
    "pesca": set(),
    "manufactura": {
        "Servicios de producción y fabricación industrial",
        "Artículos de fabricación y producción",
        "Maquinaria para fabricación y transformación industrial",
    },
    "turismo": {"Servicios de Viajes, alimentación, alojamiento y entretenimiento"},
    "servicios": {
        "Servicios profesionales, administrativos y consultorías de gestión empresarial",
        "Servicios basados en ingeniería, ciencias sociales y tecnología de la información",
        "Tecnologías de la información, telecomunicaciones y radiodifusión",
        "Servicios editoriales, de diseño, publicidad, gráficos y artistas",
        "Consultoria",
    },
    "salud": {
        "Salud, servicios sanitarios y alimentación",
        "Servicios de cuidado personal y domésticos",
    },
}
PATRON_LOGISTICA = re.compile(
    r"\bflete|mudanza|traslado de (carga|bienes|mobiliario|materiales|enseres|mercader)"
    r"|transporte de (carga|materiales|mercader|insumos|alimentos|bienes|productos|agua)"
    r"|servicio de transporte|despacho|distribuci[oó]n de|courier|encomienda|\bdron",
    re.IGNORECASE,
)
PATRON_EXCLUIR_LOGISTICA = re.compile(
    r"pasajero|escolar|estudiante|alumno|niñ|escuela|funcionario|paciente|personal"
    r"|no despacho|conductor|acercamiento|movilizaci|cash|actividad",
    re.IGNORECASE,
)
PATRON_PESCA = re.compile(
    r"\bpesca\b|pesquer|acuícol|acuicul|embarcaci|\blancha|marítim", re.IGNORECASE
)


def _anio(fecha: str) -> int | None:
    try:
        return datetime.strptime(fecha, "%d/%m/%Y").year
    except ValueError:
        return None


def _carteras() -> dict[str, dict]:
    cartera: dict[str, dict] = {}
    with CSV_CORREDORES.open(encoding="utf-8") as f:
        for fila in csv.DictReader(f):
            c = cartera.setdefault(
                fila["rut"],
                {
                    "nombre": fila["nombre"].strip(),
                    "region": int(fila["region"]) if fila["region"] else None,
                    "comuna": fila["comuna"].strip().title(),
                    "anio": _anio(fila["fecha_doc_nombramiento"]),
                    "ramos": defaultdict(float),
                    "total": 0.0,
                },
            )
            if not fila["ramo_codigo"]:
                continue
            ramo = int(fila["ramo_codigo"])
            prima = float(fila["prima_M$"] or 0)
            if ramo in RAMOS_TOTAL or prima <= 0:
                continue
            c["ramos"][ramo] += prima
            c["total"] += prima
    return cartera


def corredores() -> dict:
    cartera = _carteras()
    hoy = date.today().year
    seguros: dict[str, list] = {}
    conteos: dict[str, dict[int, int]] = {}
    for seguro, ramos in SEGUROS.items():
        candidatos = []
        for rut, c in cartera.items():
            prima = sum(c["ramos"].get(r, 0.0) for r in ramos)
            if prima > 0:
                candidatos.append((rut, c, prima))
        # Percentil nacional del log de la prima, entre quienes intermedian el ramo.
        logs = sorted(math.log(p) for _, _, p in candidatos)
        filas = []
        for rut, c, prima in candidatos:
            if prima < PRIMA_MINIMA_MS:
                continue
            pct = bisect_left(logs, math.log(prima)) / max(len(logs) - 1, 1)
            foco = prima / c["total"] if c["total"] else 0.0
            anios = hoy - c["anio"] if c["anio"] else 0
            exp = PESO_EXPERIENCIA * pct
            fo = PESO_FOCO * min(foco, FOCO_TOPE) / FOCO_TOPE
            tr = PESO_TRAYECTORIA * min(anios / TRAYECTORIA_ANIOS, 1)
            filas.append(
                {
                    "rut": rut,
                    "n": c["nombre"],
                    "r": c["region"],
                    "c": c["comuna"],
                    "a": c["anio"],
                    "p": round(prima),
                    "f": round(foco, 3),
                    # componentes del puntaje (PuntajeRamo.componentes)
                    "k": {
                        "experiencia": round(exp, 1),
                        "foco": round(fo, 1),
                        "trayectoria": round(tr, 1),
                    },
                    "b": round(exp + fo + tr, 2),
                }
            )
        filas.sort(key=lambda x: -x["b"])
        conteos[seguro] = dict(Counter(x["r"] for x in filas if x["r"]))
        guardar = {x["rut"] for x in filas[:TOP_NACIONAL]}
        por_region: dict[int, int] = defaultdict(int)
        for x in filas:
            if por_region[x["r"]] < TOP_REGIONAL:
                guardar.add(x["rut"])
                por_region[x["r"]] += 1
        seguros[seguro] = [x for x in filas if x["rut"] in guardar]
    return {"seguros": seguros, "conteos": conteos, "total_corredoras": len(cartera)}


def _rubros_de(lic: dict) -> list[str]:
    nombre = lic["nombre"]
    rubros = [r for r, cats in RUBROS_NIVEL1.items() if lic.get("nivel1") in cats]
    es_logistica = lic.get("nivel2") == "Transporte de correo y carga" or bool(
        PATRON_LOGISTICA.search(nombre)
    )
    if es_logistica and not PATRON_EXCLUIR_LOGISTICA.search(nombre):
        rubros.append("transporte")
    if PATRON_PESCA.search(nombre):
        rubros.append("pesca")
    return rubros


def licitaciones() -> dict:
    datos = json.loads(SEED.read_text(encoding="utf-8"))
    grupos: dict[str, dict[int, list]] = defaultdict(lambda: defaultdict(list))
    for lic in datos["licitaciones"]:
        region = REGIONES_SEED.get(lic.get("region") or "")
        if region is None:
            continue
        fila = {
            "id": lic["id"],
            "n": lic["nombre"].strip(),
            "o": lic["organismo"].strip(),
            "t": lic.get("tipo") or "",
            "cierre": lic.get("fecha_cierre") or "",
            "riesgo": lic["riesgo"],
            "s": lic["score"],
        }
        for rubro in _rubros_de(lic):
            grupos[rubro][region].append(fila)
    salida: dict[str, dict] = {}
    for rubro, regiones in grupos.items():
        salida[rubro] = {}
        for region, filas in regiones.items():
            filas.sort(key=lambda x: x["cierre"], reverse=True)
            salida[rubro][region] = {"total": len(filas), "top": filas[:LICITACIONES_POR_REGION]}
    return salida


def comunas() -> dict:
    """Lista oficial de comunas: [cut, nombre, region], con su fuente."""
    datos = json.loads(COMUNAS.read_text(encoding="utf-8"))
    return {
        "fuente": f"{datos['norma']}. Publicado por {datos['publicado_por']}",
        "fuente_url": datos["fuente_url"],
        "as_of": datos["as_of"],
        "verificacion": datos["verificacion"],
        "lista": [[c["cut"], c["nombre"], c["region"]] for c in datos["comunas"]],
    }


def main() -> None:
    datos = {
        "generado": datetime.now(UTC).isoformat(timespec="seconds"),
        "fuentes": {
            "corredores": "CMF, FECU corredores PJ, Cuadro Técnico de Intermediación por Ramos, "
            "periodo 202512 (consultado 2026-12-05)",
            "licitaciones": "Mercado Público vía snapshot de LicitaCheck (2026-12-05)",
        },
        "corredores": corredores(),
        "licitaciones": licitaciones(),
        "comunas": comunas(),
    }
    SALIDA.parent.mkdir(parents=True, exist_ok=True)
    cuerpo = json.dumps(datos, ensure_ascii=False, separators=(",", ":"))
    SALIDA.write_text(
        "// Generado por apps/web/scripts/build_data.py. No editar a mano.\n"
        f"window.DATOS = {cuerpo};\n",
        encoding="utf-8",
    )
    corr = {k: len(v) for k, v in datos["corredores"]["seguros"].items()}
    lics = {k: sum(r["total"] for r in v.values()) for k, v in datos["licitaciones"].items()}
    kb = SALIDA.stat().st_size // 1024
    print(f"OK {SALIDA.relative_to(RAIZ)} ({kb} KB)\n  corredores {corr}\n  licitaciones {lics}")


if __name__ == "__main__":
    main()
