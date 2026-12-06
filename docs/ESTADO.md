# Estado del proyecto — el primer archivo que hay que leer

> Actualizado el 2026-12-06, después de **cambiar el foco a los seguros** y de
> mergear todo lo de la web (PRs #17 a #25).
> **Si abres una sesión nueva de Claude, esto es lo único que tienes que leer
> para estar al día.** Los demás documentos son el detalle; para arrancar la
> sesión (mirar GitHub, ver cómo va Martin) está `docs/ARRANQUE-SESION.md`.

## Qué estamos construyendo

**Track: Sociedad, Ciudades y Territorio.**

**Conectamos pymes y startups con los corredores de seguros que de verdad saben
de su seguro y están en su región.** La pyme dice **qué negocio y dónde**, y
recibe los **permisos** que necesita para operar y los **seguros** que le
sirven, separando los vitales de los convenientes, con la norma y la URL de cada
uno. Y con eso, las corredoras **especialistas en esos seguros** cerca de ella.

Del otro lado, la corredora recibe **las pymes que buscan lo que ella sabe
colocar**. Los dos lados se alimentan entre sí: eso es el producto.

**Las licitaciones dejaron de ser una pata del producto** (decisión del 6 de
diciembre, `docs/DECISION-FOCO-SEGUROS.md`): mostrarlas era reinventar lo que
Mercado Público, LicitaUno y SmarTenderAI ya hacen. Quedan solo como contexto de
la póliza de garantía y de la demanda por territorio.

Por qué esto sí es nuevo: la CMF **puede** subdividir su registro por ramos y
**no lo hace** (art. 58 del DFL 251, `inv-9` §22), así que hoy una pyme no tiene
cómo saber quién sabe de su seguro. Ese dato lo calculamos nosotros.

**Gratis para la pyme. Paga el corredor de seguros** (3 UF/mes por región y
ramo). El argumento no es "no hay competencia" —Maxxa, Simplee y LicitaLAB
existen— sino que **nadie lo junta ni lo baja a la comuna**.

**Alcance: todos los rubros, explicados con transporte.** La web parte con una
grilla de 10 áreas (transporte, construcción, comercio, gastronomía, agro,
pesca, manufactura, turismo, servicios profesionales y salud) más "Otro". Hay
dos niveles de profundidad:

- **Todos los rubros (desde el 6-dic, rama `feat/8-todos-los-rubros`):** el
  mismo mecanismo de transporte. Cada rubro tiene sus actividades (31 en
  total), cada actividad sus permisos con norma, URL y verificación y sus
  seguros, y las condiciones se preguntan en vez de suponerse. Las fuentes son
  fichas de ChileAtiende, la BCN, inv-4 e inv-8; lo que solo vimos en resumen
  va `secundaria`. Detalle en `apps/web/README.md`.
- **Solo transporte:** el semáforo de drones (rojo en delivery urbano, que hoy
  no es legal por la DAN 151) y el filtro de licitaciones por vehículo.

**No se agregan permisos sin fuente**: una actividad sin papel propio
verificado lo dice y muestra solo los papeles comunes.

**Caso de la demo:** un fletero de Victoria a Temuco multado con $2,4 millones y
6 días de clausura por llevar carga sin guía de despacho. La Araucanía tiene
66,1% de informalidad y 17 corredoras con ramo Transporte Terrestre. Al final,
un clic cambia a Construcción en la misma región: el mismo mecanismo, otro
rubro.

## Dónde vamos

| Tarea | Estado |
|---|---|
| **J1** contrato (Permiso, Seguro, Corredor, PuntajeRamo) | ✅ mergeado |
| **J2** base curada (29 permisos, 16 seguros) | ✅ mergeado — PR #18 |
| **J3** puntaje de corredores en `core` | **de Martin** — issue #13. Hoy la web lo calcula (ver abajo) |
| **J4** herramientas + mcp-server | pendiente — issue #14 |
| **J5** cachear normas | pendiente — issue #15 |
| **M1** web: grilla de áreas, ruta y mapa territorial | ✅ mergeado — PRs #17, #19 |
| web: arreglos de la revisión, dictado, condiciones y criterio de corredora | ✅ mergeado — PRs #20, #21, #22 |
| web: pyme o corredor, con vista propia de corredora | ✅ mergeado — PR #24 |
| **M2–M6** voz, demo | de Martin. El dictado usa hoy la Web Speech API del navegador; `packages/agents` está vacío |

`main` pasa lint, formato y **287 tests**, y la web corre de punta a punta desde
`main`. Las PRs abiertas se miran con `gh pr list`, no acá: ver
`docs/ARRANQUE-SESION.md`.

### Lo que falta para el foco nuevo

1. **La corredora tiene que ver pymes, no solo mercado.** Hoy su vista muestra
   el agregado (puntaje, huecos por región, demanda). Falta la demanda **pyme por
   pyme**. Eso necesita que el perfil salga del `localStorage`, y la web no tiene
   backend: hay que decidir entre un backend o casos sembrados. Está planteado en
   `docs/DECISION-FOCO-SEGUROS.md`.
2. **Separar los seguros vitales de los convenientes.** Hoy la web los lista sin
   jerarquía. El criterio es del equipo y falta que un corredor lo revise.
3. **Sacar la lista de licitaciones para postular** y dejar el dato como contexto
   de garantías y demanda.

### Lo que quedó abierto con el cambio de alcance

- **Puntaje provisional en la web:** `apps/web/scripts/build_data.py` calcula
  experiencia, foco y trayectoria; la cercanía la suma el navegador según la
  región de la pyme. Faltan acceso a aseguradoras y conducta, así que **el
  máximo es 80 y el umbral 40**, sin reescalar. A la corredora se le muestra
  sobre 65, porque la cercanía no es suya. Cuando J3 exista en `core`, la web lo
  lee en vez de calcularlo.
- **El peso de la cercanía:** decisión abierta de Martin. Hoy experiencia y foco
  pesan 55 y la cercanía 15, así que una especialista nacional le gana a una
  local salvo empate, y el empate lo decide la cercanía.
- **Seguros típicos por rubro:** criterio del equipo, no exigencia legal, y la
  web lo dice. Falta que un corredor lo revise.

## Las tres reglas que no se rompen

1. **Todo dato lleva `fuente_url`, `as_of` y `verificacion`.** El riesgo número
   uno del proyecto es dar un requisito legal equivocado. Si el dato no está en
   la base curada, se dice que no está. **Nunca se completa con plausibilidad.**
2. **El pago del corredor no altera su puntaje.** Garantizado por estructura:
   `Corredor` tiene `suscriptor`, `PuntajeRamo` no lo tiene.
3. **La demo no depende de APIs en vivo.** Todo se lee de `data/curated/`,
   `data/seed/` y `cache/`. En vivo solo van Claude y ElevenLabs.

## Cómo nos evalúan

Impacto **35%** · Creatividad **25%** · Funcionalidad **25%** · Técnica **15%**.

Impacto y Creatividad son el 60% y **no se ganan escribiendo código**. Entre
pulir la explicación de un hallazgo y agregar otra pieza técnica, **gana la
explicación**. Detalle en `docs/RUBRICA.md`.

## Mapa de los documentos

**Decisiones y contexto**
- `docs/ARRANQUE-SESION.md` — ⭐ **cómo arrancar una sesión nueva**: los comandos
  para ver el estado de GitHub, cómo va el trabajo de Martin y qué está esperando
  su respuesta, y las trampas que ya nos costaron tiempo
- `docs/DECISION-FOCO-SEGUROS.md` — ⭐ **el rumbo actual**: por qué el producto
  son los seguros y no las licitaciones, el flujo de los dos lados y las tres
  cosas que hay que decidir antes de construir
- `docs/DECISION-PIVOTE.md` — el pivote anterior. Sigue siendo válido para el
  modelo de negocio (gratis para la pyme, paga el corredor), no para el alcance
- `docs/RUBRICA.md` — cómo nos evalúan y qué implica
- `docs/CONTRATO-J1-PARA-MARTIN.md` — el contrato y lo que cambia para la web
- `apps/web/README.md` — cómo correr la web, qué es provisional y cómo muestra
  la verificación de cada dato
- `docs/CONTEXTO-INICIAL.md` — ⚠️ **escrito antes del pivote**. Sirve para el
  estado del repo y las trampas del dataset, no para el rumbo del producto

**Investigación verificada**
- `docs/COMPETENCIA.md` — 17 servicios y los huecos reales
- `docs/GARANTIAS.md` — marco legal (DS 661/2024) y seis advertencias de cifras
- `docs/DATOS-INTERNACIONALES.md` — Perú, Brasil, EE.UU., Japón
- `docs/OCDS-AWARDS.md` — el endpoint `urlAward`
- `docs/investigacion-pivote/inv-1` a `inv-10` — los diez informes completos.
  **`inv-4` (mapa regulatorio) e `inv-6` (terrestre) son el insumo de J2.**
  **`inv-9` tiene la fórmula del puntaje de corredores.**

**Datos**
- `data/seed/graph_data.json` — 9.120 licitaciones ya scoreadas
- `data/curated/corredores_pj_ramos_202512.csv` — 18.362 filas, 1.092
  corredoras con su prima por ramo

## Lo que NO se puede decir frente al jurado

Cada una de estas es falsa y verificable en 30 segundos:

- "No hay competencia" — Maxxa y Himmel venden garantías, Simplee seguros pyme
- "Nadie estima la probabilidad de ganar" — SmarTenderAI lo hace con 1,98M de
  ofertas de entrenamiento
- "Nadie filtra por comuna" — LicitaUno lo hace, con mapa
- Citar el **DS 250** — está derogado, rige el DS 661/2024
- Apoyarse en la **garantía de seriedad** — desde dic-2024 es excepcional, solo
  sobre 5.000 UTM. Usar fiel cumplimiento (5% sobre 1.000 UTM)
- El 40% de FEMA, el "menos del 60% con seguro de incendio" de Reale, el 70% sin
  seguro del PNUD, los 4 días de Doing Business

Lista completa en `docs/COMPETENCIA.md` y `docs/GARANTIAS.md`.

## Trampas técnicas verificadas

- **El CSV de corredores trae `region` como código numérico**, no nombre.
  9 = Araucanía, 13 = Metropolitana. Buscar "Araucanía" devuelve cero. Las
  comunas vienen sucias (`ANGO` por Angol).
- **Croma:** los filtros `type` + `number` no funcionan; usar query libre.
  Y hay normas con **vigencia diferida** (publicadas pero que aún no rigen):
  verificar siempre `version_kind` y `current_version_date`.
- **`ModuleNotFoundError: No module named 'core'`** con los archivos presentes:
  el venv perdió el editable install. `uv sync --reinstall`.
- **No exportar `ANTHROPIC_API_KEY`** al shell antes de lanzar `claude`.
- **GitHub no cierra issues con "Cierra #N"** — solo `Closes`, `Fixes`.

## Entorno

```bash
uv sync && uv run pytest        # tienen que pasar 287
bash scripts/llaves.sh          # pide y verifica las llaves, sin mostrarlas
```

Llaves verificadas: **Anthropic, Croma, Velum (Inkling 2 Mini), Mistral y
ElevenLabs** (6-dic, plan creator, 131.000 caracteres sin usar).
Firecrawl no la dieron — se reemplaza con `httpx`.

**Claude para el chat y la voz. Velum y Mistral para trabajo masivo offline**
donde un humano revisa la salida.

## Trabajar en paralelo

Dos worktrees, para que dos sesiones no se pisen:

- `~/Desktop/hack-infrafuturo` → `main`, documentación
- `~/Desktop/hack-j1` → rama de trabajo, código

Ya perdimos commits dos veces por no hacerlo. Cada worktree necesita su propio
`.env` (está ignorado por git) y su `uv sync`.
