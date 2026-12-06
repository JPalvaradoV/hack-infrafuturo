# Arranque de una sesión nueva

> Última revisión: **2026-12-06**. Este archivo se queda corto solo: lo que manda
> es lo que digan `git` y `gh`, no lo que diga acá. Si algo no calza, créele al
> repo y corrige este archivo.

Para Claude: **esto es lo primero que se lee**, antes de proponer o tocar nada.
Son cuatro pasos y ninguno modifica el repo.

---

## 1. Mirar el repo y GitHub antes de opinar

`gh` existe pero **no está en el PATH**: úsalo como `/opt/homebrew/bin/gh` o
exporta `PATH=/opt/homebrew/bin:$PATH`.

```bash
cd ~/Desktop/hack-infrafuturo && export PATH=/opt/homebrew/bin:$PATH
git fetch --all --prune && git status --short && git log --oneline -12 main
gh pr list --state open    # lo que está esperando decisión
gh pr list --state merged --limit 10
gh issue list --state open
git branch -r --format='%(refname:short)  %(committerdate:relative)  %(authorname)'
```

Qué buscar:

- **PRs abiertas.** Las mergea JP y nadie más. **No mergees ninguna sin
  preguntarle.**
- **Si `main` está verde:** `uv sync && uv run ruff check . && uv run ruff format --check . && uv run pytest`.
- **Ramas sin mergear** que no sean de la tarea actual: pueden ser trabajo a
  medias de alguien.

## 2. Ver cómo va el trabajo de Martin

Martin es el otro humano del equipo. **`apps/web` y `packages/agents` son de él**;
`packages/core` y `packages/mcp-server` son de JP. El contrato compartido vive en
`packages/core/src/core/schemas/` y para cambiarlo hay que avisarle antes.

Su usuario de GitHub es **`martinjespinozav-png`** y firma los commits como
`Martin`. Para ver en qué está:

```bash
git log main --author=Martin --format='%h %ad %s' --date=format:'%d-%m %H:%M' | head
git branch -r --format='%(refname:short) %(committerdate:relative) %(authorname)' | grep -i martin
gh pr list --state all --limit 15 --json number,state,author,title \
  --jq '.[] | select(.author.login | test("martin";"i")) | "#\(.number) \(.state): \(.title)"'
```

**Al 6 de diciembre, 05:00:** lo último de Martin son los PRs **#17** (Guía de
Ruta para cualquier rubro) y **#19** (perfil territorial), los dos mergeados, con
su último commit a las 23:36 del 5 de diciembre. **No ha empujado nada desde
entonces** y no ha contestado los dos últimos correos. Todo lo que vino después
en `apps/web` lo hizo JP, con su permiso explícito para esta iteración.

**Cosas que están esperando a Martin.** Si aparece con respuesta, esto se
desbloquea:

1. **El peso de la cercanía en el puntaje.** Hoy experiencia y foco pesan 55 y
   la cercanía 15, así que una especialista nacional le gana a una local salvo
   empate, y el empate lo decide la cercanía. JP le propuso tres salidas y
   prefiere la **(b)**: dos recomendaciones parejas, "la más especialista" y "la
   más cercana", sin mezclar la cercanía dentro del número. Cualquiera que elija
   va como test en `core`.
2. **El orden de los cuatro bloques de la vista de corredora**, y si la búsqueda
   va por **nombre o por RUT** (hoy nombre).
3. **La licencia A5 y el permiso de alimentos refrigerados**, que viven los dos
   en `permisos.mayor` de `apps/web/data/normativa.js`: alguien que solo hace
   fletes y dice "llevo carga peligrosa" responde la condición pero no ve la A5.
   Moverlos es cambiar su taxonomía.
4. **Las dos filas de guía de despacho** cuando salen fletes y carga mayor
   juntos. Es anterior a todos estos PRs.
5. **El agente de voz con ElevenLabs.** La llave está verificada con 131.000
   caracteres sin usar y `packages/agents` tiene **un solo archivo vacío**. Hoy
   el dictado usa la Web Speech API del navegador.

**Ojo con el issue #13 (J3, puntaje de corredores):** está asignado a
`JPalvaradoV` en GitHub, pero por correo quedó acordado que lo hace Martin. Si
importa, hay que aclararlo con él antes de que alguien lo tome.

La conversación con Martin va por correo, en el hilo
**"PR #17 listo para revisar + lo que necesitas para el prompt de J3"**. Ahí está
todo lo acordado, incluido lo que JP ya le respondió.

## 3. Leer los documentos, en este orden

1. **`CLAUDE.md`** — las reglas de trabajo. No son negociables.
2. **`docs/ESTADO.md`** — el estado del proyecto. Es el punto de entrada.
3. **`docs/DECISION-FOCO-SEGUROS.md`** — ⭐ **el rumbo vigente**, y las tres
   cosas que hay que decidir antes de construir.
4. **`apps/web/README.md`** — cómo corre la web, qué es provisional y cómo
   regenerar los datos.
5. Solo si hace falta el detalle: `docs/RUBRICA.md` (cómo nos evalúan),
   `docs/COMPETENCIA.md` y `docs/GARANTIAS.md` (lo que **no** se puede decir
   frente al jurado), `docs/investigacion-pivote/inv-1` a `inv-10` (los informes;
   `inv-9` tiene la fórmula del puntaje de corredores).

`docs/CONTEXTO-INICIAL.md` está **escrito antes del pivote**: sirve para el
estado del repo y las trampas del dataset, no para el rumbo.

## 4. El foco, en dos frases

**Conectamos pymes y startups con los corredores de seguros que de verdad saben
de su seguro y están en su región.** La pyme cuenta qué hace y dónde, y recibe
sus permisos y los seguros que le sirven, con norma y fuente; del otro lado, la
corredora recibe las pymes que buscan lo que ella sabe colocar.

**Las licitaciones ya no son una pata del producto** (decisión del 6-dic):
mostrarlas era reinventar lo que Mercado Público y LicitaUno ya hacen. Quedan
como contexto de la póliza de garantía y de la demanda por territorio.

### Lo que falta, y está esperando decisión de JP

1. **La corredora tiene que ver pymes, no solo mercado.** Hoy su vista muestra el
   agregado. Falta la demanda pyme por pyme, y eso exige que el perfil salga del
   `localStorage`: **la web no tiene backend**. O backend de verdad, o casos
   sembrados y decirlo. La recomendación escrita es la segunda.
2. **Separar los seguros vitales de los convenientes.**
3. **Sacar la lista de licitaciones para postular**, dejando el dato como
   contexto.

**No empieces a construir la vista de corredora con pymes hasta que (1) esté
resuelto**, porque condiciona las otras dos.

---

## Cómo se trabaja acá

```bash
uv sync                                               # instalar el workspace
uv run ruff check . && uv run ruff format --check . && uv run pytest
uv run python -m http.server 5173 --directory apps/web   # ver la web
```

- **Nunca trabajes en `main`.** Rama `feat/<n-issue>-<tema>`.
- **No mergees ninguna PR sin preguntarle a JP.**
- **`~/Desktop/hackkk` (LicitaCheck) es SOLO LECTURA.** Nunca escribas ahí.
- No edites carpetas de otro dueño salvo que el humano lo pida explícitamente.
- Todo dato lleva `fuente_url`, `as_of` y verificación. Si no está en la base
  curada, se dice que no está: **nunca se completa con plausibilidad.**
- El pago del corredor no altera su puntaje.
- La demo no depende de APIs en vivo: lo que venga de afuera va a `cache/`.
- Nunca llaves ni tickets en el código; van en `.env` y los scripts las cargan
  con `python-dotenv`. **No exportes `ANTHROPIC_API_KEY`** antes de lanzar
  `claude`.
- Commits y PRs chicos (menos de ~300 líneas escritas a mano).
- Garantías: **DS 661/2024**, nunca DS 250 (derogado).
- Una línea en `docs/STATUS.md` por tarea terminada.
- Copy en español de Chile, segunda persona, sin jerga. Tokens de `styles.css`:
  verde marca y acción, amarillo atención, rojo sanciones.

## Regenerar los datos de la web

```bash
uv run python apps/web/scripts/fetch_abiertas.py      # ~20 min: la API tira 429
uv run python apps/web/scripts/clasificar_rubros.py   # rápido, reusa el caché
uv run python apps/web/scripts/build_data.py          # regenera generado.js
```

Las licitaciones abiertas **se vencen**: al 6 de diciembre hay 587 vigentes y la
primera cierra el 7. Mientras sigan en la web como contexto, hay que refrescarlas
antes de cualquier demo. El fetch avisa cómo va cada 100 candidatas, así que se
puede seguir con `tail -f` sobre su log.

El rubro de cada licitación abierta lo asigna **Inkling 2 Mini (Velum Labs)**,
offline, y queda en `cache/rubros_abiertos.json` con la razón que dio el modelo.
La web dice que lo puso un modelo, con fecha, y que puede equivocarse.

## Llaves, verificadas el 6-dic

Anthropic, **Velum** (en uso, clasifica rubros), Croma, Mistral y **ElevenLabs**
(131.000 caracteres sin usar) responden. **Firecrawl nunca la dieron.**
**Wispr Flow no se puede integrar al sitio**: su API exige aprobación empresarial
y los 3 meses Pro no la incluyen (`inv-5` §4).

## Trampas que ya nos costaron tiempo

- **`ModuleNotFoundError: No module named 'core'`** con los archivos en su sitio:
  el venv perdió el editable install. `uv sync --reinstall`.
- **El CSV de corredores trae `region` como código numérico**, no nombre
  (9 = Araucanía, 13 = Metropolitana), y las comunas vienen sucias.
- **Croma:** los filtros `type` + `number` no funcionan; usa query libre.
- **La API de Mercado Público tira 429** casi siempre. El script ya lo maneja.
- **Al mergear una pila de PRs:** si el repo no borra las ramas, GitHub **no**
  reapunta las bases solo. Hay que mover la base de cada PR a `main` antes de
  mergearla, o la segunda se va a la rama de la primera sin que nada avise.
- **`.claude/launch.json` usa `python3`**, no `python`, que no está en el PATH.
- Si corres un script con la salida redirigida a un archivo, Python guarda los
  `print` en memoria: usa `flush=True` o no verás nada hasta el final.
- **GitHub no cierra issues con "Cierra #N"**, solo con `Closes` o `Fixes`.

## Lo primero que hay que hacer

Después de los cuatro pasos de arriba, **pregúntale a JP qué abordamos**, y
plantea la decisión de **backend o casos sembrados** si todavía no está tomada.
No construyas sobre ella antes de que conteste.
