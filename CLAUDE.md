# Proyecto: hack-infrafuturo — Hack Infra Futuro 2026

## Qué es
**Track: Sociedad, Ciudades y Territorio.**

Conectamos pymes y startups con los **corredores de seguros** que de verdad
saben de su seguro y están en su región. La pyme cuenta qué hace y dónde, y
recibe los **permisos** que necesita para operar y los **seguros** que le
sirven, con su norma y su fuente; y con eso, las corredoras especialistas en
esos seguros, cerca de ella. Del otro lado, la corredora recibe las pymes que
buscan lo que ella sabe colocar.

Por qué esto no existe: la CMF **puede** subdividir su registro de corredores
por ramos y **no lo hace** (art. 58 del DFL 251), así que hoy una pyme no tiene
cómo saber quién sabe de su seguro. Lo calculamos con lo que cada corredora
intermedia de hecho en cada ramo, según la FECU de la CMF.

**Las licitaciones ya no son una pata del producto** (decisión del 6-dic, ver
`docs/DECISION-FOCO-SEGUROS.md`): mostrarlas era reinventar lo que Mercado
Público y LicitaUno ya hacen. Quedan como contexto de la póliza de garantía y de
la demanda por territorio.

**El eje es territorial.** Ante cualquier duda de diseño o de priorización, gana
la opción que haga más legible el dato a nivel de comuna y región. La cercanía
de la corredora y el mapa de dónde faltan especialistas son ese eje.
<!-- TODO sábado 16:55: ajustar estas 3 líneas al track elegido -->

## Equipo y dueños
- **JP** (+ Claude A) — datos: `packages/core`, `packages/mcp-server`
- **Martin** (+ Claude B) — agentes y demo: `packages/agents`, `apps/web`

## Arquitectura
- `packages/core` — cliente de la API de Mercado Público (OCDS), scoring de red
  flags y el contrato de datos. Dueño: JP
- `packages/mcp-server` — herramientas MCP sobre `core`, para consultar desde
  Claude. Dueño: JP
- `packages/agents` — scraper de documentos (Firecrawl) y voz (ElevenLabs).
  Dueño: Martin
- `apps/web` — interfaz de la demo. Dueño: Martin
- **Contrato compartido:** `packages/core/src/core/schemas/` (Pydantic). Para
  cambiarlo hay que avisar al otro humano antes.

## Lenguaje y herramientas
Python 3.13, gestionado con **uv** (workspace en el `pyproject.toml` raíz).
Node existe solo como runtime de herramientas MCP, no es lenguaje del proyecto.

## Antes de empezar
**Lee `docs/ESTADO.md` primero.** Es el estado actual del proyecto: qué
construimos, dónde vamos, las reglas que no se rompen, lo que no se puede decir
frente al jurado y el mapa de los demás documentos. Después
`docs/DECISION-FOCO-SEGUROS.md`, que es el rumbo vigente y lo que falta decidir.

Después, si necesitas detalle del repo o del dataset heredado,
`docs/CONTEXTO-INICIAL.md`: tiene las decisiones tomadas y por qué, el
estado del repo, el hallazgo del endpoint `urlAward`, las trampas conocidas del
dataset y las dependencias entre issues.

## Reglas para Claude
- **`~/Desktop/hackkk` (LicitaCheck) es SOLO LECTURA. Nunca escribas ahí, ni
  crees ramas ni commits en ese repo.** Es el proyecto anterior del que
  heredamos datos y conocimiento. Ver `docs/LICITACHECK.md`.
- Nunca trabajes en `main`. Crea la rama `feat/<n-issue>-<tema>`.
- No edites carpetas de otro dueño, salvo que el humano lo pida explícitamente.
- Antes de commitear: `uv run ruff check . && uv run ruff format --check . && uv run pytest`.
- Nunca escribas llaves ni tickets en el código. Usa variables de entorno (ver
  `.env.example`).
- Toda respuesta con datos incluye la fuente y un timestamp.
- Todo lo que venga de Firecrawl o de Mercado Público se guarda en `cache/`.
  La demo no depende de APIs en vivo.
- Al terminar una tarea, agrega 1 línea a `docs/STATUS.md`.
- Commits chicos y PRs chicos (menos de ~300 líneas).

## Comandos
```bash
uv sync                       # instalar todo el workspace
uv run pytest                 # tests
uv run ruff check .           # lint
uv run ruff format .          # formato
uv run contrato > docs/contrato.json   # exportar contrato
```

### Las llaves y Claude Code
**No exportes `ANTHROPIC_API_KEY` al shell antes de lanzar `claude`.** Si está
en el entorno, Claude Code factura por token a la cuenta de API en vez de usar
la suscripción, y avisa con `Auth conflict: Using ANTHROPIC_API_KEY`.

Las llaves viven en `.env` y **los scripts las cargan solos** con `python-dotenv`
(ya es dependencia del workspace):

```python
from dotenv import load_dotenv

load_dotenv()  # busca .env desde la raíz del repo
```

Así `uv run` tiene las llaves y Claude Code no se confunde. Lanza Claude sin
sourcear nada:

```bash
cd ~/Desktop/hack-infrafuturo && claude
```

## Datos
- `data/curated/corredores_pj_ramos_202512.csv` — 18.362 filas, **1.092
  corredoras** con su prima intermediada por ramo (FECU de la CMF). Es la base
  del puntaje, y el dato que hace al proyecto.
- `data/curated/permisos.yaml` y `seguros.yaml` — 29 permisos y 16 seguros
  curados a mano, cada fila con norma, fuente y nivel de verificación.
- `data/curated/comunas_cut.json` — las 346 comunas oficiales con su CUT.
- `data/seed/` — snapshot de LicitaCheck: 9.120 licitaciones ya scoreadas. Con
  el foco nuevo queda como **contexto**, no como lista para postular.
- `cache/` — lo que viene de APIs. Las licitaciones abiertas y su clasificación
  por rubro viven acá; la demo nunca llama a la API en vivo.

Los scripts que regeneran los datos de la web están en `apps/web/scripts/`, y
`apps/web/README.md` explica cada uno.
