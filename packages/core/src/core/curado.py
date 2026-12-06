"""
Lectura de la base curada: `data/curated/permisos.yaml` y `seguros.yaml`.

Esto es J2. Los YAML son la transcripcion de
`docs/investigacion-pivote/inv-4-mapa-regulatorio.md`, y este modulo es la
unica puerta por donde entran al resto del proyecto: valida cada fila contra
`Permiso` y `Seguro`, asi que una fila mal escrita falla al cargar y no en la
demo.

**Lo que este modulo no hace es completar.** Si un rubro no tiene filas, la
respuesta es una lista vacia, y la interfaz dice "guia detallada en
preparacion". Nunca "no necesitas permisos": son dos cosas distintas y
confundirlas es el riesgo numero uno del proyecto. Para eso esta
`tiene_guia_completa`.

Alcance real de la base, a hoy: los cuatro arquetipos de `ARQUETIPOS_J2`
(food truck, comida desde la casa, fletes y drones) mas los tramites
transversales. Las otras siete areas de la grilla existen en el enum y no en
los YAML, a proposito.
"""

from __future__ import annotations

from functools import lru_cache
from pathlib import Path
from typing import Any

import yaml

from core.schemas.pyme import Permiso, Rubro, Seguro

# La raiz del repo, subiendo desde packages/core/src/core/curado.py.
RAIZ_REPO = Path(__file__).resolve().parents[4]
DIR_CURADA = RAIZ_REPO / "data" / "curated"

ARCHIVO_PERMISOS = DIR_CURADA / "permisos.yaml"
ARCHIVO_SEGUROS = DIR_CURADA / "seguros.yaml"


def _filas(archivo: Path, clave: str) -> list[dict[str, Any]]:
    """Lee el YAML y devuelve la lista bajo `clave`, fallando claro si no esta."""
    if not archivo.exists():
        raise FileNotFoundError(
            f"no encontre la base curada en {archivo}. Es parte del repo, "
            "no se genera: revisa que no te falte un git pull"
        )
    with archivo.open(encoding="utf-8") as f:
        documento = yaml.safe_load(f)
    if not isinstance(documento, dict) or clave not in documento:
        raise ValueError(f"{archivo.name} tiene que tener una clave `{clave}:` en la raiz")
    filas = documento[clave]
    if not isinstance(filas, list) or not filas:
        raise ValueError(f"{archivo.name}: `{clave}` tiene que ser una lista con al menos una fila")
    return filas


@lru_cache(maxsize=1)
def cargar_permisos() -> tuple[Permiso, ...]:
    """
    Todos los permisos de la base curada, validados.

    Devuelve una tupla y esta cacheada porque la base no cambia en caliente:
    se lee del repo, no de una API. Si cambias el YAML en una sesion larga,
    `cargar_permisos.cache_clear()`.
    """
    return tuple(Permiso(**fila) for fila in _filas(ARCHIVO_PERMISOS, "permisos"))


@lru_cache(maxsize=1)
def cargar_seguros() -> tuple[Seguro, ...]:
    """Todos los seguros de la base curada, validados. Ver `cargar_permisos`."""
    return tuple(Seguro(**fila) for fila in _filas(ARCHIVO_SEGUROS, "seguros"))


def _aplica(fila_rubro: Rubro, pedido: Rubro) -> bool:
    """
    Si una fila de `fila_rubro` corresponde a quien pregunta por `pedido`.

    Vale en los dos sentidos del arbol: quien pregunta por el area
    `transporte` recibe tambien las filas de `logistica_terrestre`, y quien
    pregunta por el sub-rubro recibe solo las suyas.
    """
    return fila_rubro is pedido or fila_rubro.area is pedido


def permisos_de(rubro: Rubro, *, incluir_transversales: bool = True) -> list[Permiso]:
    """
    Los permisos de un rubro, con los transversales al final.

    Los transversales van **despues** y no antes: lo propio del rubro es lo
    que la pyme no sabe, y el inicio de actividades ya lo tiene casi siempre.
    """
    propios = [p for p in cargar_permisos() if _aplica(p.rubro, rubro)]
    if not incluir_transversales or rubro is Rubro.TRANSVERSAL:
        return propios
    return propios + [p for p in cargar_permisos() if p.rubro is Rubro.TRANSVERSAL]


def seguros_de(rubro: Rubro, *, incluir_transversales: bool = True) -> list[Seguro]:
    """Los seguros de un rubro, con los transversales al final. Ver `permisos_de`."""
    propios = [s for s in cargar_seguros() if _aplica(s.rubro, rubro)]
    if not incluir_transversales or rubro is Rubro.TRANSVERSAL:
        return propios
    return propios + [s for s in cargar_seguros() if s.rubro is Rubro.TRANSVERSAL]


def tiene_guia_completa(rubro: Rubro) -> bool:
    """
    Si tenemos normativa propia del rubro, aparte de lo transversal.

    Es la pregunta que la interfaz tiene que hacer **antes** de mostrar una
    lista: en falso, el texto correcto es "guia detallada en preparacion", no
    "no necesitas permisos". Mostrar solo los transversales como si fueran
    todo seria afirmar que basta con eso, y no lo sabemos.
    """
    return bool(permisos_de(rubro, incluir_transversales=False))


def ramos_cmf_de(rubro: Rubro) -> list[int]:
    """
    Los ramos CMF con que se puntea a un corredor para este rubro, ordenados.

    Es la bisagra con el puntaje: con esto J3 sabe en que ramos mirar sin
    tener que conocer los seguros. Incluye los ramos marcados como proxy: cual
    lo es se ve en `Seguro.ramos_son_proxy`, fila por fila.
    """
    return sorted({ramo for s in seguros_de(rubro) for ramo in s.ramos_cmf})
