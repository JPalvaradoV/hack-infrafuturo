# apps/web — Guía de Ruta

Sitio de la demo: el emprendedor elige su área (10 rubros más "Otro"), cuenta a
qué se dedica y dónde, y recibe su ruta: papeles para operar, seguros con el
corredor mejor puntuado por ramo y licitaciones de su rubro en su región, más
el mapa de dónde faltan especialistas.

**Dos niveles de profundidad.** Todos los rubros tienen lo que sale de datos
(seguros y corredores de la CMF, licitaciones del seed, papeles comunes con
fuente). Solo transporte tiene la guía completa de permisos, multas y el
semáforo de drones: es el caso con que se explica el mecanismo. Los demás
dicen "guía detallada en preparación" en vez de inventar requisitos.

**Perfil territorial.** Una empresa no está en un solo lugar. La web pregunta
"¿Dónde está tu empresa?" con "Todo en la misma región" por defecto (un paso,
como la pesca artesanal) y, si no, una fila por lugar con su rol:
**registrada** (domicilio, uno solo), **local** (oficina, bodega, planta),
**opera** (rutas, faenas, zonas de pesca o vuelo) y **vende**. Cada parte de la
ruta usa el lugar que le corresponde:

- **Papeles:** los que tienen `aplica` en `normativa.js` se agrupan por dónde
  rigen. La patente lista cada comuna con local o domicilio (DL 3.063,
  arts. 23-24); la autorización sanitaria del vehículo de alimentos nombra la
  SEREMI del domicilio (inv-6); SIGO va por zona de vuelo (inv-7). Sin
  respaldo en `docs/investigacion-pivote/` no hay `aplica`.
- **Corredores:** la cercanía (15 misma región, 7 vecina) se mide contra el
  conjunto de regiones de registro y de operación, se queda con la mejor y la
  frase dice contra cuál ganó. Si la mejor del ranking no está cerca, se
  muestra además "la mejor cerca de ti", sin cambiar el orden, y **la tarjeta
  explica por qué ganó una de otra región**: con cuál de los componentes se
  abrió la diferencia contra la mejor cercana, y que la CMF solo registra la
  casa matriz y no las sucursales (inv-9), así que puede tener oficina cerca
  sin que se vea acá. **En un empate exacto de puntaje decide la cercanía** y
  solo después la prima.
- **Licitaciones:** las de todas las regiones donde opera o vende, agrupadas.
- **Mapa:** cada región muestra sus roles; tocarla la suma o la quita de
  donde operas.

El relato también se lee por rol: "registrada en", "casa matriz" → registro;
"bodega en", "local en" → local; "de Victoria a Temuco", "reparto en",
"pesco en" → operación (las dos puntas de una ruta); "vendo en" → venta. Sin
pista, operación. Lo que la persona corrige a mano no lo pisa el relato.

**Lo que depende de qué transportas.** Un permiso puede llevar `si` en
`normativa.js`, y entonces **no se muestra como exigencia hasta que la condición
sea verdadera**. Las condiciones viven en `NORMATIVA.condiciones` con su pregunta
y sus `claves`: el relato las responde solo si las nombra ("refrigerado",
"carga peligrosa") y, si no, la ruta las pregunta con un toque (Sí / No) en
"Nos falta una respuesta". Hoy son tres: `alimentos` (autorización sanitaria del
vehículo), `peligrosa` (licencia A5) y `tonelaje`, que no cuelga de un permiso
sino que decide si además corre la guía de carga mayor.

Por eso **"camiones 3/4" ya no activa "Carga mayor"**: `camion` es una señal de
fletes, y el tonelaje se pregunta en vez de suponerse. `modos.mayor` solo se
activa con señales inequívocas de vehículo pesado (tracto, rampla,
semirremolque, carga pesada, alto tonelaje).

**Comunas:** solo de la lista oficial de 346 comunas con su Código Único
Territorial (`data/curated/comunas_cut.json`, con `fuente_url`, `as_of` y
verificación). Una comuna fuera de la lista se guarda como nota y no decide
nada. Las del CSV de la CMF no sirven como lista (vienen sucias).

**El perfil se recuerda** en `localStorage` del navegador (rubro, actividades
y perfil territorial; el texto del relato no). No hay backend, y la interfaz
lo dice. "Empezar de nuevo" lo borra.

HTML, CSS y JavaScript sin build. [Motion](https://motion.dev) se carga desde
jsDelivr solo para animar; sin red el sitio funciona igual, sin animación.

## Correr

```bash
uv run python apps/web/scripts/build_data.py         # regenera data/generado.js
uv run python -m http.server 5173 --directory apps/web
```

Abrir <http://localhost:5173>. También funciona abriendo `index.html` con doble
clic: los datos van como `.js`, no `.json`, para no depender de `fetch`.

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | Estructura y textos fijos |
| `styles.css` | Tokens y estilos. Verde = marca y acción; amarillo = lo que pide atención; rojo = sanciones |
| `app.js` | Interpreta el relato, arma la ruta, puntúa corredores y dibuja el mapa |
| `data/normativa.js` | Base curada a mano: rubros, papeles, seguros y drones, cada permiso con norma, fuente y nivel de verificación |
| `data/generado.js` | Corredores (CMF), licitaciones (seed) y comunas (CUT). **Generado: no editar** |
| `scripts/build_data.py` | Produce `generado.js` desde `data/curated/` y `data/seed/` |

`normativa.js` trae dos casos de demo (`casos`): un fletero registrado en
Victoria, con bodega en Temuco, que reparte en Biobío y Ñuble, y un pescador
que hace todo en Los Lagos.

## Verificación de los datos

Cada permiso lleva `v`, con los valores del enum `Verificacion` de
`packages/core` (`texto_leido`, `secundaria`, `no_confirmado`), y la web lo
muestra con una etiqueta distinta, **junto a la fecha en que se revisó el dato**
(el `as_of` propio del papel si lo tiene, si no el global de `normativa.js`).
Un `texto_leido` sin enlace a la norma no se muestra como tal: baja a
`secundaria` hasta que exista el enlace. Un `no_confirmado` no se presenta como
exigencia: va sin casilla y con fondo amarillo. Los niveles salen de las
etiquetas [CONFIRMADO] / [SECUNDARIA] / [NO CONFIRMADO] de los informes de
`docs/investigacion-pivote/` y de `docs/GARANTIAS.md`.

## Lo provisional

- **Puntaje de corredores:** se miden 4 de los 6 componentes (faltan acceso a
  aseguradoras y conducta), así que **el máximo es 80 y el umbral de
  recomendación es 40**. No se reescala a 100: los componentes que muestra la
  tarjeta suman exactamente el puntaje, y los dos pendientes aparecen igual,
  marcados. Reescalar daría por promedio lo que no sabemos. Cuando exista
  `PuntajeRamo` en `packages/core`, `build_data.py` debe leerlo en vez de
  calcularlo.
- **Asistente:** hoy reconoce palabras clave y dicta con la Web Speech API del
  navegador (Chrome y Edge). El agente de voz de ElevenLabs lo reemplaza después.
  El dictado **dice por qué no funciona** en vez de fallar callado: si el
  navegador no tiene la API, si abriste la página como archivo (`file://`, donde
  no se puede pedir el micrófono) o si el reconocedor falla, el aviso explica el
  caso y qué hacer. Ojo: el dictado de Chrome manda el audio a sus servidores,
  así que sin red no funciona.
- **Licitaciones por rubro:** se asignan por categoría de Mercado Público
  (`nivel1`); transporte y pesca usan además palabras clave sobre el nombre.
  Quedan falsos positivos.
- **Seguros típicos por rubro:** criterio del equipo, no exigencia legal, y la
  web lo dice. Conviene que un corredor lo revise.
- **`aplica` y cercanía con varias regiones:** viven solo en la web. El
  contrato (`Permiso` tiene `varia_por_comuna`, no `aplica`) y
  `puntaje_para(...)` en `core` son de JP; van como propuesta en el PR.
