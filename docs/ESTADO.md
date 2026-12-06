# Estado del proyecto — el primer archivo que hay que leer

> Actualizado el 2026-12-06, después de mergear J1 y de ampliar el alcance a
> todos los rubros (acordado entre JP y Martin, PR #17).
> **Si abres una sesión nueva de Claude, esto es lo único que tienes que leer
> para estar al día.** Los demás documentos son el detalle.

## Qué estamos construyendo

**Track: Sociedad, Ciudades y Territorio.**

Una capa de orientación territorial: la pyme dice **qué negocio y dónde**, y
recibe los **permisos**, los **seguros** y las **garantías** que necesita, con
la norma y la URL de cada uno, por texto y por voz.

**Gratis para la pyme. Paga el corredor de seguros** (3 UF/mes por región y
ramo). El argumento no es "no hay competencia" —Maxxa, Simplee y LicitaLAB
existen— sino que **nadie lo junta ni lo baja a la comuna**.

**Alcance: todos los rubros, explicados con transporte.** La web parte con una
grilla de 10 áreas (transporte, construcción, comercio, gastronomía, agro,
pesca, manufactura, turismo, servicios profesionales y salud) más "Otro". Hay
dos niveles de profundidad:

- **Todos los rubros:** seguros típicos del rubro con el corredor mejor
  puntuado (CMF), licitaciones del rubro en su región (seed) y los papeles
  comunes con fuente (inicio de actividades y patente municipal). Sale de
  datos, no de investigación nueva.
- **Solo transporte:** la guía completa de permisos, multas y semáforo de
  drones. Terrestre es el núcleo; drones van como semáforo (rojo en delivery
  urbano, que hoy no es legal por la DAN 151); marítimo queda fuera.

Los otros rubros dicen "guía detallada en preparación". **No se agregan
permisos de otros rubros sin fuente verificada**: se amplió la cobertura de
datos, no la de normativa.

**Caso de la demo:** un fletero de Victoria a Temuco multado con $2,4 millones y
6 días de clausura por llevar carga sin guía de despacho. La Araucanía tiene
66,1% de informalidad y 17 corredoras con ramo Transporte Terrestre. Al final,
un clic cambia a Construcción en la misma región: el mismo mecanismo, otro
rubro.

## Dónde vamos

| Tarea | Estado |
|---|---|
| **J1** contrato (Permiso, Seguro, Corredor, PuntajeRamo) | ✅ mergeado, 63 tests |
| **J2** base curada de logística | pendiente — issue #12 |
| **J3** puntaje de corredores | **de Martin**, autorizado en `core` — issue #13. Hoy la web usa uno provisional (ver abajo) |
| **J4** herramientas + mcp-server | pendiente — issue #14 |
| **J5** cachear normas | pendiente — issue #15 |
| **M1** web: grilla de áreas, ruta y mapa territorial | PR #17 abierto, falta revisión de JP |
| **M2–M6** voz, demo | de Martin. El dictado usa hoy la Web Speech API del navegador |

### Lo que quedó abierto con el cambio de alcance

- **Enum `Rubro`:** solo tiene logística. La web usa sus propios ids
  (`construccion`, `gastronomia`…). Decide JP si entran al contrato.
- **Puntaje provisional en la web:** `apps/web/scripts/build_data.py` calcula
  experiencia, foco y trayectoria; la cercanía la suma el navegador según la
  región de la pyme. Faltan acceso a aseguradoras y conducta, y se reescala
  sobre 80. Cuando J3 exista en `core`, la web lo lee en vez de calcularlo.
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
- `docs/DECISION-PIVOTE.md` — qué construimos y por qué, con las condiciones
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
uv sync && uv run pytest        # tienen que pasar 63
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
