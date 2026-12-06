# Datos de compras públicas en otros países

> Investigado el 2026-12-05 **descargando y midiendo los datos**, no leyendo
> documentación. Todos los porcentajes salen de contar campos sobre archivos
> reales.

## El atajo

El **[OCP Data Registry](https://data.open-contracting.org/)** mirrorea OCDS
normalizado de 100+ publicadores como `JSONL.gz` por año, **sin registro ni API
key**. Perú, Brasil y Chile están ahí. Evita pelear con cada API nacional.

## Veredicto

| País | Clasificación | Oferentes | Ganador | Monto |
|---|---|---|---|---|
| **Perú** | **Factible en 1–2 h** | Sí (93,1%, 660k perdedores) | Sí | Sí |
| **EE.UU.** | Factible pero caro (3–5 h) | Solo el conteo (99%) | Sí | Sí |
| **Japón** | Caro y sin señal (2–3 h) | **No** | Sí | Sí |
| **Brasil** | **No usar** — trampa activa | **No** (falsos positivos) | Sí | Sí |

## 🇵🇪 Perú — háganlo

Estructura **idéntica a Chile**, y además viene con `tag: compiled` (releases
ya mergeados por ocid), así que no hay que compilar nada.

URL verificada, HTTP 200, sin registro:
```
https://data.open-contracting.org/en/publication/135/download?name=2025.jsonl.gz
```

Medido sobre **124.538 releases reales** del archivo 2025:

| Campo | Cobertura |
|---|---|
| `tender.value.amount` | 100% |
| `tender.tenderers` | **93,1%** |
| releases con `awards` | 78,8% |
| registros de oferentes perdedores | **660.748** |
| procesos con ≥1 perdedor | 86,8% |
| monoferente | 18.204 de 115.952 |

**Dos trampas que ahorran tiempo:**
1. La API viva (`contratacionesabiertas.oece.gob.pe`) devuelve **403 siempre**,
   hay un WAF. El dominio viejo de OSCE ya no resuelve. **Usar el bulk.**
2. Los archivos por año están segmentados por `publishedDate`, **no** por fecha
   de licitación: el archivo "2025" trae procesos de 2013 y 2020. Filtrar por
   fecha de tender.

## 🇺🇸 EE.UU. — el que de verdad prueba la tesis

No hay OCDS federal (el único publicador OCDS de EE.UU. es la ciudad de
Portland). Es un **CSV plano de 297 columnas**, otro esquema, otro idioma de
datos. **Por eso vale:** si el motor corre ahí, el método no depende de OCDS.

**Trampa que habría costado una noche:** el endpoint de búsqueda de USAspending
(`POST /api/v2/search/spending_by_award/`) devuelve
`"Number of Offers Received": null` — **0 de 100** registros poblados. El de
detalle sí lo trae, pero es 1 request por contrato.

**La ruta buena es el bulk:** `https://files.usaspending.gov/award_data_archive/`
→ `FY####_<agencia>_Contracts_Full_YYYYMMDD.zip`. Medido sobre 8.395 filas:
`number_of_offers_received` poblado al **99,0%** (3.447 con una sola oferta).
También trae `extent_competed`, `other_than_full_and_open_competition`,
`type_of_set_aside`, `recipient_name`, `federal_action_obligation`.

**Límite:** nunca hay nombres de oferentes, solo el conteo. Monoferente sí;
grafo de oferentes o detección de carteles, no. SAM.gov pide key y son
convocatorias, no adjudicaciones — ignorarlo.

## 🇧🇷 Brasil — trampa activa, no usar

Los datos existen y **parecen** usables hasta que se miden:

- `tender.tenderers`: **0,0%**
- `parties` con rol `tenderer`: 83,3% ← parece prometedor, pero…
- **en 50.006 de 50.006 casos (100,0%) el conjunto de tenderers es idéntico al
  de suppliers. Cero perdedores.**

Brasil etiqueta al **ganador** como "tenderer". Detección de monoferente daría
**100% de falsos positivos**. Si se muestran monoferentes de Brasil en la demo,
un juez técnico lo desarma.

(Para comparar: Perú tiene 86,8% de procesos con perdedores visibles.)

Lo que sí da, al 100%: ganador y monto, vía
[PNCP](https://pncp.gov.br/api/consulta/v1/contratos) (sin key). Gotcha:
`tamanhoPagina` mínimo es 10, menos devuelve 400.

## 🇯🇵 Japón — hay datos, pero no hay señal

Corrige la hipótesis de que no habría nada: **sí hay**, y se baja por GET sin key.

```
https://api.p-portal.go.jp/pps-web-biz/UAB03/OAB0301?fileversion=v001&filename=successful_bid_record_info_all_2026.zip
```

18.543 filas FY2026, UTF-8, **sin header**, 8 columnas: id, nombre del proyecto,
fecha, precio adjudicado JPY, modalidad, ministerio, **nombre del ganador**,
número corporativo. **Solo gobierno central, sin municipios. Sin oferentes.**

El portal KKJ (`kkj.go.jp/api/`) funciona pero es un índice de documentos: links
a PDFs, sin monto estructurado ni proveedor.

## Cómo presentarlo sin exagerar

Las señales que dependen de **identidad** de oferentes (grafo de perdedores,
rotación, carteles) solo corren en **Chile y Perú**. Monoferente y concentración
por comprador corren también en **EE.UU.**

Decir explícitamente qué subconjunto de señales sobrevive en cada país es **más
fuerte** que insinuar paridad total — y a prueba de preguntas del jurado.
