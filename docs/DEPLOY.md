# Subir la web: Vercel + Postgres

> Escrito el 2026-12-06. Dos pasos piden la cuenta de JP: **crear la base** y
> **conectar el repo**. El resto ya está en el repo y probado en el escritorio.

## Por qué Postgres y no SQLite

En Vercel las funciones tienen el disco **de solo lectura** salvo `/tmp`, que es
efímero y por instancia. La documentación de Vercel lo dice: **SQLite no sirve
para datos que deban sobrevivir entre requests**. Si subimos sin `DATABASE_URL`,
la API arranca igual y guarda en SQLite, pero **lo que guarde se pierde**. Para
que eso no pase callado, `/api/salud` devuelve `persiste: false` y el aviso de
qué falta.

En el escritorio no hace falta base ninguna: sin `DATABASE_URL`, la API usa
`cache/solicitudes.sqlite3` y ahí SQLite sí persiste.

## Primero: el `vercel.json` tiene que estar en `main`

La pantalla de importación de Vercel lee **la rama de producción**, que es
`main`. Si el `vercel.json` vive en una rama sin mergear, Vercel dice que *"this
repository needs a vercel.json"* aunque el archivo exista en el repo. No es un
problema de contenido: es de rama.

## Los tres pasos

1. **Crear el Postgres.** En el panel de Vercel, Storage → Marketplace → Neon,
   plan gratis. Copiar la cadena **pooled** (la que trae `-pooler` en el host);
   la directa abre una conexión por invocación y se acaba el cupo.
2. **Conectar el repo** `JPalvaradoV/hack-infrafuturo` como proyecto nuevo. Sin
   framework y sin comando de build: `vercel.json` declara **un solo servicio**
   (`app`, con `entrypoint: api/index.py`) y manda todo ahí. El sitio lo sirve
   esa misma aplicación, así que no hay reparto entre lo estático y la función,
   ni CORS, ni dos orígenes.
3. **Pegar la variable** `DATABASE_URL` en Settings → Environment Variables, en
   Production y Preview. Volver a desplegar.

## Comprobar, antes de la demo

```bash
curl -s https://<el-dominio>/api/salud
```

Tiene que decir `"motor": "postgres"` y `"persiste": true`. Si dice `sqlite`,
falta la variable y **las solicitudes se van a perder**.

La prueba de verdad son dos navegadores distintos: enviar una solicitud en uno
y verla en el otro con el código de la corredora. En el mismo navegador no
prueba nada, porque el fallback local la muestra igual.

## Por qué el servicio trae `installCommand`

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
Pydantic y psycopg. Probado en un venv limpio con **solo** esas tres: el sitio y
la API responden igual.

## Un solo servicio, no cuatro

Vercel sugiere un servicio por paquete (`agents`, `core`, `mcp-server`). No van:
son librerías, ninguna tiene entrypoint que Vercel pueda detectar —`agents` es
un `__init__.py` vacío— y cada una es tiempo de build y otra forma de que falle
el deploy. Queda **solo `app`**, que es lo único que sirve tráfico.

## Por qué el sitio lo sirve FastAPI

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

## Lo que no hace todavía

**No manda correo.** La solicitud se guarda y la corredora la ve en su bandeja,
con `mailto:` para responder. Mandar correo de verdad (Resend o SMTP) agrega
llave, entregabilidad y spam: va después de la demo.

## Datos personales

La bandeja de una corredora **solo se lee con su código**, y una solicitud no se
guarda sin consentimiento explícito. Aun así, `docs/TERMINOS-BORRADOR.md` es un
borrador y **le falta revisión de un abogado**: para la demo, usar solo correos
del equipo o inventados, nunca datos de pymes reales.
