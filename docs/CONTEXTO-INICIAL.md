# Contexto inicial del proyecto

> Escrito el **2026-12-05**, antes de que empiece la hackathon.
> Todo lo que está acá fue verificado contra el código y la API en vivo, no asumido.
> Si abres una sesión nueva de Claude Code en este repo, lee esto primero.

---

## 1 · Qué es el proyecto

Detección de señales de riesgo en licitaciones públicas de Chile, para
**Hack Infra Futuro 2026** (24 h: sábado 16:55 → domingo 13:00, congelar código
domingo 10:00).

Sobre un pipeline de datos que **ya funciona**, construimos agentes que leen las
bases de licitación, explican por qué una licitación es sospechosa, y lo
entregan por voz y web.

**Track elegido: Sociedad, Ciudades y Territorio.** El desafío pide ordenar la
información con que se planifican las ciudades, que hoy está dispersa e
ilegible. Calza casi literal con el proyecto.

**El eje es territorial.** Datos que lo respaldan, medidos sobre el seed:
9.119 de 9.120 licitaciones tienen región (17 regiones); 399 de 882 organismos
son municipales (45%) y concentran 3.635 licitaciones (40%); y el riesgo se
concentra geográficamente — Maule 15,3% de licitaciones MEDIO+, Araucanía
11,2%, Tarapacá 10,6%, contra ~9% del resto. Los municipios con peor promedio
(Hualañé 36,8 · Freire 36,0 · Río Negro 35,4) son justo de esas regiones.

Hueco abierto: **el seed no tiene `comuna`**, hay que derivarla. Es el issue
#10 y bloquea la vista principal de la demo.

## 2 · Equipo

| Quién | Responsable de | Carpetas |
|---|---|---|
| **JP** (`JPalvaradoV`, admin) | Datos | `packages/core`, `packages/mcp-server` |
| **Martin** (`martinjespinozav-png`, write) | Agentes y demo | `packages/agents`, `apps/web` |

Las personas deciden y revisan; los Claudes implementan. Cada quien trabaja en
sus carpetas y no edita las del otro salvo petición explícita.

## 3 · Decisiones tomadas, y por qué

### LicitaCheck es solo lectura
`~/Desktop/hackkk` es [LicitaCheck](https://github.com/JPalvaradoV/licitacheck),
proyecto anterior de JP. **No se toca:** ni ramas, ni commits, ni ediciones.

La guía de setup original proponía copiarlo dentro de `packages/core` y seguir
desarrollando ahí. Se descartó: eso es editar el proyecto existente, solo que en
otro repo, y obliga a mantener dos copias divergentes. En vez de eso heredamos
tres cosas separadas: el contrato de datos, el conocimiento de la API, y un
snapshot congelado de datos.

### El stack es Python, no Node
La capa de datos es pandas (`process_data.py` carga Excel, renombra 18 columnas,
agrega y genera un grafo de 8,7 MB). En JavaScript no hay equivalente real de
pandas: reescribirlo a mano en 24 h tira a la basura la única ventaja real que
es llegar con un pipeline que ya funciona.

- **Python 3.13 + uv** (workspace), **ruff**, **pytest**, **pyright**.
- **Node existe solo como runtime de herramientas MCP** (`npx firecrawl-mcp`),
  no es lenguaje del proyecto.
- El contrato es **Pydantic**, y exporta **JSON Schema** gratis. Eso resuelve el
  contrato entre JP y Martin incluso si el front termina en TypeScript.

### El contrato se derivó, no se inventó
`packages/core/src/core/schemas/licitacion.py` sale del renombrado de columnas y
de la rúbrica de scoring de `process_data.py`. Se validó contra los datos reales:
los campos calzan exacto con `graph_data.json` en las tres entidades, y hay 0
inconsistencias entre `score` y `riesgo` en las 9.120 licitaciones.

Para cambiarlo **hay que avisarle al otro humano**. `/ship` regenera
`docs/contrato.json` y avisa cuando detecta el cambio.

## 4 · Estado del repo

```
hack-infrafuturo/                 2 commits · 9 issues · 2 colaboradores
├── CLAUDE.md                     reglas para ambos Claudes (incluye el TODO del track)
├── README.md
├── pyproject.toml                workspace uv
├── .mcp.json                     firecrawl (Croma pendiente, ver issue #5)
├── .env.example                  las llaves reales NUNCA se commitean
├── .claude/commands/             /sync /ship /tarea
├── data/seed/graph_data.json     snapshot congelado, 8,3 MB
├── docs/
│   ├── LICITACHECK.md            qué heredamos y las trampas del dataset
│   ├── OCDS-AWARDS.md            el hallazgo clave (leer antes del issue #1)
│   ├── CONTEXTO-INICIAL.md       este archivo
│   ├── contrato.json             JSON Schema generado
│   └── STATUS.md                 se actualiza al cerrar cada tarea
└── packages/
    ├── core/                     schemas + tests (9 pasando)
    ├── mcp-server/               vacío, issue #4
    └── agents/                   vacío, issues #6 y #7
```

Verificado: `ruff`, `ruff format`, **9 tests** y `pyright` en cero errores.
Reproducido con un clone limpio desde cero.

## 5 · El hallazgo que cambia el proyecto

**El crawler de LicitaCheck usa el endpoint equivocado.** Detalle completo en
`docs/OCDS-AWARDS.md`; el resumen:

El listado mensual devuelve cuatro URLs por licitación —
`urlTender`, `urlAward`, `urlPlanning`, `urlContract` — y `crawler.py` solo
consume la primera. En `/tender/` los oferentes aparecen únicamente si la
licitación llegó a `8-Adjudicada`: en una muestra de 35, **34 seguían en
`5-Publicada`** con fecha de cierre ya pasada. De ahí que el seed tenga
`oferentes` en **9 de 9.120** registros y le falte `monto` en **6.835 de 9.120**.

`urlAward` sí trae todo, con cobertura **8/8 en 2024-06, 2025-06, 2026-01,
2026-05 y 2026-09**, y latencia mediana de **0,20 s** (un mes completo ≈ 30 min
en un hilo). Entrega tres cosas que hoy no existen en el proyecto:

1. **Los oferentes** — `parties` con rol `tenderer`.
2. **Quién ganó** — `supplier` / `awards[].suppliers`.
3. **El monto real adjudicado** — `awards[].value`, no una estimación.

**Lo que habilita:** las 12 red flags actuales miran la *forma* de las bases
(plazos, descripciones, fragmentación). Ninguna mira el *resultado*. Cruzar
`tenderer` contra `supplier` detecta **competencia aparente**: varios oferentes
presentados, pero siempre gana el mismo. Eso es bastante más incriminatorio que
un plazo corto, y sale de datos oficiales. Es el issue #3.

## 6 · Los datos

`data/seed/graph_data.json` — snapshot del 2026-12-05, **no se regenera**.

- 9.120 licitaciones únicas · 882 organismos
- Riesgo: **5 CRÍTICO · 56 ALTO · 651 MEDIO · 8.408 BAJO**
- 17 regiones · 18 tipos de licitación
- Valida contra `core.schemas.GraphData`

### Rúbrica de scoring
Score = suma de pesos de los flags presentes, truncado en 100.
**CRÍTICO** ≥81 · **ALTO** ≥61 · **MEDIO** ≥31 · **BAJO** <31

| Flag | Peso |
|---|---|
| `clonacion_intensa` | 35 |
| `plazo_critico` | 30 |
| `descripcion_corta` · `proveedor_recurrente` | 25 |
| `privada` | 22 |
| `fragmentacion` | 20 |
| `plazo_apretado` · `cierre_post_weekend` | 18 |
| `re_publicacion` | 14 |
| `organismo_alto_riesgo` | 12 |
| `plazo_limite_legal` · `plazo_corto` | 10 |

`organismo_alto_riesgo` se aplica **después** del score base: es propiedad del
organismo, no de la licitación.

## 7 · Trampas conocidas (ya pagadas; no repetirlas)

- **Fechas en formato mixto.** El dataset combina ISO con `T` y
  `YYYY-MM-DD HH:MM:SS` en la misma columna. Hay que parsear con
  `format='mixed'` y `utc=True`, o pandas infiere un solo formato, manda el
  resto a `NaT` **en silencio** y borra los flags de plazo de miles de
  licitaciones. Es el bug del último commit de LicitaCheck.
- **Fechas vacías son `''`, no `null`.** Afecta a 17 de 9.120 en
  `fecha_cierre`. El contrato ya lo normaliza con un `BeforeValidator`.
- **`tipo` viene en dos vocabularios.** Excel oficial
  (`'Licitación pública inferior a 100 UTM'`) y OCDS
  (`'Licitación Pública Menor a 100 UTM (L1)'`). Cualquier match acepta los dos.
- **Una fila por ítem, no por licitación.** Agrupar por `id`: flags con OR,
  genéricos en lista, score recalculado sobre los flags agregados.
- **Nombres de proveedor duplicados con `|`** —
  `"SERTEC ASCENSORES LIMITADA | SERTEC LTDA."`. Partir y normalizar, o el mismo
  proveedor cuenta como dos.
- **La moneda varía** (vimos CLP y USD en la misma muestra). Comparar montos sin
  normalizar da resultados sin sentido.
- **Usar `requests`, no `urllib`.** El Python de python.org de la máquina de JP
  no tiene certificados instalados: `urllib` falla con
  `CERTIFICATE_VERIFY_FAILED`, `requests` usa certifi y funciona.
- Las URLs del listado vienen en `http://`; forzar `https://`.
- **`ModuleNotFoundError: No module named 'core'`** con los fuentes en su
  sitio: el editable install del venv se desincronizó (pasa si corres `uv run`
  desde subdirectorios distintos). Se arregla con `uv sync --reinstall`. No
  pierdas tiempo buscando el bug en el código.
- **No exportar `ANTHROPIC_API_KEY` al shell.** Si está en el entorno, Claude
  Code factura por token a la cuenta de API en vez de usar la suscripción
  (`Auth conflict: Using ANTHROPIC_API_KEY`). Las llaves van en `.env` y los
  scripts las cargan con `python-dotenv`. Por eso el comando
  `set -a; source .env; set +a; claude` que traía la guía original **no se usa**.
- **No clonar dentro de `~/Desktop/hackkk`.** Pasó dos veces: deja un repo git
  anidado dentro de LicitaCheck y un `git add -A` descuidado se lo traga.
  Trabajar siempre en `~/Desktop/hack-infrafuturo`.

## 8 · Los issues y sus dependencias

```
#1 core: cliente de urlAward ──┬─→ #3 competencia aparente (señal nueva)
                               └─→ #6 scraper (saca las URLs de documentos)
#2 core: scoring como función pura ─┬─→ #4 mcp-server
                                    └─→ #7 voz
#8 apps/web (independiente, puede arrancar de inmediato)
#5 ⚠️ Croma (hacer antes de mergear cualquier cambio a .mcp.json)
#9 Payku (solo si el track lo pide; si no, cerrar sin hacer nada)
```

**JP arranca por #1.** Es el que desbloquea más cosas.
**Martin puede arrancar por #8** sin esperar a nadie.

## 9 · Flujo de trabajo

1. Las tareas viven en GitHub Issues, cortas (1–2 h).
2. Cada persona le pide a su Claude `/tarea <n>`, revisa el plan y da el OK.
3. Claude implementa y corre `/ship`.
4. **La otra persona revisa el PR** (¿corre? ¿toca carpetas ajenas?) y mergea.
5. Después de cada merge, los dos corren `/sync`.

Cada 2 h: 5 minutos juntos para revisar `STATUS.md` y decidir qué se corta.

Para dos Claudes en paralelo en el mismo computador, usar worktrees:
```bash
git worktree add ../hack-feat-awards -b feat/1-awards
```

## 10 · Comandos

```bash
uv sync                     # instalar el workspace
uv run pytest               # tests
uv run ruff check .         # lint
uv run ruff format .        # formato
uv run pyright              # tipos
uv run contrato > docs/contrato.json   # exportar el contrato a JSON Schema
claude                      # lanzar Claude SIN sourcear .env (ver abajo)
```

## 11 · Pendientes (humanos)

- [ ] **Las llaves de API, antes del sábado:** Firecrawl, ElevenLabs, Croma,
      Payku (sandbox). Si se crean cuentas el sábado a las 17:00 se pierde la
      primera hora, que es justo la del primer merge end-to-end.
- [ ] Martin corre el setup en **su** máquina (Homebrew, `uv`, `gh`,
      `uv sync && uv run pytest` → `9 passed`).
- [ ] Decidir **cuántos meses crawlear** en la noche del sábado. A 30 min por
      mes, un año completo da patrones de proveedor recurrente mucho más densos
      que tres meses sueltos.
- [ ] Probar los worktrees una vez en frío.
- [ ] Confirmar en el kickoff que la organización acepta llegar con código base.
- [ ] Sábado 16:55: escribir el "Qué es" del `CLAUDE.md`.

## 12 · Una advertencia sobre el alcance

La tentación va a ser agregar más red flags. Resístela. Ya hay 12 y una nueva
mucho más fuerte (#3). **El cuello de botella de la demo no va a ser cuántas
señales detectas, sino cuán bien explicas una.** Un juez tiene que entender en
30 segundos por qué una licitación es sospechosa: *"plazo de 3 días para una
obra de $108 millones, y el mismo proveedor ganó las últimas 4"* convence; un
score de 87 sin explicación, no.
