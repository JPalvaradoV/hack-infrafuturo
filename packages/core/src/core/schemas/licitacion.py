"""
Contrato de datos compartido — Hack Infra Futuro 2026.

Fuente de verdad de los tipos que `core` entrega al resto del proyecto.
Derivado del pipeline ya en produccion de LicitaCheck (process_data.py).

REGLA DE EQUIPO: para cambiar algo de este archivo, avisar al otro humano
antes. Todo lo demas depende de estos tipos.

Para exportar el contrato como JSON Schema (consumible desde cualquier
lenguaje, incluido TypeScript):
    uv run contrato > docs/contrato.json
"""

from __future__ import annotations

from datetime import date
from enum import StrEnum
from typing import Annotated

from pydantic import BaseModel, BeforeValidator, Field


def _vacio_a_none(v: object) -> object:
    """El pipeline emite '' (no null) cuando la fecha es NaT. Normalizamos."""
    if v == "":
        return None
    return v


Fecha = Annotated[date | None, BeforeValidator(_vacio_a_none)]


class RedFlag(StrEnum):
    """Senales de riesgo detectables sobre una licitacion."""

    PLAZO_CRITICO = "plazo_critico"
    PLAZO_APRETADO = "plazo_apretado"
    PLAZO_CORTO = "plazo_corto"
    PLAZO_LIMITE_LEGAL = "plazo_limite_legal"
    CIERRE_POST_WEEKEND = "cierre_post_weekend"
    DESCRIPCION_CORTA = "descripcion_corta"
    PRIVADA = "privada"
    CLONACION_INTENSA = "clonacion_intensa"
    FRAGMENTACION = "fragmentacion"
    RE_PUBLICACION = "re_publicacion"
    PROVEEDOR_RECURRENTE = "proveedor_recurrente"
    ORGANISMO_ALTO_RIESGO = "organismo_alto_riesgo"


class NivelRiesgo(StrEnum):
    CRITICO = "CRÍTICO"
    ALTO = "ALTO"
    MEDIO = "MEDIO"
    BAJO = "BAJO"


# Rubrica de scoring. El score es la suma de los pesos de los flags
# presentes, truncada en 100.
PESOS_FLAGS: dict[RedFlag, int] = {
    RedFlag.CLONACION_INTENSA: 35,  # patron intencional clarisimo
    RedFlag.PLAZO_CRITICO: 30,  # tiempo fisicamente irreal
    RedFlag.DESCRIPCION_CORTA: 25,  # bases ambiguas = discrecionalidad
    RedFlag.PROVEEDOR_RECURRENTE: 25,  # competencia nominal
    RedFlag.PRIVADA: 22,  # sospechoso, pero hay casos legitimos
    RedFlag.FRAGMENTACION: 20,  # patron mensual menos concentrado
    RedFlag.PLAZO_APRETADO: 18,  # estrecho pero posible
    RedFlag.CIERRE_POST_WEEKEND: 18,  # consume tiempo habil real
    RedFlag.RE_PUBLICACION: 14,  # existen correcciones legitimas
    RedFlag.PLAZO_LIMITE_LEGAL: 10,  # borde legal, debil aislada
    RedFlag.PLAZO_CORTO: 10,  # senal debil, importa al sumar
    RedFlag.ORGANISMO_ALTO_RIESGO: 12,  # se aplica despues del score base
}

# Cortes de score -> nivel de riesgo (limite inferior inclusivo).
UMBRALES_RIESGO: list[tuple[int, NivelRiesgo]] = [
    (81, NivelRiesgo.CRITICO),
    (61, NivelRiesgo.ALTO),
    (31, NivelRiesgo.MEDIO),
    (0, NivelRiesgo.BAJO),
]


def nivel_de_riesgo(score: int) -> NivelRiesgo:
    for corte, nivel in UMBRALES_RIESGO:
        if score >= corte:
            return nivel
    return NivelRiesgo.BAJO


class Licitacion(BaseModel):
    """Una licitacion unica, ya deduplicada por items."""

    id: str = Field(description="Numero de adquisicion de Mercado Publico")
    nombre: str = ""
    descripcion: str = ""
    tipo: str = Field("", description="Ej: 'Licitación Pública Menor a 100 UTM (L1)'")
    organismo: str = "Sin organismo"
    organismo_id: str = Field("", description="ID estable interno, formato ORG_0000")
    region: str = "Sin región"

    fecha_pub: Fecha = None
    fecha_cierre: Fecha = None
    dias_plazo: int | None = Field(None, description="Dias corridos entre publicacion y cierre")

    generico: str = Field("", description="Primer generico; se mantiene por compatibilidad")
    genericos: list[str] = Field(default_factory=list)
    nivel1: str = ""
    nivel2: str = ""

    monto: float | None = Field(None, description="Monto estimado en CLP; solo viene de OCDS")
    oferentes: list[str] = Field(default_factory=list)

    score: int = Field(0, ge=0, le=100)
    riesgo: NivelRiesgo = NivelRiesgo.BAJO
    flags: list[RedFlag] = Field(default_factory=list)


class Organismo(BaseModel):
    id: str
    nombre: str
    count: int = Field(description="Licitaciones unicas del organismo")
    score_promedio: float
    score_max: int
    monto_total: float = 0.0
    monto_count: int = Field(0, description="Licitaciones con monto conocido")


class Conteo(BaseModel):
    nombre: str
    count: int


class Stats(BaseModel):
    total: int
    critico: int = 0
    alto: int = 0
    medio: int = 0
    bajo: int = 0
    regiones: list[Conteo] = Field(default_factory=list)
    tipos: list[Conteo] = Field(default_factory=list)
    nivel1_top: dict[str, int] = Field(default_factory=dict)


class GraphData(BaseModel):
    """Payload completo que consume la web. Equivale a data/graph_data.json."""

    licitaciones: list[Licitacion]
    organismos: list[Organismo]
    stats: Stats


class Documento(BaseModel):
    """Documento adjunto a una licitacion (bases, anexos), scrapeado."""

    licitacion_id: str
    url: str
    titulo: str = ""
    texto: str = Field("", description="Texto extraido; vacio si solo se cacheo el binario")
    cache_path: str | None = Field(None, description="Ruta relativa en cache/")
    obtenido_en: str = Field(description="Timestamp ISO 8601 de la obtencion")
    fuente: str = Field("firecrawl", description="De donde se obtuvo")


def main() -> None:
    """Imprime el contrato como JSON Schema. Entry point: `uv run contrato`."""
    import json

    print(json.dumps(GraphData.model_json_schema(), indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
