# El endpoint de adjudicaciones (hallazgo clave)

> Verificado el 2026-12-05 contra la API en vivo. Este documento es la base
> técnica del track de datos.

## El problema que teníamos
En el snapshot de LicitaCheck, `oferentes` existe en **9 de 9.120** licitaciones
y `monto` falta en **6.835 de 9.120**. Eso deja muerto el red flag
`proveedor_recurrente` (peso 25): cero ocurrencias en todo el dataset.

## La causa
No es que la API no publique los datos. **El crawler usa el endpoint
equivocado.** El listado mensual devuelve cuatro URLs por licitación:

```
GET /APISOCDS/OCDS/listaOCDSAgnoMes/{año}/{mes}/{offset}/{limit}
→ data[]: { ocid, urlTender, urlAward, urlPlanning, urlContract }
```

`crawler.py` solo consume `urlTender`. Y en `/tender/` los oferentes aparecen
únicamente cuando la licitación llegó a estado `8-Adjudicada`: en una muestra
de 35, 34 seguían en `5-Publicada` pese a tener fecha de cierre pasada. De ahí
el 3%.

**`urlAward` sí trae todo**, y con cobertura completa.

## Lo que entrega `urlAward`
```jsonc
{ "releases": [{
    "parties": [ { "name": "...", "id": "CL-MP-872565",
                   "roles": ["tenderer"] } ],   // ← los oferentes
    "awards":  [ { "id": "...", "status": "active",
                   "date": "2024-10-03T16:19:40Z",
                   "value": { "amount": 108276974.0, "currency": "CLP" },
                   "suppliers": [ { "name": "...", "id": "CL-MP-872565" } ],
                   "items": [...], "documents": [...] } ] }] }
```

Tres cosas que hoy no tenemos:
1. **Los oferentes** — `parties` con rol `tenderer`.
2. **Quién ganó** — `parties` con rol `supplier`, y `awards[].suppliers`.
3. **El monto real adjudicado** — `awards[].value`, no una estimación.

## Cobertura medida
| Mes | Universo | Con adjudicación | Oferentes promedio |
|---|---|---|---|
| 2026-09 | 8.691 | 8/8 | 8,1 |
| 2026-05 | 8.314 | 8/8 | 2,0 |
| 2026-01 | 8.106 | 8/8 | 4,5 |
| 2025-06 | 9.667 | 8/8 | 4,6 |
| 2024-06 | 13.940 | 8/8 | 2,5 |

Latencia mediana: **0,20 s** por request. Un mes completo (~9.000) sale en
~30 min en un solo hilo. Varios meses caben de sobra en la noche del sábado.

## Lo que esto habilita
- `proveedor_recurrente` deja de ser teórico.
- El análisis por monto pasa a ser real y comparable.
- **Señal nueva, más fuerte que todo lo que hay hoy:** cruzar `tenderer` contra
  `supplier` permite detectar *competencia aparente* — varios oferentes
  presentados pero siempre gana el mismo. Eso es mucho más incriminatorio que
  cualquier flag actual, que solo mira la forma de las bases y no el resultado.

## Trampas a cuidar
- **La moneda varía.** Vimos `CLP` y `USD` en la misma muestra. Comparar montos
  sin normalizar la moneda da resultados sin sentido.
- **`name` viene duplicado con `|`** — `"SERTEC ASCENSORES LIMITADA | SERTEC LTDA."`
  (razón social y nombre de fantasía). Hay que partir por `|` y normalizar, o el
  mismo proveedor cuenta como dos.
- **Usar `requests`, no `urllib`.** El Python de python.org de esta máquina no
  tiene los certificados instalados y `urllib` falla con
  `CERTIFICATE_VERIFY_FAILED`. `requests` usa certifi y funciona.
- Las URLs del listado vienen en `http://`; conviene forzar `https://`.
- `awards[].status` puede no ser `active` (adjudicaciones anuladas). Filtrar.
