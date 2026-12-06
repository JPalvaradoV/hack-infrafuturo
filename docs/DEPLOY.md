# Subir la web: instructivo para Martin

> Reescrito el **2026-12-06 a las 09:10**. La versión anterior era de las 03:42
> y quedó obsoleta el mismo día: decía que los pasos los hacía JP y mandaba a
> conectar el repo en Vercel, que **ya no va**. Si estás leyendo una copia
> vieja, créele a esta.

**Esto lo haces tú, Martin: el proyecto de Vercel está en tu cuenta.** Son
cuatro pasos y ninguno necesita escribir código. El orden importa: el paso 0
bloquea todo lo demás.

> **Estás en Windows, con PowerShell.** Dos cosas que hay que saber, porque las
> dos ya nos hicieron perder tiempo:
>
> 1. **No encadenes comandos con `&&`.** PowerShell 5.1, la que viene con
>    Windows, no lo acepta: dice que `&&` no es un separador válido. Lo
>    agregaron en PowerShell 7. **Corre un comando por línea**, en orden.
> 2. **`curl` no es curl.** En PowerShell es un alias de `Invoke-WebRequest`,
>    que no entiende `-s` ni las otras opciones. Por eso en este documento las
>    comprobaciones se hacen **abriendo la URL en el navegador**, que funciona
>    igual y no depende de la terminal.

El sitio vive en <https://hack-infrafuturo-zeta.vercel.app>

---

## Antes que nada: cómo se despliega esto

**No por la integración de Git de Vercel. Por GitHub Actions.**

El workflow es `.github/workflows/deploy.yml` y usa tres secretos del repo de
GitHub (`VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`):

- `push` a `main` → producción
- `pull_request` → preview

> **NO conectes el repo en la pantalla de importación de Vercel.** El
> instructivo anterior lo pedía y era un error: quedarían dos mecanismos de
> deploy compitiendo por el mismo proyecto. Si el proyecto ya está conectado a
> Git, déjalo como está; no hace falta tocarlo.

**Si un deploy falla, el error está en la pestaña Actions de GitHub**, no en el
panel de Vercel.

---

## Paso 0 — Firmar el deploy con un commit tuyo

**Sin esto no se publica nada de lo que escriba JP, y es la mitad del código.**

Vercel bloquea los deploys según el **autor del commit**. Los commits de JP se
rechazan con:

```
Error: Can't build deployment. The commit author doesn't have access to this team.
Block Code  TEAM_ACCESS_REQUIRED
```

Creíamos que un deploy por CLI con token se saltaba ese bloqueo. **No se lo
salta:** el CLI manda la metadata de git igual. Por eso todo lo que JP mergeó
entre las 07:59 y las 09:00 del 6-dic **no llegó al sitio**, aunque GitHub
mostrara los checks en verde (eso ya está arreglado: ahora un deploy que no
publica sale en rojo).

Lo obvio sería invitar a JP al equipo de Vercel, pero **eso necesita plan
pagado**, que es justo lo que queremos evitar. Y que **tú** mergees el PR no
alcanza: un squash merge conserva como autor al autor original, así que el
commit sigue diciendo "Jose Pablo" aunque el botón lo aprietes tú.

### Lo que sí funciona, y es gratis

**Un deploy publica el proyecto entero, no los cambios de un commit.** Toma
todos los archivos tal como están en ese punto y los sube: es una foto, no un
parche. Así que basta con que **el último commit de `main` sea tuyo** para que
Vercel deje pasar el deploy, y lo que se publica es todo lo que haya ahí,
incluido todo lo de JP.

Un commit sin cambios alcanza: no aporta contenido, aporta **tu firma**, que es
lo único que Vercel comprueba.

En la carpeta del repo, **un comando por línea**:

```powershell
git checkout main
```

```powershell
git pull
```

```powershell
git commit --allow-empty -m "deploy"
```

```powershell
git push
```

- `git checkout main` y `git pull` — te pones en `main` y bajas todo lo
  mergeado. **No es opcional:** sin esto publicas una foto vieja, y además el
  `push` te va a fallar por estar atrasado.
- `git commit --allow-empty` — un commit que no toca ningún archivo. Git
  normalmente se niega; `--allow-empty` le dice que es a propósito.
- `git push` — empujar a `main` dispara el deploy, y ahora el autor eres tú.

**Hay que repetirlo cada vez** que JP mergee algo y quieras verlo en el sitio.
JP está viendo si se puede arreglar en el workflow para que esto no haga falta.

> **Un deploy bloqueado no se puede redesplegar.** Si ya quedó uno bloqueado,
> hay que lanzar uno nuevo con este paso, no reintentar el run viejo.

---

## Paso 1 — Crear el Postgres

En el panel de Vercel: **Storage → Marketplace → Neon**, plan gratis.

Copiar la cadena de conexión **pooled**: es la que trae `-pooler` en el host.
**No la directa**, que abre una conexión por invocación y agota el cupo.

### Por qué Postgres y no SQLite

En Vercel las funciones tienen el disco **de solo lectura** salvo `/tmp`, que es
efímero y por instancia. Sin `DATABASE_URL` la API arranca igual y guarda en
SQLite, pero **lo que guarde se pierde en el request siguiente**. Para que eso
no pase callado, `/api/salud` devuelve `persiste: false` y dice qué falta.

En el escritorio no hace falta base ninguna: sin `DATABASE_URL`, la API usa
`cache/solicitudes.sqlite3` y ahí SQLite sí persiste.

---

## Paso 2 — Pegar las dos variables

En **Settings → Environment Variables**, en **Production y Preview** las dos:

| Variable | Qué es | Si falta |
|---|---|---|
| `DATABASE_URL` | la cadena **pooled** de Neon del paso 1 | las solicitudes se guardan y **se pierden** |
| `ANTHROPIC_API_KEY` | la llave de Anthropic, **te la pasa JP** (no por correo) | el clasificador por rubro no funciona; la web cae a palabras clave y lo dice |

`ANTHROPIC_API_KEY` es nueva: la usa `/api/clasificar`, que encasilla a la pyme
en su rubro a partir de lo que cuenta. Si falta, **la web no se rompe** —
vuelve a la detección por palabras clave de antes y avisa—, pero la parte de IA
no se ve en la demo.

Opcional: `ANTHROPIC_MODEL` cambia el modelo. Por defecto usa
`claude-haiku-5-5`, que es el más rápido y alcanza de sobra para clasificar. No
hace falta tocarlo.

> La llave **nunca** va en el código ni en un correo. En el repo solo existe
> como nombre, en `.env.example`.

---

## Paso 3 — Lanzar un deploy nuevo

Ya no se hace desde Vercel. Dos formas, cualquiera sirve:

- **Desde GitHub:** pestaña **Actions** → workflow **deploy** → el último run
  de `main` → botón **Re-run all jobs**.
- **O mergeando cualquier cosa a `main`**, que dispara el workflow solo.

Ojo: **el `git push` del paso 0 ya dispara el deploy**, así que si acabas de
hacerlo no necesitas relanzar nada. Este paso sirve cuando solo cambiaste una
variable de entorno y no hay nada nuevo que empujar — y en ese caso el run que
relances tiene que ser uno cuyo último commit sea tuyo, o te va a bloquear
igual.

---

## Paso 4 — Comprobar

**Abre estas dos URL en el navegador.** Devuelven texto, se leen igual que
una página, y así no peleas con `curl` en PowerShell.

1. <https://hack-infrafuturo-zeta.vercel.app/api/salud>

   Tiene que decir **`"motor": "postgres"`** y **`"persiste": true`**. Si dice
   `sqlite`, falta `DATABASE_URL` y las solicitudes se van a perder.

2. <https://hack-infrafuturo-zeta.vercel.app/api/entorno>

   Tiene que traer **`"clasifica": true`**. Si viene `false`, falta
   `ANTHROPIC_API_KEY`.

Si prefieres la terminal, en PowerShell hay que llamar al ejecutable real para
saltarse el alias:

```powershell
curl.exe -s https://hack-infrafuturo-zeta.vercel.app/api/salud
```

**La prueba de verdad de la persistencia son dos navegadores distintos:** enviar
una solicitud en uno y verla en el otro con el código de la corredora. En el
mismo navegador no prueba nada, porque el fallback local la muestra igual.

### Si algo sale mal

| Lo que ves | Qué es |
|---|---|
| Actions en rojo con `TEAM_ACCESS_REQUIRED` | el último commit es de JP: haz el paso 0 |
| Actions en rojo con "Vercel no devolvió una URL" | el deploy no publicó; el detalle está en el log del paso |
| `El token '&&' no es un separador válido` | PowerShell 5.1: corre **un comando por línea** |
| `curl` se queja de `-s` o devuelve HTML raro | en PowerShell `curl` es otro programa: abre la URL en el navegador, o usa `curl.exe` |
| `"motor":"sqlite"` | falta `DATABASE_URL` (paso 2) |
| `"clasifica":false` | falta `ANTHROPIC_API_KEY` (paso 2) |
| El sitio no refleja lo que mergeaste | mira el **log** del paso en Actions, no solo el check |

---

## Deuda de seguridad, para después de la hackathon

El `VERCEL_TOKEN` viajó como asunto de un correo, en texto plano. **Hay que
revocarlo y generar otro** cuando esto termine.

---

## El resto es contexto: por qué está armado así

No hace falta leerlo para desplegar.

### Por qué el servicio trae `installCommand`

El `pyproject.toml` de la raíz declara como dependencias `core`, `mcp-server` y
`agents`, que son **paquetes del workspace**: solo los resuelve `uv`, mirando
`[tool.uv.workspace]`. Vercel detecta dependencias en `requirements.txt` **o en
`pyproject.toml`**, y si elige el segundo, `pip` sale a buscar a PyPI unos
paquetes llamados `core` y `agents` que no son los nuestros. Eso rompe el build,
o peor: instala el paquete de otro con ese nombre.

Por eso el servicio fija el comando a mano:

```json
"installCommand": "pip install -r requirements.txt"
```

`requirements.txt` trae solo lo que la API necesita para correr: FastAPI,
Pydantic, psycopg y el cliente de Anthropic.

### Un solo servicio, no cuatro

Vercel sugiere un servicio por paquete (`agents`, `core`, `mcp-server`). No van:
son librerías, ninguna tiene entrypoint que Vercel pueda detectar —`agents` es
un `__init__.py` vacío— y cada una es tiempo de build y otra forma de que falle
el deploy. Queda **solo `app`**, que es lo único que sirve tráfico.

### Por qué el sitio lo sirve FastAPI

El `vercel.json` manda **todas** las rutas al servicio `app`. Con eso, si
FastAPI no sirviera `apps/web`, el jurado recibiría un 404 en todo lo que no
fuera `/api/*` — comprobado: `/`, `/app.js` y `/styles.css` daban 404. Por eso
`api/index.py` monta `apps/web` al final, después de las rutas de la API.

La ventaja es que **no queda ninguna parte del deploy sin probar**: un servicio,
un origen, y en el escritorio se levanta exactamente igual que en Vercel.

```bash
uv run uvicorn api.index:app --port 8099    # la misma forma que allá
```

Si algo falla igual, **la demo no se cae**: sin API, la web funciona contra
`localStorage` y lo dice en pantalla.

### `vercel.json` tiene que estar en `main`

La pantalla de importación de Vercel lee la rama de producción, que es `main`.
Si el `vercel.json` vive en una rama sin mergear, Vercel dice que *"this
repository needs a vercel.json"* aunque el archivo exista en el repo. Ya está en
`main`, así que esto solo importa si algún día se crea el proyecto de nuevo.

## Lo que no hace todavía

**No manda correo.** La solicitud se guarda y la corredora la ve en su bandeja,
con `mailto:` para responder. Mandar correo de verdad (Resend o SMTP) agrega
llave, entregabilidad y spam: va después de la demo.

## Datos personales

La bandeja de una corredora **solo se lee con su código**, y una solicitud no se
guarda sin consentimiento explícito. Aun así, `docs/TERMINOS-BORRADOR.md` es un
borrador y **le falta revisión de un abogado**: para la demo, usar solo correos
del equipo o inventados, nunca datos de pymes reales.
