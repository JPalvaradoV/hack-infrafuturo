# hack-infrafuturo

Señales de riesgo en licitaciones públicas de Chile. **Hack Infra Futuro 2026.**

Detectamos patrones sospechosos en licitaciones de Mercado Público (plazos
irreales, descripciones ambiguas, fragmentación del gasto, proveedores
recurrentes), los explicamos y los entregamos por voz y web.

## Proyecto base
Se construye **encima** de [LicitaCheck](https://github.com/JPalvaradoV/licitacheck),
un proyecto anterior de JP del que heredamos el contrato de datos, el
conocimiento de la API OCDS y un snapshot de 9.120 licitaciones ya scoreadas.
**LicitaCheck no se modifica durante la hackathon** — ver
[docs/LICITACHECK.md](docs/LICITACHECK.md).

## Equipo
| Quién | Responsable de |
|---|---|
| JP | `packages/core`, `packages/mcp-server` |
| Martin | `packages/agents`, `apps/web` |

El contrato compartido vive en `packages/core/src/core/schemas/`. Para cambiarlo
hay que avisar al otro.

## Empezar
```bash
uv sync                       # instala el workspace completo
uv run pytest                 # tests
uv run ruff check .           # lint
cp .env.example .env          # y rellenar con las llaves reales
```

Las llaves se pasan por mensaje privado, nunca por el repo. Para que Claude Code
las vea en `.mcp.json`:
```bash
set -a; source .env; set +a; claude
```

## Datos
`data/seed/graph_data.json` — snapshot real, 9.120 licitaciones únicas y 882
organismos. La demo arranca con datos reales sin depender de APIs en vivo.
