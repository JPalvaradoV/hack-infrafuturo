# Cómo hicimos la presentación del modelo Canvas

> 6-dic-2026 · Martin (con Claude). Para JP: qué hay, de dónde sale cada dato
> y qué falta antes de presentar.

## Qué hay

| Archivo | Qué es |
|---|---|
| `apps/web/deck/canvas.html` | **Deck del modelo de negocio**, 13 láminas, estilo pitch deck con el Business Model Canvas. Para la ronda de preguntas o para mandar por escrito |
| `apps/web/deck/pitch.html` | **Pitch de 3 minutos**, 12 láminas en el orden de Rodo, con notas del orador y cronómetro. Mismo estilo visual |
| `apps/web/deck/pitch-hackinfra.pptx` + `build_deck.js` | La versión PowerPoint del pitch (11 láminas, navy y naranjo), generada con pptxgenjs |
| `docs/PITCH-3MIN.md` | El guion: tiempos, palabras clave, trucos y las 5 preguntas que hay que tener listas |

Los dos HTML se abren con doble clic, sin servidor. Teclas: `←` `→` para
avanzar, `F` pantalla completa, `Ctrl+P` exporta a PDF (una lámina por
página). En `canvas.html`, `H` oculta los controles. En `pitch.html`, `N` muestra
las notas y `T` el cronómetro.

## El estilo

Partimos de 9 capturas de una plantilla de pitch deck en inglés ("Startup Pitch
Deck", carpeta `referencias/`). Copiamos **la estética, no el contenido ni el
orden**:

- Crema `#F1EFE9` y negro `#141414`, con un solo acento morado `#5F5CF0`.
- Títulos en mayúscula, muy grandes y apretados (Inter Tight 800), una frase
  en serif (Playfair Display) y un toque manuscrito (Allura).
- Detalles editoriales: código de barras, `///`, `//`, versión y fecha,
  números `01.` `02.`, una tarjeta destacada en morado por lámina.
- Las fotos de arquitectura en blanco y negro de la plantilla las
  **reemplazamos por dibujos generados con código** (cordillera de líneas,
  fachadas, escalera con luz). Así no dependemos de fotos con derechos y el
  archivo funciona solo. La cordillera es a propósito: territorio, los Andes.

Las fuentes vienen de Google Fonts. Sin internet el deck cae a Arial y sigue
funcionando, pero se ve menos fino: **para presentar, abrirlo una vez con
internet o exportarlo a PDF antes**.

## El orden de `canvas.html`

En vez del orden de la plantilla, seguimos el Canvas empezando por el cliente
(el número de cada bloque en la lámina 4 es el orden de la presentación):

1. Portada
2. Problema: 1.092 corredoras sin filtro, art. 58 del DFL 251, el fletero
3. La solución: una sola búsqueda (permisos, seguros, corredoras, territorio)
4. **El Canvas completo**, los 9 bloques en el formato clásico
5. 01 Segmentos: dos lados, la pyme y la corredora
6. 02 Propuesta de valor, con una maqueta de la app
7. 03–04 Canales y relación: el recorrido en 6 pasos
8. 05 Ingresos: 3 UF/mes, $0 la pyme, y de qué está hecho el puntaje
9. 06–07 Recursos y actividades
10. El hueco territorial: corredoras por región (el argumento del track)
11. 08–09 Socios, costos y por qué nosotros
12. Roadmap
13. Cierre: "El fletero no necesitaba un abogado…"

## De dónde sale cada número

Regla del proyecto: todo dato con fuente. Lo que no pudimos sostener, no entró.

| Dato | Fuente |
|---|---|
| 1.092 corredoras, 18.362 filas, 57 ramos | `data/curated/corredores_pj_ramos_202512.csv` (CMF, FECU corredores PJ, CTR, periodo 202512, consultado 05-12-2026) |
| Corredoras por región (743 en la RM = 68%; 1 en Aysén; 32 en La Araucanía) | El mismo CSV: corredoras únicas por `region`, que es el **domicilio registrado**, no la cobertura. La lámina lo advierte |
| Pesos del puntaje: experiencia 30, foco 25, cercanía 15, trayectoria 10, suscripción 0 | `apps/web/scripts/build_data.py` (máximo actual 80) |
| 29 permisos, 16 seguros, 346 comunas, 10 rubros, 31 actividades | `data/curated/` y `docs/ESTADO.md` |
| Art. 58 DFL 251 | `docs/investigacion-pivote/inv-9` §22 |
| Fletero: $2,4M y 6 días de clausura | El caso de la demo, `docs/ESTADO.md` |
| Maxxa, Simplee, LicitaLAB | `docs/COMPETENCIA.md` |
| Gráfico de ingresos | Solo multiplica suscripciones × 3 UF. La lámina dice que es un escenario ilustrativo, no una proyección |

El conteo por región se sacó así:

```python
import csv, collections

rows = list(csv.DictReader(open("data/curated/corredores_pj_ramos_202512.csv", encoding="utf-8")))
por_region = collections.defaultdict(set)
for r in rows:
    por_region[r["region"]].add(r["rut"])
print(sorted(((k, len(v)) for k, v in por_region.items()), key=lambda x: -x[1]))
```

## Lo que dejamos fuera a propósito

- **El 66% de informalidad en La Araucanía**: `PITCH-3MIN.md` dice que falta
  confirmar la fuente y el trimestre. Si se confirma, va en la lámina 2.
- **Fechas del roadmap**: no hay plan acordado, así que las fases dicen
  "Próximo paso", "Con corredores" y "Región piloto" en vez de trimestres.
- **Costo mensual**: sigue sin cifra. La lámina de costos es cualitativa.
- **Nombres de corredoras** en la maqueta de la app: dicen "Especialista ·
  Temuco" para no mostrar un ranking real fuera de la web.
- Todo lo de "Lo que NO se puede decir frente al jurado" de `docs/ESTADO.md`.

## Lo que falta antes de presentar

1. Que JP revise las cifras y el tono.
2. Decidir el pedido concreto del cierre (gremial, CMF o aseguradora).
3. Fotos reales, si las queremos: `pitch.html` ya acepta `deck/img/<nombre>.jpg`
   encima del dibujo. `canvas.html` usa solo dibujos.
4. Exportar a PDF como respaldo por si falla el proyector o la red.
