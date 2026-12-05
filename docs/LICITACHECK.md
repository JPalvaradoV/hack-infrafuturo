# LicitaCheck — proyecto base (SOLO LECTURA)

LicitaCheck es un proyecto anterior de JP, público en
`https://github.com/JPalvaradoV/licitacheck`. Lo nuevo de esta hackathon se
construye **encima**, no dentro.

## Regla
**No se toca.** Ni ramas, ni commits, ni ediciones en su carpeta local
(`~/Desktop/hackkk`). Si algo de ahí hace falta, se copia hacia este repo o se
documenta acá.

> Pendiente de confirmar en el kickoff: que la organización acepte que
> lleguemos con código base previo.

## Qué heredamos, y cómo

### 1. El contrato de datos → `packages/core/src/core/schemas/`
Los tipos están derivados del pipeline que ya corre en producción. No se
inventaron: salen del renombrado de columnas y de la rúbrica de scoring de
`process_data.py`.

### 2. El conocimiento de la API de Mercado Público
- Base OCDS: `https://api.mercadopublico.cl/APISOCDS/OCDS`
- `/listaOCDSAgnoMes/{año}/{mes}/{offset}/{limit}` — listado paginado
- `/tender/{tender_id}` — detalle de una licitación
- **No requiere ticket.** Es pública.
- El crawler original soporta modo incremental con un cache de IDs ya
  descargados, para no hacer bulk re-fetch en cada corrida.

### 3. El snapshot de datos → `data/seed/`
Copia congelada, tomada una vez. No se regenera ni se actualiza durante la
hackathon.

## Las 12 red flags y sus pesos
El score es la suma de los pesos de los flags presentes, truncada en 100.

| Flag | Peso | Criterio |
|---|---|---|
| `clonacion_intensa` | 35 | ≥2 licitaciones casi idénticas el mismo día, bajo 100 UTM |
| `plazo_critico` | 30 | <5 días corridos entre publicación y cierre |
| `descripcion_corta` | 25 | descripción <50 caracteres |
| `proveedor_recurrente` | 25 | mismo oferente reiterado con competencia nominal |
| `privada` | 22 | tipo contiene "Privada" |
| `fragmentacion` | 20 | partición mensual del gasto |
| `plazo_apretado` | 18 | 5–7 días |
| `cierre_post_weekend` | 18 | publicada viernes, cierra lunes/martes, plazo ≤12 días |
| `re_publicacion` | 14 | re-publicación sospechosa |
| `plazo_limite_legal` | 10 | plazo en el mínimo legal según tipo (L1=5, LE=10, LP=20, LR=30) |
| `plazo_corto` | 10 | 8–10 días |
| `organismo_alto_riesgo` | 12 | organismo con ≥5 licitaciones y ≥20% marcadas MEDIO+ |

Niveles: **CRÍTICO** ≥81 · **ALTO** ≥61 · **MEDIO** ≥31 · **BAJO** <31

`organismo_alto_riesgo` se calcula **después** del score base y se suma aparte:
es una propiedad del organismo, no de la licitación individual.

## Trampas conocidas (ya resueltas allá; no repetirlas acá)
- **Fechas en formato mixto.** El dataset combina ISO con `T` (filas del
  crawler OCDS) y `YYYY-MM-DD HH:MM:SS` (filas del Excel original) en la misma
  columna. Hay que parsear con `format='mixed'` y `utc=True`: sin eso pandas
  infiere un solo formato, manda el resto a `NaT` **en silencio** y borra los
  flags de plazo de miles de licitaciones.
- **El campo `tipo` viene en dos vocabularios.** Excel oficial
  (`'Licitación pública inferior a 100 UTM'`) y API OCDS
  (`'Licitación Pública Menor a 100 UTM (L1)'`). Cualquier match por tipo tiene
  que aceptar los dos.
- **Una fila por ítem, no por licitación.** El Excel trae una fila por
  producto/servicio. Hay que agrupar por `id`: flags con OR, genéricos
  acumulados en lista, score recalculado sobre los flags agregados.
- **`monto` y `oferentes` solo existen si los datos vienen de OCDS.** Las filas
  del Excel original no los traen.
