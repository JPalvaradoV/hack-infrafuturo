"""
Exportador del contrato completo a JSON Schema.

    uv run contrato > docs/contrato.json

**Un contrato, un archivo.** Dos archivos serian dos cosas que mantener
sincronizadas y alguien leyendo el equivocado a las 3 AM. Todos los modelos
salen en un solo bundle: las definiciones viven en `$defs` y `modelos` apunta
a las raices que el resto del proyecto consume.

Antes exportaba solo `GraphData`, en la raiz del documento. Si consumis este
archivo, la forma cambio: lo que antes estaba en la raiz ahora esta en
`$defs/GraphData`.
"""

from __future__ import annotations

import json
from typing import Any

from pydantic import BaseModel
from pydantic.json_schema import models_json_schema

from core.schemas.licitacion import GraphData
from core.schemas.pyme import Corredor, Permiso, PuntajeRamo, Seguro

# Las raices del contrato. Agregar un modelo aca lo publica en docs/contrato.json.
MODELOS: tuple[type[BaseModel], ...] = (
    GraphData,
    Permiso,
    Seguro,
    Corredor,
    PuntajeRamo,
)

TITULO = "Contrato de datos — Hack Infra Futuro 2026"
DESCRIPCION = (
    "Tipos que packages/core entrega al resto del proyecto. GraphData describe "
    "las licitaciones publicas ya scoreadas; Permiso, Seguro, Corredor y "
    "PuntajeRamo describen lo que una pyme de logistica necesita para operar "
    "legalmente y a quien conviene derivarla. Los cuatro modelos del pivote "
    "llevan fuente_url, as_of y verificacion obligatorios."
)


def bundle() -> dict[str, Any]:
    """Arma el contrato completo como un unico JSON Schema con `$defs`."""
    claves, definiciones = models_json_schema(
        [(modelo, "validation") for modelo in MODELOS],
        ref_template="#/$defs/{model}",
    )
    return {
        "$schema": "https://json-schema.org/draft/2020-12/schema",
        "title": TITULO,
        "description": DESCRIPCION,
        "modelos": {modelo.__name__: claves[(modelo, "validation")] for modelo in MODELOS},
        "$defs": definiciones.get("$defs", {}),
    }


def main() -> None:
    """Imprime el contrato como JSON Schema. Entry point: `uv run contrato`."""
    print(json.dumps(bundle(), indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
