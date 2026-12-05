# Proyecto: hack-infrafuturo — Hack Infra Futuro 2026

## Qué es
Detección de señales de riesgo en licitaciones públicas de Chile. Sobre un
pipeline de datos que ya corre (LicitaCheck), construimos agentes que leen las
bases de licitación, explican por qué una licitación es sospechosa y lo
entregan por voz y web.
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
Lee `docs/CONTEXTO-INICIAL.md`: tiene las decisiones tomadas y por qué, el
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

## Datos de arranque
`data/seed/` tiene un snapshot real de LicitaCheck: 9.120 licitaciones únicas y
882 organismos ya scoreados (5 CRÍTICO, 56 ALTO, 651 MEDIO, 8.408 BAJO).
La demo arranca con datos reales desde el minuto cero — no esperamos a que un
crawler nuevo junte nada.
