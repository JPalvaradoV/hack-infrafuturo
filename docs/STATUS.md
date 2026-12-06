# Estado

## Hecho
- [sáb --:--] JP setup inicial del repo, contrato y comandos compartidos
- [#11] JP contrato del pivote: Permiso, Seguro, Corredor y PuntajeRamo en `packages/core/src/core/schemas/pyme.py`, con fuente_url/as_of/verificacion obligatorios. `uv run contrato` ahora exporta todo en un bundle con `$defs`: **cambia la forma de docs/contrato.json**, avisar a Martin
- [#12] JP base curada de logística: `data/curated/permisos.yaml` (29 filas) y `seguros.yaml` (16 filas) con los 4 arquetipos de inv-4 más los trámites transversales, leídos y validados por `core.curado`. `Rubro` ahora usa **los mismos ids que la grilla de la web** y suma `Sancion`, `codigo`, `ramos_son_proxy` y `extra="forbid"`: **toca el contrato, avisado a Martin**. 287 tests

## En curso
-

## Bloqueado
-
