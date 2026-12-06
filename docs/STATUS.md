# Estado

## Hecho
- [sáb --:--] JP setup inicial del repo, contrato y comandos compartidos
- [#11] JP contrato del pivote: Permiso, Seguro, Corredor y PuntajeRamo en `packages/core/src/core/schemas/pyme.py`, con fuente_url/as_of/verificacion obligatorios. `uv run contrato` ahora exporta todo en un bundle con `$defs`: **cambia la forma de docs/contrato.json**, avisar a Martin
- [#12] JP base curada de logística: `data/curated/permisos.yaml` (29 filas) y `seguros.yaml` (16 filas) con los 4 arquetipos de inv-4 más los trámites transversales, leídos y validados por `core.curado`. `Rubro` ahora usa **los mismos ids que la grilla de la web** y suma `Sancion`, `codigo`, `ramos_son_proxy` y `extra="forbid"`: **toca el contrato, avisado a Martin**. 287 tests
- [sáb 05-dic] Martin primera versión de apps/web (Guía de Ruta): asistente, ruta de papeles/seguros/corredores, semáforo de drones y mapa territorial
- [dom 06-dic] Martin apps/web abierta a 10 rubros con grilla de áreas; transporte sigue con guía completa; verificación y componentes del puntaje visibles
- [dom 06-dic] Martin apps/web con perfil territorial: lugares con rol (registrada, local, opera, vende), lista oficial de 346 comunas (CUT) en `data/curated/comunas_cut.json`, papeles agrupados por dónde aplican (`aplica`), cercanía contra varias regiones y licitaciones por región; el perfil queda en localStorage
- [dom 06-dic] JP apps/web con los arreglos de la revisión del PR #17 (autorizado por Martin): el puntaje del corredor deja de reescalarse a 100 y se muestra **sobre 80** con el umbral en 40, y sus componentes suman exactamente el titular; cada papel muestra la fecha en que se revisó el dato; los papeles sin enlace a la norma dejan de decir `texto_leido`; `garantia()` ya no afirma que no se exige garantía cuando no reconoce el tramo; las tres luces del semáforo de drones citan su fuente

- [dom 06-dic] JP apps/web deja de inferir actividades que nadie dijo: los permisos que dependen de la carga llevan `si` y se preguntan con un toque en vez de mostrarse como exigencia; "camiones 3/4" ya no activa carga mayor y el tonelaje se pregunta; el dictado por voz explica por qué falla (sin API, `file://`, permiso o red) en vez de quedarse callado

- [dom 06-dic] JP apps/web explica en la tarjeta por qué gana una corredora de otra región (contra la mejor cercana, nombrando el componente donde se abrió la diferencia, más la advertencia de que la CMF solo registra la casa matriz) y el empate de puntaje lo decide la cercanía en vez de la prima: en RC para Chillán y Concepción eso cambia la recomendada de Massi (Iquique) a María Carmen Cordero (Concepción), las dos con 60 de 80

- [dom 06-dic] JP apps/web muestra licitaciones **abiertas** en vez de cerradas: `fetch_abiertas.py` las baja de la API OCDS a `cache/` (556 vigentes, con reintentos porque la API tira 429) y la lista va ordenada por la que cierra antes, con el plazo en días; las del seed quedan plegadas como contexto, con su riesgo de LicitaCheck, que no se le inventa a las abiertas. El rubro de cada abierta lo asigna **Inkling 2 Mini (Velum Labs)** offline con `clasificar_rubros.py` (556 de 556, 7 sin rubro, contra 15 sin rubro de 44 con palabras clave) y la tarjeta dice que lo puso un modelo, con fecha

- [dom 06-dic] JP apps/web se divide en dos lados: la página arranca con "¿Eres una pyme o un corredor de seguros?" y el corredor tiene vista propia — busca su corredora por nombre y ve su puntaje por ramo (sobre 65, porque la cercanía depende de dónde esté la pyme) con el componente que más le movería, las regiones de sus ramos sin ningún especialista, la demanda por territorio con las 549 licitaciones abiertas y qué cuesta aparecer (3 UF/mes por región y ramo). El mapa y "Cómo elegimos" quedan en las dos vistas, así que la regla de que pagar no cambia el puntaje se ve de los dos lados; el lado se guarda en localStorage aparte del perfil

- [dom 06-dic] JP datos de licitaciones refrescados: 587 abiertas vigentes (de 4.948 candidatas revisadas, 20 que la API no dejó leer), clasificadas 587 de 587 por Inkling 2 Mini. La primera cierra el 7 de diciembre, así que hay que volver a correr los tres scripts antes de la demo. `fetch_abiertas.py` ahora avisa cómo va cada 100 candidatas, con flush: antes la salida redirigida se quedaba en memoria y la corrida parecía colgada por 20 minutos

- [dom 06-dic] JP **cambio de foco: el producto son los seguros, no las licitaciones.** Documentado en `docs/DECISION-FOCO-SEGUROS.md`, con el flujo de los dos lados (la pyme cuenta qué hace y recibe permisos, seguros y corredoras especialistas cerca; la corredora recibe las pymes que buscan lo que ella coloca) y las tres cosas que hay que decidir antes de construir. `CLAUDE.md` y `docs/ESTADO.md` actualizados al rumbo nuevo

- [dom 06-dic] JP `docs/ARRANQUE-SESION.md`: el protocolo para abrir una sesión nueva — los comandos de `git` y `gh` para ver el estado real antes de opinar, cómo va el trabajo de Martin (últimos PRs #17 y #19, nada empujado desde el 5-dic 23:36) y los cinco puntos que están esperando su respuesta, el foco vigente con sus tres decisiones pendientes, y las trampas conocidas. Enlazado desde `docs/ESTADO.md`

- [dom 06-dic] Martin apps/web con acabado profesional (Newsreader + Instrument Sans, textos revisados) y el flujo de la pyme a la corredora: "Ya lo tengo" en cada seguro, "Buscar corredor para lo que me falta" con el contacto público de la CMF (`fetch_contactos_cmf.py` → `data/contactos.js`), solicitud con consentimiento explícito y bandeja de solicitudes en la vista del corredor (correo simulado en la demo); sale el mapa "Dónde faltan especialistas" y "Cómo elegimos" se explica en cuatro criterios con un ejemplo. Borrador legal en `docs/TERMINOS-BORRADOR.md`

- [dom 06-dic] JP **la web tiene servidor: las solicitudes salen del navegador.** `api/index.py` (FastAPI) guarda solicitudes, perfil de pyme y correo de corredora; Postgres en produccion porque **SQLite no persiste en Vercel** (disco efimero), SQLite en el escritorio. Sin contrasenas: cada lado recibe un **codigo**. La bandeja de una corredora solo se lee con su codigo, y sin consentimiento explicito no se guarda nada. `apps/web/data/almacen.js` decide servidor o `localStorage` y **la pantalla dice en cual quedo**: si la API no responde la demo sigue viva. Probado de punta a punta en dos navegadores: la pyme envia en uno, la corredora la ve en el otro. 16 tests nuevos (303). Falta subirlo: `docs/DEPLOY.md`
- [dom 06-dic] Martin apps/web con identidad nueva (tipografía Source Serif 4 y Source Sans 3; paleta azul noche, rojo sello y crema; tabla de cobertura con terracota en "sin especialista"), el logo vuelve a la puerta pyme/corredor, "Lo que entendimos" parte vacío y se llena desde el relato (tipos de transporte y 55 señales descriptivas), y las licitaciones pasan a ser **opcionales**: se pregunta qué vehículos tiene y se descarta con motivo lo que no puede cumplir (aljibe, recolector, escolar, compras de vehículos, aeronaves, desarrollo de software de vuelo); los drones solo se ofrecen si pide servicios con drones. Se agregan `PRODUCT.md` y `.impeccable/config.json` (Impeccable); la skill y sus agentes quedan fuera del repo a propósito

- [dom 06-dic] JP sitio **desplegado** en https://hack-infrafuturo-zeta.vercel.app (cuenta de Vercel de Martin, por GitHub Actions con los secretos del repo: los dos podemos pushear y despliega solo). Falta **una variable**, `DATABASE_URL`, para que persista: `/api/salud` lo avisa. Instrucciones paso a paso en `docs/DEPLOY.md`, enviadas a Martin por correo. `docs/ARRANQUE-IA-RUBROS.md` deja el estado y el plan para la sesion siguiente: la IA que encasilla en los 10 rubros, con la regla de que **el modelo clasifica y nunca redacta normativa** (la base curada solo cubre 4 arquetipos con fuente)

## En curso
- **La persistencia:** falta que Martin cree el Postgres en Neon y pegue
  `DATABASE_URL`. Todo lo demas del deploy ya funciona (`docs/DEPLOY.md`)
- **La IA que encasilla en los 10 rubros** (`docs/ARRANQUE-IA-RUBROS.md`).
  Esperando de Martin que preguntas hace despues del dictado
- Separar los seguros vitales de los convenientes
- Sacar la lista de licitaciones para postular y dejarla como contexto

## Bloqueado
-
