"""El contrato tiene que validar los datos reales del seed."""

from pathlib import Path

import pytest
from core.schemas import GraphData, NivelRiesgo, nivel_de_riesgo

SEED = Path(__file__).parents[3] / "data" / "seed" / "graph_data.json"


@pytest.mark.parametrize(
    ("score", "esperado"),
    [
        (0, NivelRiesgo.BAJO),
        (30, NivelRiesgo.BAJO),
        (31, NivelRiesgo.MEDIO),
        (60, NivelRiesgo.MEDIO),
        (61, NivelRiesgo.ALTO),
        (80, NivelRiesgo.ALTO),
        (81, NivelRiesgo.CRITICO),
        (100, NivelRiesgo.CRITICO),
    ],
)
def test_umbrales_de_riesgo(score: int, esperado: NivelRiesgo) -> None:
    assert nivel_de_riesgo(score) == esperado


@pytest.mark.skipif(not SEED.exists(), reason="falta data/seed/graph_data.json")
def test_el_seed_real_valida_contra_el_contrato() -> None:
    data = GraphData.model_validate_json(SEED.read_bytes())
    assert data.stats.total == len(data.licitaciones)
    assert len(data.organismos) > 0
    # El riesgo declarado tiene que ser consistente con el score.
    for lic in data.licitaciones:
        assert lic.riesgo == nivel_de_riesgo(lic.score), lic.id
