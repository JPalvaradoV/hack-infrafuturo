# Prompt para la sesión que conecta `/api/clasificar` con la web

> Escrito el **2026-12-06 a las 07:05 de Chile**, con `main` en `a493588`.
> La demo es **hoy a las 13:00**. Si lees esto después de las 11:30, salta a
> *Si vas corto de tiempo*.

Pégale esto completo a una sesión nueva de Claude Code en
`~/Desktop/hack-infrafuturo`. Léelo entero antes de escribir una línea.

---

## Lo que hay que hacer, en una frase

El endpoint `/api/clasificar` ya existe, funciona y está en producción. La web
todavía no lo llama: sigue encasillando a la pyme con expresiones regulares
sobre palabras clave. **Tu trabajo es que `apps/web/app.js` llame al endpoint
cuando la persona termina de contar lo que hace, y muestre lo que vuelve sin
pisar lo que la persona corrigió a mano.**

Es lo único que queda entre el trabajo de esta madrugada y que se vea en la
demo.

---

## Antes de tocar nada

1. Lee `CLAUDE.md`, `docs/ESTADO.md` y `docs/DECISION-FOCO-SEGUROS.md`. No son
   opcionales: ahí están las reglas que no se rompen y lo que no se puede decir
   frente al jurado.
2. `git checkout main && git pull`. Debe quedar en `a493588` o después.
3. Crea tu rama: `git checkout -b feat/clasificar-en-la-web`. **Nunca trabajes
   en `main`.**
4. `uv run pytest` tiene que dar **332 passed**. Si no, para y avisa: algo se
   rompió antes de que llegaras.

---

## Situación actual, sin adornos

### Lo que está listo y en producción

| Qué | Dónde | Estado |
|---|---|---|
| El clasificador | [api/_clasificar.py](api/_clasificar.py) | 271 líneas, 27 tests |
| El endpoint | [api/index.py](api/index.py) | `POST /api/clasificar` |
| Las 31 actividades y 9 preguntas | [apps/web/data/normativa.js](apps/web/data/normativa.js) | mergeado en #38 |
| La capa HTTP con fallback | [apps/web/data/almacen.js](apps/web/data/almacen.js) | `window.ALMACEN` |
| El deploy que dice la verdad | [.github/workflows/deploy.yml](.github/workflows/deploy.yml) | un fallo sale rojo |

### Lo que falta y no es tuyo

Martin tiene que crear el Postgres en Neon y pegar `DATABASE_URL` y
`ANTHROPIC_API_KEY` en Vercel (está en [docs/DEPLOY.md](docs/DEPLOY.md), y se
lo mandamos por correo a las 07:00). Hasta que lo haga:

```
/api/salud   -> "motor": "sqlite", "persiste": false
/api/entorno -> "clasifica": false
```

**No esperes a que eso pase para trabajar.** Tu código tiene que funcionar con
`clasifica: false` igual: en ese caso la web se queda con las palabras clave y
lo dice en pantalla. Prueba en el escritorio, donde sí tienes la llave:

```bash
uv run uvicorn api.index:app --port 8099
```

Eso levanta la API **y** sirve `apps/web` en el mismo origen, exactamente como
en Vercel. Abre <http://localhost:8099>.

### Una trampa del deploy que tienes que conocer

El proyecto de Vercel está en la cuenta Hobby de Martin, y Hobby bloquea los
deploys según el **autor del commit**. Todo lo que commitee JP sale
`TEAM_ACCESS_REQUIRED` y **no se publica**, aunque el PR se mergee. Para que
algo tuyo llegue al sitio, Martin tiene que empujar un commit vacío a `main`:

```
git checkout main
git pull
git commit --allow-empty -m "deploy"
git push
```

Un deploy publica el árbol completo, así que su commit vacío es una firma, no
contenido: arrastra todo lo que haya en `main`. El check rojo del deploy en tu
PR es esperable y **no significa que tu código esté mal**. Compruébalo en el
log antes de asustarte.

---

## El contrato del endpoint

### Lo que manda el navegador

`POST /api/clasificar`, JSON:

```json
{
  "relato": "hago empanadas para eventos en Valparaíso",
  "catalogo": {
    "rubros":      [{"id": "gastronomia", "n": "...", "d": "...", "rubros": []}],
    "modos":       [{"id": "restoran", "n": "...", "d": "...", "rubros": ["gastronomia"]}],
    "condiciones": [{"id": "alcohol",   "n": "...", "d": "...", "rubros": ["gastronomia","comercio","agro"]}],
    "ideas":       [{"id": "eventos",   "n": "...", "d": "...", "rubros": []}]
  }
}
```

**La lista cerrada la manda el navegador, y eso es a propósito.** `normativa.js`
es un objeto JavaScript con comentarios y comas finales, no JSON: parsearlo
desde Python sería frágil, y la función de Vercel no instala el workspace (ver
`requirements.txt`). El navegador ya lo tiene cargado y es su dueño. El
beneficio es que `normativa.js` puede crecer sin tocar el endpoint.

En cada `Opcion`, `rubros` **vacío significa "vale en cualquier rubro"**. Ahí
está el único trabajo de traducción que tienes:

| En `normativa.js` | En el pedido |
|---|---|
| `modos[id].rubro` — un string | `rubros: [ese string]` |
| `condiciones[id].rubros` — un array | `rubros` tal cual |
| `IDEAS[].id` — sin rubro (están en `app.js`, no en `normativa.js`) | `rubros: []` |
| `RUBROS[].id` | `rubros: []` |

`n` y `d` son lo que el modelo lee para decidir; mándalos, ayudan. Las `claves`
(las expresiones regulares) **no** las mandes: no le sirven de nada y son ruido.

### Lo que vuelve

```json
{
  "ok": true,
  "fuente": "modelo",
  "modelo": "claude-haiku-5-5",
  "rubro": "gastronomia",
  "modos": ["casa"],
  "condiciones": {"alcohol": false},
  "ideas": ["eventos"],
  "confianza": 0.85,
  "razon": "dice que hace empanadas por encargo para eventos",
  "asof": "2026-12-06T10:12:03Z"
}
```

Los nombres son **los mismos que usa `estado` en `app.js`** a propósito, para
que se enchufe sin traducir.

### Cuando no hay modelo

El endpoint **nunca devuelve 500 ni 503**. Si falta la llave o la API falla,
responde 200 con:

```json
{"ok": false, "fuente": "sin_modelo", "motivo": "Falta ANTHROPIC_API_KEY en el servidor"}
```

Así el navegador decide, y la pantalla puede decir la verdad.

### Lo que el endpoint garantiza

`sanear()` en `api/_clasificar.py:199` valida **id por id** contra el catálogo
que mandaste. Un rubro inventado queda en `null`; una actividad o condición de
otro rubro se descarta; una condición que no sea `true` o `false` queda sin
responder; `confianza` se acota a 0–1. **No vuelvas a validar en el navegador
lo que ya está garantizado ahí**, pero tampoco asumas que todo lo que pediste
viene de vuelta: `rubro` puede ser `null` y las listas pueden venir vacías.

---

## La regla número uno del proyecto, que aplica acá

**El modelo CLASIFICA, nunca redacta normativa.** Encasillar es un juicio sobre
las palabras del usuario. Decir qué exige la ley no lo es: eso sale de
`data/curated/*.yaml`, con norma, fuente y nivel de verificación, y donde no
hay fuente la web dice que no hay.

Si tu código alguna vez muestra un texto de permiso que vino del endpoint, se
rompió la regla. El endpoint solo devuelve **ids**; los permisos los sigue
armando `app.js` desde `N.permisos` como hoy.

---

## Dónde enchufarlo, con números de línea

Todo pasa en [apps/web/app.js](apps/web/app.js) (2.827 líneas) y, si decides
poner el `fetch` en la capa HTTP, en
[apps/web/data/almacen.js](apps/web/data/almacen.js).

| Línea | Qué es | Qué hacer |
|---|---|---|
| `app.js:54` | `const estado = {...}` | agregar lo que necesites para mostrar la procedencia (ver abajo) |
| `app.js:409` | `function interpretar(texto, rubroFijo)` | **no la toques.** Es el piso: las palabras clave siguen siendo la primera respuesta |
| `app.js:439` | `const IDEAS = [...]` | de acá sale la lista `ideas` del catálogo |
| `app.js:815` | `relato.addEventListener("input", ...)` con `setTimeout(..., 250)` | este sigue siendo el de palabras clave. **No llames al modelo acá** |
| `app.js:821` | `function aplicarRelato(texto, {rubroFijo})` | el punto de entrada. Lo del modelo tiene que converger acá |
| `app.js:488` | `modosDe`, `modosActivos` | ya filtran por rubro; respétalos |
| `almacen.js:106` | `pedir("/api/solicitudes", ...)` | copia este patrón, no inventes otro |

### El patrón que ya existe y hay que seguir

`almacen.js` tiene resuelto lo difícil: `conPlazo()` corta a los 2.500 ms con
`AbortController`, `pedir()` normaliza los errores, y `despertar()` deja
`hayApi` y `persiste` en `window.ALMACEN`. Lo natural es agregar ahí un
`clasificar(relato, catalogo)` que devuelva `{ok, ...}` y nunca lance, y
exportarlo en `window.ALMACEN`. Así `app.js` no sabe de HTTP, igual que hoy.

Para el clasificador el plazo de 2.500 ms es muy corto: el modelo se toma
entre 1 y 4 segundos. Usa un plazo propio de unos **8 segundos** y deja el de
las solicitudes como está.

---

## Las cuatro cosas que tienen que quedar bien

### 1. Cuándo se llama

**Al terminar de dictar o de escribir, no por cada tecla.** El `input` de la
línea 814 dispara a los 250 ms; eso está bien para las palabras clave, que son
gratis, y está mal para el modelo, que cuesta plata y tokens. Opciones, de
mejor a peor:

- al `blur` del textarea, o cuando termina el dictado de voz;
- un botón explícito ("afinar con IA"), que además se ve bien en la demo;
- un debounce largo, de 1.200 ms o más, y solo si el texto cambió de verdad y
  tiene al menos unas 15 palabras.

Elige una y déjala comentada en el código. **No llames dos veces con el mismo
relato**: guarda el último texto que mandaste y compara.

### 2. Primero las palabras clave, después el modelo

La pantalla **nunca** espera al modelo. El orden es:

1. la persona escribe → `interpretar()` responde al instante, como hoy;
2. en paralelo sale la llamada al endpoint;
3. cuando vuelve, se reemplaza lo que puso el relato — **y solo eso**.

Si el modelo no contesta, no pasa nada: la pantalla ya tenía una respuesta.

### 3. Lo que la persona corrigió a mano no se pisa. Nunca.

Esto es lo más importante y lo más fácil de romper. `app.js` ya lleva la
cuenta, y los nombres dicen exactamente qué son:

- `estado.modosAuto` — las actividades que puso el relato. Estas sí se pueden
  reemplazar.
- `estado.modosOff` — las que la persona **apagó**. No se vuelven a prender.
- `estado.condManual` — las condiciones que la persona **contestó**. El relato
  no las pisa (mira `app.js:845`), y el modelo tampoco.
- `estado.condiciones[id]` — ausente significa **sin responder**, y es una
  respuesta legítima. No la rellenes con `false`.

Lee `aplicarRelato` (líneas 821–876) completa antes de escribir nada: el
mecanismo de "lo que el relato puso y ya no nombra se va, lo que la persona
apagó no vuelve" ya está ahí. **Reúsalo, no lo dupliques.** Si el modelo
necesita su propio conjunto (`modosModelo`), que siga la misma lógica.

### 4. Que se vea que lo puso un modelo

Regla del proyecto: **toda respuesta con datos incluye la fuente y un
timestamp.** El endpoint te manda `modelo`, `razon`, `confianza` y `asof`. En
pantalla tiene que quedar:

- que esto lo encasilló un modelo, con su nombre;
- la `razon`, que está escrita para que la pyme la verifique contra su propio
  relato;
- y que lo puede cambiar con un clic, porque puede.

Si `ok: false`, dilo también: *"no pudimos afinarlo con IA, esto salió de
palabras clave"*. Una mentira piadosa acá es peor que el fallback.

---

## Cómo probarlo

### En el escritorio, con llave

```bash
uv run uvicorn api.index:app --port 8099
```

Relatos que las palabras clave fallan y el modelo debería acertar — pruébalos:

| Relato | Qué debería salir |
|---|---|
| `hago empanadas para eventos` | `gastronomia`, no `ninguno` |
| `tengo tres máquinas y coso ropa para tiendas` | `manufactura`, no `transporte` por "tiendas" |
| `llevo cosas de un lado a otro con mi camioneta` | `transporte` / `fletes` |
| `arreglo baños y cocinas en casas` | `construccion` |

El último es el que más importa: "tiendas" es clave de `fletes`, así que hoy
una costurera que le vende a tiendas puede caer en transporte. Verifica ese.

### Sin llave, que es como está Vercel ahora

```bash
ANTHROPIC_API_KEY= uv run uvicorn api.index:app --port 8099
```

La web tiene que funcionar **igual** que ayer y decirlo en pantalla.
Esta prueba no es opcional: así está la demo si Martin no alcanza.

### Antes de commitear, siempre

```bash
uv run ruff check . && uv run ruff format --check . && uv run pytest
```

Si tocas `almacen.js` o `app.js` no hay tests de JS en el repo, así que la
prueba es el navegador. Deja dicho en el PR qué relatos probaste y qué salió.

---

## Si vas corto de tiempo

Recorta en este orden, de lo primero que se va a lo último:

1. **Lo mínimo que vale la pena:** el `fetch`, reemplazar `rubro` y `modos`, y
   un texto que diga que lo afinó un modelo. Con eso ya hay historia para el
   pitch.
2. Las `condiciones` y las `ideas` del modelo.
3. La animación o el pulido visual de la procedencia.

**Lo que no se recorta nunca:** que la persona pueda corregir y que su
corrección gane, y que sin llave la web funcione y lo diga. Si tienes que
elegir entre que el modelo se vea y que la web no mienta, gana que no mienta.

---

## Las reglas del repo, por si no alcanzaste a leer `CLAUDE.md`

- `~/Desktop/hackkk` (LicitaCheck) es **solo lectura**. Nunca escribas ahí.
- Nunca trabajes en `main`. Rama `feat/<tema>`.
- `packages/core` y `packages/mcp-server` son de JP; `packages/agents` y
  `apps/web` son de Martin. Vas a editar `apps/web`: **JP ya lo autorizó**
  porque Martin se quedó sin créditos de Claude.
- Nunca escribas llaves ni tickets en el código. Variables de entorno.
- Toda respuesta con datos lleva fuente y timestamp.
- **No mergees ningún PR sin preguntarle a JP.** Abre el PR y pregunta.
- Al terminar, agrega **1 línea** a `docs/STATUS.md`.
- Commits y PRs chicos, menos de ~300 líneas.
- Garantías: **DS 661/2024**, nunca DS 250, que está derogado.

## Deuda conocida, que no es tuya

- El `VERCEL_TOKEN` viajó como asunto de un correo en texto plano. Hay que
  revocarlo cuando termine la hackathon.
- Se podría quitar la metadata de git del deploy para que nadie quede bloqueado
  nunca más, y así Martin no tendría que firmar cada deploy. Está anotado en
  `docs/STATUS.md` y queda para después de la demo.
- `feat/refrescar-licitaciones` (commit `0484cfc`) no tiene PR. Es cosmético.

---

## Qué es "listo"

- La web llama al endpoint cuando la persona termina de contar, una sola vez
  por relato.
- Lo que vuelve reemplaza lo que puso el relato y **no** lo que tocó la persona.
- En pantalla se lee que lo encasilló un modelo, con su razón.
- Sin llave, la web funciona igual que ayer y lo dice.
- `ruff` y los 332 tests en verde.
- Una línea nueva en `docs/STATUS.md`.
- PR abierto, con los relatos que probaste escritos en la descripción, y
  **preguntado a JP** antes de mergear.
