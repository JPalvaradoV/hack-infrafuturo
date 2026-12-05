# Snapshot congelado de LicitaCheck

`graph_data.json` — copia tomada el 2026-12-05 desde
`~/Desktop/hackkk/data/graph_data.json`.

**No se regenera durante la hackathon.** Es el punto de partida con datos
reales para que la demo funcione desde el minuto cero.

- 9.120 licitaciones únicas · 882 organismos
- Riesgo: 5 CRÍTICO · 56 ALTO · 651 MEDIO · 8.408 BAJO
- Valida contra `core.schemas.GraphData`

## Huecos de cobertura conocidos
- `oferentes`: presente en **9 de 9.120**. Por eso el flag
  `proveedor_recurrente` (peso 25) nunca se dispara.
- `monto`: ausente en **6.835 de 9.120**.

Enriquecer estos dos campos vía el endpoint OCDS `/tender/{tender_id}` es la
oportunidad más concreta del track de datos.

## Lo que quedó fuera a propósito
`agentes/.crawler_cache.csv` (23 MB) no se copió: es la fuente desde la que se
genera este JSON, y meterla en git haría lento cada clone sin aportar a la
demo. Sigue disponible en el repo de LicitaCheck si hace falta reprocesar.
