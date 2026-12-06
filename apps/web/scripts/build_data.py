"""Genera apps/web/data/generado.js a partir de los datos versionados del repo.

Entradas (solo lectura):
- data/curated/corredores_pj_ramos_202512.csv  (CMF, intermediación por ramo, dic-2025)
- data/seed/graph_data.json                    (snapshot de 9.120 licitaciones)

Salida: un archivo .js que asigna ``window.DATOS``. Es .js y no .json para que
el sitio funcione también abriendo index.html con doble clic (file:// no deja
hacer fetch).

El puntaje de corredores que se calcula acá es PROVISIONAL: usa los componentes
para los que ya hay datos (experiencia, foco y trayectoria; la cercanía la suma
el navegador según la región de la pyme). Cuando exista ``PuntajeRamo`` en
packages/core, este script debe leerlo en vez de calcularlo.

Uso:  uv run python apps/web/scripts/build_data.py
"""

from __future__ import annotations

import csv
import json
import math
import re
from bisect import bisect_left
from collections import defaultdict
from datetime import UTC, date, datetime
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[3]
CSV_CORREDORES = RAIZ / "data/curated/corredores_pj_ramos_202512.csv"
SEED = RAIZ / "data/seed/graph_data.json"
SALIDA = RAIZ / "apps/web/data/generado.js"

# Seguro que necesita la pyme -> ramos CMF que lo intermedian.
SEGUROS: dict[str, list[int]] = {
    "carga": [17],
    "rc": [15],
    "flota": [10, 16],
    "accidentes": [31, 110, 210],
    "dron": [12],
    "garantia": [24],
}
# Ramos que son subtotales, no se suman a la cartera.
RAMOS_TOTAL = {99, 100, 200}
PRIMA_MINIMA_MS = 20_000  # filtro duro: M$20.000 al año en el ramo
PESO_EXPERIENCIA = 30
PESO_FOCO = 25
PESO_TRAYECTORIA = 10
FOCO_TOPE = 0.5
TRAYECTORIA_ANIOS = 20

# Nombres del seed -> código CMF de región.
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

PATRON_LOGISTICA = re.compile(
    r"\bflete|mudanza|traslado de (carga|bienes|mobiliario|materiales|enseres|mercader)"
    r"|transporte de (carga|materiales|mercader|insumos|alimentos|bienes|productos|agua)"
    r"|servicio de transporte|despacho|distribuci[oó]n de|courier|encomienda|\bdron",
    re.IGNORECASE,
)
PATRON_EXCLUIR = re.compile(
    r"pasajero|escolar|estudiante|alumno|niñ|escuela|funcionario|paciente|personal"
    r"|no despacho|conductor|acercamiento|movilizaci|cash|actividad",
    re.IGNORECASE,
)


def _anio(fecha: str) -> int | None:
    try:
        return datetime.strptime(fecha, "%d/%m/%Y").year
    except ValueError:
        return None


def corredores() -> dict:
    cartera: dict[str, dict] = {}
    with CSV_CORREDORES.open(encoding="utf-8") as f:
        for fila in csv.DictReader(f):
            rut = fila["rut"]
            c = cartera.setdefault(
                rut,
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

    hoy = date.today().year
    salida: dict[str, list] = {}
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
            base = (
                PESO_EXPERIENCIA * pct
                + PESO_FOCO * min(foco, FOCO_TOPE) / FOCO_TOPE
                + PESO_TRAYECTORIA * min(anios / TRAYECTORIA_ANIOS, 1)
            )
            filas.append(
                {
                    "rut": rut,
                    "n": c["nombre"],
                    "r": c["region"],
                    "c": c["comuna"],
                    "a": c["anio"],
                    "p": round(prima),
                    "f": round(foco, 3),
                    "pc": round(pct, 3),
                    "b": round(base, 2),
                }
            )
        filas.sort(key=lambda x: -x["b"])
        salida[seguro] = filas
    return {"seguros": salida, "total_corredoras": len(cartera)}


def licitaciones() -> list[dict]:
    datos = json.loads(SEED.read_text(encoding="utf-8"))
    filas = []
    for lic in datos["licitaciones"]:
        texto = lic["nombre"]
        es_logistica = lic.get("nivel2") == "Transporte de correo y carga" or bool(
            PATRON_LOGISTICA.search(texto)
        )
        if not es_logistica or PATRON_EXCLUIR.search(texto):
            continue
        region = REGIONES_SEED.get(lic.get("region") or "")
        if region is None:
            continue
        filas.append(
            {
                "id": lic["id"],
                "n": lic["nombre"].strip(),
                "o": lic["organismo"].strip(),
                "r": region,
                "t": lic.get("tipo") or "",
                "cierre": lic.get("fecha_cierre") or "",
                "m": lic.get("monto"),
                "riesgo": lic["riesgo"],
                "s": lic["score"],
            }
        )
    filas.sort(key=lambda x: x["cierre"], reverse=True)
    return filas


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
    }
    SALIDA.parent.mkdir(parents=True, exist_ok=True)
    cuerpo = json.dumps(datos, ensure_ascii=False, separators=(",", ":"))
    SALIDA.write_text(
        "// Generado por apps/web/scripts/build_data.py. No editar a mano.\n"
        f"window.DATOS = {cuerpo};\n",
        encoding="utf-8",
    )
    conteo = {k: len(v) for k, v in datos["corredores"]["seguros"].items()}
    print(
        f"OK {SALIDA.relative_to(RAIZ)}: corredores {conteo}, "
        f"licitaciones {len(datos['licitaciones'])}"
    )


if __name__ == "__main__":
    main()
