# Prompt: perfil territorial de la empresa en la web

> Para pegar en una sesión nueva de Claude Code abierta en la carpeta
> `hack-infrafuturo`. Preparado el 2026-12-06 al cerrar la iteración de todos
> los rubros (PR #17).

---

Vas a trabajar en `apps/web` (la web "Guía de Ruta"), que es de Martin. Antes
de tocar nada, lee en este orden: `CLAUDE.md`, `docs/ESTADO.md`,
`apps/web/README.md` y `docs/CONTRATO-J1-PARA-MARTIN.md`.

## Rama

La iteración anterior está en el PR #17 (rama `feat/8-web-demo`).
- Si el PR #17 ya está mergeado: crea `feat/8-perfil-territorial` desde `main`.
- Si no: créala desde `feat/8-web-demo` y abre el PR contra esa rama.

En esta máquina git no tiene identidad configurada. Usa la misma de los commits
anteriores de Martin (`git log -1 --format='%an <%ae>'` sobre un commit suyo),
pasándola con `git -c user.name=... -c user.email=...`. No cambies la
configuración global.

## El problema

Hoy la web pregunta **una sola región** ("Región donde operas") y con ella
decide todo: la cercanía del corredor, las licitaciones que muestra y el mapa.
Eso no describe bien a una empresa real. Una empresa tiene varios lugares, y
cada uno pesa en cosas distintas:

- **Dónde está registrada**: su domicilio o casa matriz.
- **Dónde tiene locales**: sucursales, oficinas, bodegas, plantas.
- **Dónde opera**: rutas, faenas, zonas de pesca, zonas de vuelo.
- **Dónde vende o factura**: dónde están sus clientes.

Una empresa de transporte puede estar registrada en Victoria, tener bodega en
Temuco y repartir en La Araucanía, Biobío y Ñuble. Una de pesca artesanal puede
hacer todo en la misma región de Los Lagos. La web tiene que poder describir
los dos casos sin que el segundo se vuelva engorroso.

## Lo que hay que construir

### 1. Un perfil territorial en vez del selector de región

- Reemplaza el `<select id="region">` por un bloque "¿Dónde está tu empresa?":
  - **Por defecto, una sola pregunta y la opción "Todo en la misma región".**
    Así el caso de pesca sigue siendo de un paso.
  - Si la persona dice que no, se despliega el detalle (divulgación
    progresiva):
    - región de registro;
    - regiones con locales;
    - regiones donde opera (varias);
    - regiones donde vende.
  - Para varias regiones usa chips seleccionables o la tabla del mapa
    territorial (`#mapa`), que hoy ya permite elegir una región con un toque.
    Extiéndela a selección múltiple, con el rol de cada región visible (por
    ejemplo, un marcador distinto para el registro y para la operación).
- **La comuna es opcional.** Solo úsala si hay una lista oficial de comunas
  con fuente, cacheada en `data/curated/` con su `fuente_url` y `as_of`.
  Las comunas del CSV de la CMF vienen sucias ("ANGO" por Angol) y no sirven
  como lista. Si no consigues una lista con fuente, deja la comuna como texto
  libre y no la uses para decidir nada.

### 2. Que la web aprenda de lo que cuenta la empresa

- Extiende `interpretar()` en `app.js` para que lea **lugares con su rol**, no
  solo "la primera ciudad que aparece":
  - "oficina en Santiago", "registrada en", "casa matriz en" → registro.
  - "local en", "bodega en", "planta en" → local.
  - "de Victoria a Temuco", "reparto en", "opero en", "faena en", "pesco en",
    "vuelo en" → operación. Ambas puntas de una ruta cuentan.
  - "vendo en", "mis clientes están en" → venta.
  - Sin una pista de rol, el lugar se toma como operación.
- **"Lo que entendimos"** muestra cada región con su rol y deja corregir ambos
  con un toque.
- **Recuerda el perfil** en `localStorage` (rubro, actividades y perfil
  territorial), con un botón visible para "Empezar de nuevo". No hay backend:
  todo queda en el navegador y se dice así en la interfaz.
- Actualiza el caso de demo (`N.caso`): un fletero registrado en Victoria que
  hace Victoria–Temuco y reparte también en Biobío. Agrega un segundo ejemplo
  de pesca con todo en Los Lagos, para mostrar el caso de una sola región.

### 3. Que cada parte de la ruta use el lugar que le corresponde

- **Papeles:** agrupa por dónde aplican. Agrega a cada papel de
  `data/normativa.js` un campo `aplica` con uno de estos valores:
  `nacional`, `domicilio`, `cada_local`, `operacion` o `vehiculo`. Solo con
  respaldo en la investigación:
  - Patente municipal → `cada_local`. DL 3.063, arts. 23-24: se paga donde
    está el "local, oficina, establecimiento… o lugar determinado"
    (`inv-4`, texto leído). La web debe decir "una patente por cada comuna con
    local" y listar esas comunas o regiones.
  - Inicio de actividades → `nacional` (SII, uno por RUT).
  - Autorización sanitaria del vehículo que transporta alimentos → la da la
    SEREMI de Salud del **domicilio del propietario** (`inv-6`, confirmado;
    `pyme.py` lo cita).
  - Autorización en SIGO para drones → por zona de vuelo, es decir,
    `operacion` (`inv-7`).
  - Lo que no tenga respaldo queda sin `aplica` y se muestra como hoy. **No
    inventes reglas territoriales.** Si una regla te parece obvia pero no está
    en `docs/investigacion-pivote/`, márcala `no_confirmado` o déjala fuera.
- **Corredores:** hoy la cercanía compara con una sola región (15 puntos si es
  la misma, 7 si es vecina). Pasa a compararla con el conjunto de regiones de
  registro y de operación, tomando la mejor. La frase "por qué" tiene que decir
  contra qué lugar se ganó la cercanía, por ejemplo "tiene casa matriz en
  Biobío, donde repartes". Esto toca el diseño de J3: deja la función aislada y
  anota en el PR que `puntaje_para(...)` en `core` debería recibir un conjunto
  de regiones.
- **Licitaciones:** muestra las de todas las regiones de operación y venta,
  agrupadas por región. Hoy solo se muestra una región.
- **Mapa territorial:** resalta todas las regiones del perfil con su rol.

## Restricciones que no se negocian

- Las tres reglas de `docs/ESTADO.md`:
  1. Todo dato lleva fuente, fecha y nivel de verificación.
  2. El pago del corredor no altera su puntaje.
  3. La demo no depende de APIs en vivo.
- El nivel de verificación se sigue viendo como hoy ("Norma leída", "Fuente
  secundaria", "No confirmado").
- **No toques `packages/core`.** Si el perfil territorial merece entrar al
  contrato (por ejemplo, un campo `aplica` en `Permiso`, que hoy solo tiene
  `varia_por_comuna`), escríbelo como propuesta para JP en el PR. Él es el
  dueño.
- **Diseño:** respeta los tokens de `styles.css`. Verde = marca y acción;
  amarillo = solo lo que pide atención; rojo = solo sanciones. Usa la skill
  `frontend-design:frontend-design`. Motion se reserva para un solo momento
  orquestado (la ruta que se dibuja) y para respuestas a acciones del usuario.
  Nada de animaciones decorativas nuevas. Accesible con teclado y respetando
  `prefers-reduced-motion`.
- **Copy** en español de Chile, en segunda persona, en voz activa y sin
  jerga: "¿Dónde está registrada tu empresa?", no "Domicilio tributario".

## Cómo saber que está listo

- El caso del fletero muestra:
  - la patente en su comuna de registro y en la de su bodega;
  - corredores cuya cercanía se explica contra Biobío o La Araucanía;
  - licitaciones de las tres regiones, agrupadas.
- El caso de pesca se completa con "Todo en la misma región" en un solo paso.
- Al recargar la página, el perfil sigue ahí, y "Empezar de nuevo" lo borra.
- Probado en el navegador (`.claude/launch.json` tiene el servidor `web` en el
  puerto 5173), en escritorio y en móvil, sin desbordes horizontales.
- `uv run ruff check . && uv run ruff format --check . && uv run pytest` en
  verde.
- Una línea en `docs/STATUS.md`, `apps/web/README.md` actualizado y commits
  chicos. Si el PR pasa de ~300 líneas escritas a mano, divídelo.
- En el PR, para JP:
  - qué cambió;
  - la propuesta de `aplica` para el contrato;
  - la nota para J3 sobre la cercanía con varias regiones;
  - la lista de reglas territoriales que quedaron `no_confirmado` y piden
    investigación.
