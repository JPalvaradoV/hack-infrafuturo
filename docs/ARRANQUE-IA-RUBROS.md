# Arranque de la sesión siguiente: la IA para todos los rubros

> Escrito el **2026-12-06 a las 05:30**, con la demo a las **13:00**.
> Lo que manda es lo que digan `git` y `gh`, no este archivo. Si algo no calza,
> créele al repo.

Este documento reemplaza a `docs/ARRANQUE-SESION.md` para la sesión que viene:
aquel describe el estado de antes del backend y del deploy.

---

## 1. Dónde quedó todo

### El sitio está desplegado y funciona

**https://hack-infrafuturo-zeta.vercel.app**

Comprobado: `/`, `/app.js`, `/data/almacen.js` y `/api/entorno` responden 200.

El deploy vive en **la cuenta de Vercel de Martin** (la anterior se echó a
perder) y sale por **GitHub Actions**, no por la integración de Git de Vercel.
El workflow es `.github/workflows/deploy.yml` y usa tres secretos del repo
(`VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`).

`push` a `main` → producción; `pull_request` → preview.

> **Corregido el 6-dic a las 08:45.** Acá decía que los dos podemos pushear y
> se despliega solo, porque un deploy por CLI con token se salta el bloqueo de
> Vercel Hobby. **Es falso.** El CLI manda la metadata de git igual, y Vercel
> bloquea según el **autor del commit**: `TEAM_ACCESS_REQUIRED`. Todos los
> deploys de commits de JP estuvieron bloqueados desde las 07:59, y el
> workflow los reportaba verdes (ver abajo). Lo vivo era el build de Martin.
>
> El arreglo es que Martin invite a JP al equipo de Vercel (Settings >
> Members). Un deploy bloqueado **no se redespliega**: hay que volver a lanzar
> el workflow después de la invitación.

> Si un deploy falla, el error está en la pestaña **Actions** de GitHub, no en
> el panel de Vercel. Y hasta el arreglo del 6-dic, un deploy podía fallar
> **sin** que Actions se pusiera en rojo: el paso hacía
> `vercel deploy | tail`, y en un pipeline manda el código de salida del
> último comando. Si alguna vez el sitio no refleja lo que mergeaste, mira el
> log del paso, no solo el check.

> **Deuda de seguridad:** el `VERCEL_TOKEN` viajó como asunto de un correo, en
> texto plano. Hay que revocarlo y generar otro cuando termine la hackathon.

### Falta la persistencia, y es una sola variable

```bash
curl -s https://hack-infrafuturo-zeta.vercel.app/api/salud
```

Hoy responde `"motor":"sqlite"`, `"persiste":false` y el aviso de que falta
`DATABASE_URL`. **No es un error: es el aviso funcionando.** En Vercel el disco
de las funciones es de solo lectura salvo `/tmp`, que es efímero, así que cada
solicitud se guarda y se pierde.

Los pasos exactos (crear Neon, revisar la variable, redesplegar, comprobar)
están en **`docs/DEPLOY.md`** y se los mandé a Martin por correo el 6-dic a las
05:30, en el hilo **"pasos"**. Lo tiene que hacer él: el proyecto es de su
cuenta.

**Cuando conteste, lo primero es verificar que diga `"motor":"postgres"`.** Y la
prueba de verdad son **dos navegadores distintos**: mandar una solicitud en uno
y verla en el otro con el código de la corredora. En el mismo navegador no
prueba nada, porque el fallback local la muestra igual.

### Lo que se construyó en esta sesión

- **`api/`** — FastAPI: solicitudes, perfil de pyme y correo de corredora.
  Postgres en producción, SQLite en el escritorio. `/api/salud` dice cuál motor
  usa y avisa si no va a persistir.
- **Sin contraseñas:** cada lado recibe un **código** tipo `7K2M-BQXT`.
- **`apps/web/data/almacen.js`** — decide servidor o `localStorage`, y la
  pantalla **dice en cuál quedó**. Si la API no responde, el sitio funciona
  igual: la demo no se puede caer.
- **El mapa territorial volvió**, solo del lado de la pyme.
- Se corrigió la frase *"No tenemos servidor y nadie más puede verlo"*, que
  quedó falsa con el backend.
- PRs mergeadas: **#26, #27, #28** (nuestras) y **#29 a #32** (de Martin:
  `.vercelignore`, rediseño, "especialista" → "corredora", el workflow).

`main` pasa ruff, formato y **305 tests**.

---

## 2. Lo primero que hay que hacer

```bash
cd ~/Desktop/hack-infrafuturo && export PATH=/opt/homebrew/bin:$PATH
git fetch --all --prune && git log --oneline -10 main && gh pr list --state open
gh run list --limit 5          # el deploy
curl -s https://hack-infrafuturo-zeta.vercel.app/api/salud
uv sync && uv run ruff check . && uv run pytest
```

`gh` **no está en el PATH**: va como `/opt/homebrew/bin/gh`.

---

## 3. El trabajo: la IA para todos los rubros

**Lo que se quiere:** que el sitio deje de ser una demo de transporte y
encasille bien a cualquier pyme, de los 10 rubros de la grilla, para afinar la
recomendación de seguros y permisos.

**Martin ya está haciendo** las preguntas extra que se le hacen al usuario
después de que dicta su descripción. **Nosotros hacemos que funcione para todos
los rubros.**

### El límite que manda sobre el diseño

La base curada cubre **solo 4 arquetipos**:

| | permisos.yaml | seguros.yaml |
|---|---|---|
| transversal | 4 | 2 |
| gastronomía (food truck + domicilio) | 13 | 7 |
| logística (terrestre + drones) | 12 | 7 |
| **construcción, comercio, agro, pesca, manufactura, turismo, servicios, salud** | **0** | **0** |

**No hay normativa verificada para 6 de los 10 rubros.** La regla número uno del
proyecto es que el dato lleva fuente o se dice que no está, y *nunca se completa
con plausibilidad*. Un jurado que pregunte de dónde sale un requisito y reciba
una norma inventada por un modelo nos hunde el 35% de Impacto entero.

> **La regla de diseño, en una línea: el modelo CLASIFICA, nunca redacta
> normativa.** Encasillar es un juicio sobre las palabras del usuario; decir qué
> exige la ley no lo es.

### Qué mejora de verdad en los 10 rubros

1. **El encasillamiento.** Hoy el rubro sale de regex sobre palabras clave
   (`claves` en `normativa.js`). "Hago empanadas para eventos" no pega con
   ninguna clave de gastronomía. Un modelo lo clasifica bien, y de paso responde
   las `condiciones` y los rasgos transversales que ya existen (`IDEAS`:
   trabajadores, vende online, importa, temporada…).
2. **Los seguros.** Cada rubro ya tiene su lista en `normativa.js`, marcada como
   criterio del equipo. El modelo puede **ordenarlos y separar vitales de
   convenientes**, que es además la decisión 2 pendiente del foco.
3. **Los permisos.** Solo mejoran donde hay fuente. En los otros 6 rubros la
   salida honesta sigue siendo: los comunes (SII y patente, que sí son
   universales y verificados) más "guía detallada en preparación".

### Los pasos

1. **`/api/clasificar` en el backend.** Recibe el relato, devuelve
   `{rubro, arquetipo, condiciones, rasgos, confianza, razon}`. Va en el
   servidor porque **la llave de Anthropic no puede ir al navegador**, y ahora
   hay dónde ponerla. La regla "la demo no depende de APIs en vivo" permite
   Claude en vivo de forma explícita.
2. **Lista cerrada.** El prompt recibe los ids que existen en `normativa.js` y
   el modelo **solo elige entre esos**, más `ninguno`. No puede inventar un
   rubro ni un permiso. Mismo criterio que ya se usa con Inkling para los rubros
   de las licitaciones.
3. **Fallback a las palabras clave.** Si la API no contesta, queda la detección
   de hoy, que funciona. Igual que con las solicitudes.
4. **Que se note que lo puso un modelo**, con fecha y con la razón que dio, como
   ya hace la tarjeta de licitaciones.
5. **Vitales vs convenientes**, apoyado en el mismo endpoint.
6. **Ampliar la base curada** a 1 o 2 rubros más, con fuente real. Es lo único
   que sube la cobertura de permisos de verdad, es investigación y es lo más
   caro: solo si sobra tiempo.

### La costura con Martin, que hay que cerrar antes de construir

Él hace las preguntas (interfaz); nosotros el endpoint, el prompt, la lista
cerrada y el fallback, y que sus respuestas entren al mismo `estado` que ya usa
`app.js` (`modos`, `condiciones`, `ideas`).

**Le pedí por correo qué preguntas está haciendo y en qué formato guarda las
respuestas.** Hay que esperar eso o acordarlo, o terminamos con dos listas de
preguntas distintas.

---

## 4. Mapa del código que vas a tocar

| Archivo | Qué es |
|---|---|
| `api/index.py` | La API. Acá va `/api/clasificar` |
| `api/_db.py` | Postgres o SQLite detrás de la misma interfaz |
| `api/tests/test_api.py` | 18 tests de la API |
| `apps/web/data/normativa.js` | `rubros`, `modos`, `condiciones`, `permisos`, `seguros`, `extras`. **La lista cerrada sale de acá** |
| `apps/web/app.js` | `coincide()` (línea ~338) es la detección por palabras clave de hoy |
| `apps/web/data/almacen.js` | El patrón a copiar: servidor con fallback local |
| `data/curated/*.yaml` | La base con fuente verificada. 29 permisos, 16 seguros |

---

## 5. Lo que sigue pendiente, aparte de esto

- **Refrescar las licitaciones antes de la demo.** Se vencen. Son tres scripts
  y ~20 min:
  `fetch_abiertas.py`, `clasificar_rubros.py`, `build_data.py`.
- **Sacar la lista de licitaciones para postular**, dejando el dato como
  contexto (decisión 3 del foco).
- **El agente de voz de ElevenLabs.** La llave tiene 131.000 caracteres sin
  usar y `packages/agents` sigue vacío. Hoy el dictado usa la Web Speech API.
- **Revocar el `VERCEL_TOKEN`** cuando termine la hackathon.

## 6. Las reglas que no se rompen

1. Todo dato lleva `fuente_url`, `as_of` y `verificacion`. Si no está en la base
   curada, se dice que no está. **Nunca se completa con plausibilidad.**
2. El pago del corredor no altera su puntaje.
3. La demo no depende de APIs en vivo. En vivo solo van Claude y ElevenLabs.
4. Nunca trabajar en `main`. Rama `feat/<n-issue>-<tema>`.
5. **No mergear ninguna PR sin preguntarle a JP.**
6. Antes de commitear: `uv run ruff check . && uv run ruff format --check . && uv run pytest`.
7. Una línea en `docs/STATUS.md` por tarea terminada.
8. Garantías: **DS 661/2024**, nunca DS 250 (derogado).
9. `~/Desktop/hackkk` (LicitaCheck) es **solo lectura**.
