# apps/web — Guía de Ruta

Sitio de la demo: el emprendedor elige su área (10 rubros más "Otro"), cuenta a
qué se dedica y dónde, y recibe su ruta: papeles para operar, seguros con el
corredor mejor puntuado por ramo y licitaciones de su rubro en su región, más
el mapa de dónde faltan especialistas.

**Dos lados.** La página arranca preguntando **"¿Eres una pyme o un corredor de
seguros?"**, porque los dos miran los mismos datos desde lugares distintos. La
ruta de la pyme es la de siempre. El corredor tiene su propia vista: busca su
corredora por nombre y ve su puntaje en cada ramo con los componentes y **qué
movería más**, en qué regiones de sus ramos no hay ningún especialista, cuánta
demanda hay por territorio (las licitaciones abiertas de hoy) y qué cuesta
aparecer. El mapa territorial y "Cómo elegimos al corredor" se muestran en las
dos vistas, así que **la regla de que pagar no cambia el puntaje se ve de los
dos lados**. El lado elegido se guarda en `localStorage` aparte del perfil
(`guia-ruta:lado:v1`), se cambia con un botón en la barra, y "Empezar de nuevo"
borra el perfil sin volver a preguntar quién eres. Mientras no hay lado
elegido, el menú de secciones se esconde: apunta a secciones ocultas.

El puntaje que ve el corredor va **sobre 65**, no sobre 80: la cercanía (15) no
es suya, depende de dónde esté la pyme que pregunta, así que la ficha dice
cuánto suma en su propia región y si con eso pasa el umbral de 40.

**El mismo mecanismo en los diez rubros.** Cada rubro tiene sus
**actividades** (`NORMATIVA.modos`, con `rubro`): transporte tiene fletes,
última milla, carga mayor…; gastronomía, restorán, food truck y cocina desde
la casa; pesca, artesanal, orilla y acuicultura; y así hasta salud (31 en
total). El relato prende las actividades **del rubro elegido** (o el que
detecta), cada una trae sus permisos (`permisos[id]`) y sus seguros
(`segurosPorModo[id]`), y las condiciones (`condiciones`, con `rubros`) se
preguntan con un toque: ¿vendes alcohol?, ¿vendes por apps?, ¿subcontratas?,
¿aplicas plaguicidas?, ¿guardas datos personales? Sin actividad, la ruta pide
que la cuente, con el ejemplo del rubro (`falta`, `pista`).

Los papeles de los rubros nuevos salen de fichas de ChileAtiende, de la BCN y
de inv-4 e inv-8; los que solo conocemos por el resumen de la ficha van como
`secundaria`, y la ley de datos personales va como `no_confirmado` porque su
vigencia está en discusión. Una actividad sin papel propio verificado (tours y
agencia) lo dice y muestra solo los papeles comunes. Los seguros
"recomendables" de los rubros nuevos son **criterio del equipo**, y la web lo
dice. Lo que sigue siendo solo de transporte: el semáforo de drones y el filtro
de licitaciones por vehículo.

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
- **Licitaciones:** las **abiertas** de todas las regiones donde opera o vende,
  agrupadas y ordenadas por la que cierra antes.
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

**Licitaciones abiertas.** La lista para postular son las que todavía están
abiertas, con el plazo adelante ("Cierra en 3 días") y ordenadas por la que
cierra antes. Salen de la API OCDS de Mercado Público y **viven en `cache/`**:
la demo nunca llama a la API en vivo. Esa API responde 429 muy seguido, así que
`scripts/fetch_abiertas.py` va con dos hilos, respeta `Retry-After` y se puede
correr de nuevo para ir sumando; la interfaz dice cuántas no se pudieron leer en
vez de dar la lista por completa. Las del seed están todas cerradas: quedan
plegadas como contexto, diciendo que no se puede postular, y son las únicas con
riesgo de LicitaCheck, porque ese puntaje **no está calculado para las
abiertas** y no se inventa.

**El rubro de cada abierta lo asigna un modelo.** La API entrega el código
UNSPSC del ítem y el seed entrega la categoría `nivel1`, y no hay forma de
cruzarlos. Clasificar por palabras clave dejaba 15 de 44 sin rubro y metía
otras donde no iban ("mejoramiento de dependencias del CESFAM" caía en salud, y
es construcción). `scripts/clasificar_rubros.py` le pregunta el rubro a
**Inkling 2 Mini (Velum Labs)**, una vez por licitación, **offline**, y guarda
la respuesta con la razón que dio el modelo en `cache/rubros_abiertos.json`.
De 556 abiertas clasificó 556, y solo 7 quedaron sin rubro. La tarjeta **dice
que el rubro lo puso ese modelo, con fecha, y que puede equivocarse**; el modelo
puede contestar `ninguno`, porque forzarle un rubro sería completar con
plausibilidad. Si el archivo no está, se clasifica por palabras clave y la web
lo dice. Las llaves van en `.env` (`VELUM_API_KEY`, `VELUM_BASE_URL`,
`VELUM_MODEL`), nunca en el código. Ojo: es un modelo de razonamiento, así que
necesita `reasoning_effort` bajo y tokens de sobra, o devuelve `content` vacío.

**De la pyme a la corredora.** La pyme marca los permisos y los seguros que
ya tiene ("Ya lo tengo") y aprieta **"Buscar corredor para lo que me falta"**.
Por cada seguro que falta ve a la corredora recomendada (la de mayor puntaje,
la misma de su tarjeta: pagar no cambia ese orden), con su contacto público de
la ficha de la CMF, y el correo exacto que le vamos a enviar. Si marca el
consentimiento y aprieta **"Enviar mi solicitud"**, la corredora recibe el
nombre de la empresa, el contacto, el rubro, dónde opera y los seguros que le
faltan. Del otro lado, la corredora busca su nombre y ve su **bandeja de
solicitudes** y cómo la ven las pymes. **En la demo el correo es simulado:** la
solicitud queda en `localStorage` y la interfaz lo dice. Mandarlo de verdad
necesita un servidor. Términos y consentimientos en `docs/TERMINOS-BORRADOR.md`.

**Contacto de las corredoras.** `scripts/fetch_contactos_cmf.py` baja la ficha
pública de la CMF de cada corredora persona jurídica que usa la web
(teléfono, domicilio, comuna, nombre de fantasía) a `cache/cmf/` y escribe
`data/contactos.js`. No toca `generado.js`. Si el archivo falta, la tarjeta
remite al registro de la CMF.

**Comunas:** solo de la lista oficial de 346 comunas con su Código Único
Territorial (`data/curated/comunas_cut.json`, con `fuente_url`, `as_of` y
verificación). Una comuna fuera de la lista se guarda como nota y no decide
nada. Las del CSV de la CMF no sirven como lista (vienen sucias).

**Hay servidor, y si no lo hay el sitio funciona igual.** `api/index.py` guarda
las solicitudes, el perfil de la pyme y el correo de la corredora en Postgres
(ver `docs/DEPLOY.md`). Eso es lo que hace real el flujo de los dos lados: la
pyme manda su solicitud desde su navegador y **la corredora la ve desde otro**.

Todo pasa por `data/almacen.js`, que decide dónde van los datos:

- **Con API:** la solicitud va al servidor. La bandeja de una corredora **solo
  se lee con su código**, porque son datos de personas, y el código se lo damos
  al registrar su correo (la CMF publica su teléfono y su domicilio, no su
  correo). Sin contraseñas: no hay sesión ni "olvidé mi clave" que recuperar.
- **Sin API** —sin red, abierto como `file://`, deploy caído—: el sitio sigue
  contra `localStorage`, **y lo dice en pantalla**. La pantalla de envío
  distingue "le llegó a la corredora" de "quedó en este navegador", que no son
  lo mismo. Es la red de seguridad de la demo: nunca una pantalla en blanco.

El perfil también se recuerda en `localStorage` (rubro, actividades y perfil
territorial; el texto del relato no). "Empezar de nuevo" lo borra.

**Todavía no manda correo.** La solicitud se guarda y aparece en la bandeja, con
`mailto:` para responder. Mandar correo de verdad va después de la demo.

HTML, CSS y JavaScript sin build. [Motion](https://motion.dev) se carga desde
jsDelivr solo para animar; sin red el sitio funciona igual, sin animación.

## Correr

```bash
uv run python apps/web/scripts/fetch_abiertas.py     # baja abiertas a cache/
uv run python apps/web/scripts/clasificar_rubros.py  # les asigna rubro, a cache/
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
| `data/contactos.js` | Contacto público de cada corredora (ficha CMF). **Generado por `fetch_contactos_cmf.py`** |
| `data/generado.js` | Corredores (CMF), licitaciones (seed) y comunas (CUT). **Generado: no editar** |
| `data/almacen.js` | Dónde se guardan solicitudes y perfil: servidor si hay, `localStorage` si no |
| `scripts/build_data.py` | Produce `generado.js` desde `data/curated/`, `data/seed/` y `cache/` |
| `scripts/fetch_abiertas.py` | Baja las licitaciones abiertas de Mercado Público a `cache/` |
| `scripts/clasificar_rubros.py` | Asigna el rubro de cada abierta con Inkling 2 Mini, a `cache/` |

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
- **Licitaciones por rubro:** las cerradas del seed se asignan por categoría de
  Mercado Público (`nivel1`), y transporte y pesca usan además palabras clave
  sobre el nombre: quedan falsos positivos. Las abiertas las clasifica el modelo
  de Velum y la web lo dice.
- **Seguros típicos por rubro:** criterio del equipo, no exigencia legal, y la
  web lo dice. Conviene que un corredor lo revise.
- **`aplica` y cercanía con varias regiones:** viven solo en la web. El
  contrato (`Permiso` tiene `varia_por_comuna`, no `aplica`) y
  `puntaje_para(...)` en `core` son de JP; van como propuesta en el PR.
