"""Genera apps/web/data/generado.js a partir de los datos versionados del repo.

Entradas (solo lectura):
- data/curated/corredores_pj_ramos_202512.csv  (CMF, intermediación por ramo, dic-2025)
- data/seed/graph_data.json                    (snapshot de 9.120 licitaciones, todas cerradas)
- cache/licitaciones_abiertas.json             (las ABIERTAS, si ya se bajaron)

Las del seed sirven como contexto ("en tu rubro y tu región se licitaron N"),
nunca como lista para postular: la última cerró el 2026-08-21. Las abiertas las
baja ``fetch_abiertas.py`` a ``cache/``; si el archivo no existe, el sitio
funciona igual y lo dice.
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
ABIERTAS = RAIZ / "cache/licitaciones_abiertas.json"
RUBROS_ABIERTAS = RAIZ / "cache/rubros_abiertos.json"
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


# Las abiertas vienen de la API OCDS, que no entrega el nivel1 del seed: solo
# titulo, descripcion y el codigo UNSPSC del item. Asi que se clasifican por
# palabras, igual que ya se hacia con transporte y pesca. Las palabras salen de
# los mismos nombres de categoria que mapea RUBROS_NIVEL1, para no inventar un
# vocabulario nuevo. Eso deja falsos positivos, y la web lo dice.
PATRONES_RUBRO: dict[str, re.Pattern[str]] = {
    "construccion": re.compile(
        r"construcc|obras?\b|edificaci|pavimenta|mejoramiento (de )?(depend|infraestruct|sede)"
        r"|reposici[oó]n|ampliaci[oó]n de|conservaci[oó]n (de )?(vial|camino)|alcantarillado"
        r"|agua potable rural|urbanizaci",
        re.IGNORECASE,
    ),
    "comercio": re.compile(
        r"suministro de (articulos|insumos|utiles|mobiliario|vestuario)|utiles de (oficina|aseo)"
        r"|mobiliario|vestuario|articulos de (escritorio|aseo)|papeleria",
        re.IGNORECASE,
    ),
    "gastronomia": re.compile(
        r"alimentaci[oó]n|raciones|servicio de casino|v[ií]veres|abarrotes|panaderia|catering",
        re.IGNORECASE,
    ),
    "agro": re.compile(
        r"agricol|forestal|riego|fertilizante|semilla|ganad|pecuari|vivero|poda|fitosanitari",
        re.IGNORECASE,
    ),
    "manufactura": re.compile(
        r"fabricaci[oó]n|maestranza|confecci[oó]n de|maquinaria industrial|soldadura|torneria",
        re.IGNORECASE,
    ),
    "turismo": re.compile(
        r"alojamiento|hoteler|hospedaje|servicio de turismo|camping|guia tur[ií]stic",
        re.IGNORECASE,
    ),
    "servicios": re.compile(
        r"consultor[ií]a|asesor[ií]a|estudio de|servicios profesionales|desarrollo de software"
        r"|soporte inform|licencias de software|dise[nñ]o (grafico|de)|publicidad|capacitaci[oó]n"
        r"|servicios? de (aseo|limpieza|vigilancia|seguridad)|mantenci[oó]n de (depend|oficina)",
        re.IGNORECASE,
    ),
    "salud": re.compile(
        r"insumos? m[eé]dic|farmac|medicamento|dental|kinesiolog|cesfam|hospital|cl[ií]nic",
        re.IGNORECASE,
    ),
}


def _clasificacion_modelo() -> dict:
    """Lo que clasifico el modelo de Velum, si alguien corrio clasificar_rubros.py.

    Es un archivo de cache como cualquier otro: si no esta, se clasifica con
    palabras clave y el sitio lo dice. Nunca se llama al modelo desde aca.
    """
    if not RUBROS_ABIERTAS.exists():
        return {}
    return json.loads(RUBROS_ABIERTAS.read_text(encoding="utf-8"))


def _rubros_abiertos(lic: dict) -> list[str]:
    """Rubros de una licitacion abierta, por palabras del titulo y la descripcion."""
    texto = f"{lic.get('nombre') or ''} {lic.get('descripcion') or ''}"
    rubros = [r for r, patron in PATRONES_RUBRO.items() if patron.search(texto)]
    if PATRON_LOGISTICA.search(texto) and not PATRON_EXCLUIR_LOGISTICA.search(texto):
        rubros.append("transporte")
    if PATRON_PESCA.search(texto):
        rubros.append("pesca")
    return rubros


def abiertas() -> dict:
    """Las licitaciones que todavia se pueden postular, por rubro y region.

    Sin el archivo de cache devuelve ``{"hay": False}``: el sitio tiene que
    poder decir "no las tenemos" en vez de mostrar cerradas como si sirvieran.
    """
    if not ABIERTAS.exists():
        return {"hay": False}
    bruto = json.loads(ABIERTAS.read_text(encoding="utf-8"))
    clasif = _clasificacion_modelo()
    del_modelo = clasif.get("rubros") or {}
    hoy = date.today()
    por_modelo = 0
    por_palabras = 0
    grupos: dict[str, dict[int, list]] = defaultdict(lambda: defaultdict(list))
    vigentes = 0
    sin_rubro = 0
    for lic in bruto.get("licitaciones") or []:
        cierre = lic.get("fecha_cierre") or ""
        try:
            if date.fromisoformat(cierre) <= hoy:
                continue
        except ValueError:
            continue
        region = REGIONES_SEED.get((lic.get("region") or "").strip())
        if region is None:
            continue
        vigentes += 1
        fila = {
            "id": lic["id"],
            "n": (lic.get("nombre") or "").strip(),
            "o": (lic.get("organismo") or "").strip(),
            "t": lic.get("tipo") or "",
            "cierre": cierre,
        }
        # El modelo manda cuando lo clasifico: mira el texto entero y acierta donde
        # la expresion regular no ("mejoramiento de dependencias del CESFAM" es
        # construccion, no salud). "ninguno" es una respuesta valida y deja la
        # licitacion sin rubro, en vez de forzarle uno.
        dicho = del_modelo.get(lic["id"])
        if dicho:
            por_modelo += 1
            rubros = [dicho["rubro"]] if dicho["rubro"] in RUBROS_NIVEL1 else []
        else:
            por_palabras += 1
            rubros = _rubros_abiertos(lic)
        if not rubros:
            sin_rubro += 1
        for rubro in rubros:
            grupos[rubro][region].append(fila)
    salida: dict[str, dict] = {}
    for rubro, regiones in grupos.items():
        salida[rubro] = {}
        for region, filas in regiones.items():
            # Primero la que cierra antes: es la que hay que mirar hoy.
            filas.sort(key=lambda x: x["cierre"])
            salida[rubro][region] = {"total": len(filas), "top": filas[:LICITACIONES_POR_REGION]}
    return {
        "hay": True,
        "fuente": bruto.get("fuente", ""),
        "fuente_url": bruto.get("fuente_url", ""),
        "consultado_en": bruto.get("consultado_en", ""),
        "revisadas": bruto.get("candidatas_revisadas", 0),
        "no_leidas": bruto.get("no_leidas", 0),
        "vigentes": vigentes,
        "sin_rubro": sin_rubro,
        "clasificador": {
            "modelo": clasif.get("modelo", ""),
            "fuente": clasif.get("fuente", ""),
            "consultado_en": clasif.get("consultado_en", ""),
            "con_modelo": por_modelo,
            "con_palabras": por_palabras,
        },
        "por_rubro": salida,
    }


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
        "abiertas": abiertas(),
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
    ab = datos["abiertas"]
    if ab["hay"]:
        por = {k: sum(r["total"] for r in v.values()) for k, v in ab["por_rubro"].items()}
        print(f"  abiertas {ab['vigentes']} vigentes, {ab['sin_rubro']} sin rubro: {por}")
        cl = ab["clasificador"]
        if cl["con_modelo"]:
            print(
                f"  rubros: {cl['con_modelo']} con {cl['modelo']}, "
                f"{cl['con_palabras']} con palabras clave"
            )
        else:
            print("  rubros: todos con palabras clave (corre clasificar_rubros.py)")
    else:
        print("  abiertas: sin cache/licitaciones_abiertas.json (corre fetch_abiertas.py)")


if __name__ == "__main__":
    main()
