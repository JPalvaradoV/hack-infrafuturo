# Proyecto: hack-infrafuturo — Hack Infra Futuro 2026

## Qué es
**Track: Sociedad, Ciudades y Territorio.**

Las licitaciones públicas son el instrumento con que se construye y mantiene
cada ciudad de Chile, pero esa información está dispersa en Mercado Público y
es ilegible para quien no sea experto. Ordenamos 9.120 licitaciones de 882
organismos —45% de ellos municipales— y mostramos, **por región y por comuna**,
dónde se contrata con señales de riesgo y por qué.

El riesgo no está repartido parejo por territorio: Maule tiene 15,3% de sus
licitaciones marcadas MEDIO+ y Araucanía 11,2%, contra ~9% del resto. Esa es la
historia que la demo tiene que contar.

**El eje es territorial.** Ante cualquier duda de diseño o de priorización, gana
la opción que haga más legible el dato a nivel de comuna y región.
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
**Lee `docs/ESTADO.md` primero.** Es el estado actual del proyecto después del
pivote: qué construimos, dónde vamos, las reglas que no se rompen, lo que no se
puede decir frente al jurado y el mapa de los demás documentos.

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

## Datos de arranque
`data/seed/` tiene un snapshot real de LicitaCheck: 9.120 licitaciones únicas y
882 organismos ya scoreados (5 CRÍTICO, 56 ALTO, 651 MEDIO, 8.408 BAJO).
La demo arranca con datos reales desde el minuto cero — no esperamos a que un
crawler nuevo junte nada.
