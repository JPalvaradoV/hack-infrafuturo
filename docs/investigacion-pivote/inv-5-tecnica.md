# Investigación 5: viabilidad técnica de cada pieza

**Fecha:** 2026-12-05 · **Método:** documentación oficial leída con WebSearch y WebFetch, y pruebas HTTP de solo lectura con `curl` sobre endpoints públicos. No se usó Firecrawl ni se gastaron sus créditos.
**Convención:** **[DOC]** está documentado en la fuente oficial citada. **[PROBADO]** lo verifiqué hoy con una petición real. **[SUPUESTO]** es una inferencia mía y hay que confirmarlo.

---

## Veredicto rápido

| Pieza | Veredicto | Por qué |
|---|---|---|
| Croma (usecroma.com) | ⚠️ sirve con límites | **Sí tiene legislación chilena** (Ley Chile, Contraloría, SII, DT, CMF), además de fallos del PJUD y sanciones CMF. No acepta RUT y no cubre ordenanzas municipales ni compras públicas. |
| Ley Chile (BCN) XML | ✅ sirve | El endpoint XML público responde sin llave. Sirve para cachear leyes y decretos clave. |
| ChileAtiende API | ❌ API / ✅ páginas | La API exige `access_token`; el formulario para pedirlo está comentado en el HTML y tarda hasta 5 días hábiles. Las fichas HTML son públicas y se bajan con HTTP simple. |
| datos.gob.cl (CKAN) | ⚠️ | La API funciona; hay 52 datasets de patentes comerciales municipales, pero son heterogéneos y en muchos casos desactualizados. |
| CMF, registro de corredores | ✅ | El listado público trae unos 3.124 corredores de seguros, y la ficha de cada uno incluye comuna y región. |
| SII nóminas | ⚠️ | Hay descarga en TXT de personas jurídicas con actividad y región. Es útil para el mapeo rubro→giro; no da permisos. |
| ElevenLabs Agents | ✅ | Ofrece base de conocimiento, tools (webhook, client y MCP), widget, SDK de JS, React y Python, y Claude como LLM nativo. |
| Wispr Flow | ❌ para el sitio | Es una app de dictado para quien la instala. La API existe, pero exige aprobación de la organización y se cobra aparte; los 3 meses Pro no la incluyen. |
| Firecrawl | ⚠️ | Cuesta 1 crédito por página, así que 5.000 créditos son unos 4.000 a 5.000 HTML. Hay que reservarlo para sitios municipales y SEREMI, no para ChileAtiende. |

---

## 1. Croma

### 1.1 Qué es exactamente
- El sitio oficial es **usecroma.com**, con documentación en **docs.usecroma.com**. No es `croma.ai` ni `getcroma`, y tampoco es Chroma, la base vectorial, que aparece en las búsquedas de "Croma MCP". **[DOC]** https://docs.usecroma.com/es/introduction
- Se describe como *"la API y el servidor MCP de datos oficiales de gobierno"*. Cubre 11 países y 145 fuentes; Chile tiene 10 u 11 guías. **[DOC]** misma URL.
- API REST: `POST https://api.croma.run/cl/<fuente>/<endpoint>/v1` con `Authorization: Bearer $CROMA_API_KEY`. **[DOC]**
- MCP: la URL es `https://api.croma.run/mcp`, con OAuth en clientes interactivos o con un Bearer igual a la llave REST. **[DOC]** https://docs.usecroma.com/es/mcp-server.md
  - La documentación **no trae** un comando `claude mcp add`. Con la sintaxis estándar de Claude Code sería **[SUPUESTO]** `claude mcp add --transport http croma https://api.croma.run/mcp --header "Authorization: Bearer <LLAVE>"`.
  - Ojo: `https://api.legal.usecroma.com/mcp` es **otro producto**, "Croma Legal", un gestor de procesos con 13 tools genéricas. No es el que necesitan. **[DOC]** https://docs.usecroma.com/es/legal/mcp-server
- **Créditos:** un *dataset* cuesta **1 crédito** y un *live lookup* **10 créditos**; los lotes se cobran por ítem. No se cobran los cache hits, los errores ni las consultas de estado. **[DOC]** https://docs.usecroma.com/es/credits.md
  - Con 20.000 créditos alcanzan unas **20.000 consultas** a fuentes chilenas, porque todas las que revisé son "Dataset 1 credit".

### 1.2 Fuentes chilenas
Índice: https://docs.usecroma.com/llms.txt **[DOC]**

| Fuente Croma | Qué trae | Endpoints | Busca por RUT |
|---|---|---|---|
| **Ley Chile (BCN)** | Leyes, códigos, DFL, DL, autos acordados, tratados y **decretos supremos**, con versiones, texto vigente por artículo, PDF y XML. Se actualiza a diario. | `/cl/leychile/norms-search/v1`, `/cl/leychile/norm/v1`, `/cl/leychile/articles-search/v1` | No aplica |
| **Poder Judicial** | Unos 4,65 millones de fallos en 7 colecciones: Suprema, Apelaciones, civil, penal, familia, laboral (unos 236 mil) y **cobranza laboral (unos 26 mil)**. | `/cl/pjud/<colección>-rulings-search/v1` y `-ruling/v1` | **No.** Solo `query` sobre rol, carátula y texto. |
| **CMF** | Normativa, oficios y **sanciones** (resolución, materia, `party` y PDF). | `/cl/cmf/sanctions-search/v1` y otros | **No.** `query` sobre la materia y la parte. |
| **Dirección del Trabajo** | **Doctrina**: dictámenes, ordinarios y circulares. **No trae multas.** | `/cl/dt-cl/pronouncements-search/v1` | No |
| **SII** | Oficios, circulares, resoluciones y fallos tributarios. **No trae datos de contribuyentes.** | `/cl/sii/*-search/v1` | No |
| **SII Mapas** | Avalúo y destino de un predio por comuna, manzana y predio. Es live y cuesta 10 créditos. | `/cl/sii-mapas/property/v1` | No |
| **Contraloría** | Unos 158 mil dictámenes desde 1949 (las facultades municipales son una materia). | `/cl/contraloria-cl/dictamenes-search/v1` | No |
| Otras | Tribunal Constitucional, TTA, SUSESO, Red Movilidad | — | — |

Fuentes: https://docs.usecroma.com/guides/chile/leychile.md · https://docs.usecroma.com/guides/chile/pjud.md · https://docs.usecroma.com/guides/chile/cmf.md · https://docs.usecroma.com/guides/chile/direccion-del-trabajo.md · https://docs.usecroma.com/guides/chile/sii.md · https://docs.usecroma.com/guides/chile/sii-mapas.md · https://docs.usecroma.com/guides/chile/contraloria.md

### 1.3 ¿Tiene legislación?
- **Sí. Hay que corregir la creencia del equipo.** Croma tiene Ley Chile completa: leyes, decretos supremos, DFL y códigos, con búsqueda dentro de los artículos. También tiene doctrina administrativa (Contraloría y DT), normativa CMF (que incluye la de seguros) y circulares del SII. **[DOC]**
- **No tiene ordenanzas municipales.** La guía de Ley Chile no las menciona, y ninguna fuente municipal aparece en el índice de Chile. **[DOC]**, por ausencia. Las ordenanzas de derechos y patentes viven en los sitios de cada municipalidad, y ahí es donde entra Firecrawl.
- **Normativa sanitaria:** el Reglamento Sanitario de los Alimentos es un decreto supremo (DS 977/96), así que *debería* estar en Ley Chile, que tiene el tipo `decreto`. **[SUPUESTO]** Hay que confirmarlo con una consulta.
- Datos ya confirmados por el equipo: Croma no tiene compras públicas de Chile, no acepta RUT y trae unos 26 mil fallos de cobranza laboral.

### 1.4 ¿Sirve para chequear la credibilidad de una pyme?
- **Con límites.** El único cruce posible es por **razón social como texto libre** (`query`) contra carátulas y texto completo de fallos laborales y de cobranza laboral, y contra la `party` de las sanciones CMF. **[DOC]**
- Hay tres riesgos:
  1. **Falsos positivos:** con nombres genéricos como "Comercial Los Andes" la coincidencia por nombre es débil.
  2. **Anonimización:** `case_title` es null en los fallos anonimizados. **[DOC]**
  3. **Desfase:** la primera instancia se publica *"months or years after ruling, in batches"*. **[DOC]**
- **El mejor uso (recomendado):** verificar a los **corredores de seguros** que recomienda la plataforma. Son entidades fiscalizadas por la CMF, así que `cmf/sanctions-search` con su razón social es un chequeo pertinente. El RUT sale del registro CMF (sección 2.5), pero el cruce con Croma es por nombre.
- **Para mostrarle a la pyme su propio perfil:** sirve como "lo que dicen los registros públicos sobre tu razón social", con fuente y `as_of`. Siempre con un aviso de que la coincidencia es por nombre. No se debe mostrar como veredicto sobre una pyme de terceros, por el riesgo reputacional.

---

## 2. Fuentes abiertas de leyes y trámites

### 2.1 Ley Chile (BCN)
- **XML por norma:** `https://www.leychile.cl/Consulta/obtxml?opt=7&idNorma=<id>`
  - **[PROBADO]** devolvió HTTP 200 y `text/xml` para `idNorma=1174663` (594 KB), con el esquema `http://www.leychile.cl/esquemas/EsquemaIntercambioNorma-v1-0.xsd`, `fechaVersion` y `derogado`. No pide llave.
- **Documentación oficial:** la página https://www.bcn.cl/leychile/consulta/legislacion_abierta_web_service existe, pero es una SPA y no pude leer su contenido sin navegador.
  - Los parámetros `opt` distintos de 7 quedan **[SUPUESTO]**.
  - Croma también expone `xml_url` de BCN en cada norma.
- **Ley Fácil (BCN):** guías en lenguaje simple, como "¿Qué es una patente municipal?". Son ideales para la base de conocimiento del agente de voz. https://www.bcn.cl/portal/leyfacil/recurso/patentes-municipales
- **Cachear antes de la demo:** el XML de unas 10 a 20 normas clave. Por ejemplo: DL 3.063 de Rentas Municipales (patentes), DS 977 (Reglamento Sanitario de los Alimentos), Ley 20.494, Ley 21.450 si aplica y DAN 151 (drones). Los `idNorma` se obtienen con `norms-search` de Croma (1 crédito cada uno) o con el buscador de BCN.

### 2.2 ChileAtiende
- **La API existe, pero no es viable en 24 h.**
  - Endpoints: `GET https://www.chileatiende.gob.cl/api/fichas/{id}`, `/api/fichas?query=&maxResults=1..100&pageToken=`, `/api/servicios` y `/api/sucursales`. Responde en JSON o XML. **[DOC]** https://www.chileatiende.gob.cl/desarrolladores · https://www.chileatiende.gob.cl/desarrolladores/fichas/fichas_listar
  - Exige `access_token`. **[PROBADO]** sin token responde `403 "Usted no está autorizado"`.
  - El párrafo que explica cómo pedir el token (*"será atendida en un plazo no mayor a cinco días hábiles"*) está **comentado** en el HTML (`<!-- ... -->`).
- **Alternativa viable: las páginas públicas.**
  - `https://www.chileatiende.gob.cl/fichas/{id}` es HTML renderizado en el servidor. **[PROBADO]** 200 y 81 KB, con codificación latin-1.
  - `https://www.chileatiende.gob.cl/fichas/{id}/1/pdf` es un PDF. **[PROBADO]** 200, `application/pdf`.
  - `robots.txt` solo bloquea `/buscar`. **[PROBADO]**
  - **Se pueden bajar con `httpx` sin gastar Firecrawl.**
- **Fichas relevantes encontradas (ejemplos):**
  - Autorización sanitaria de alimentos: https://www.chileatiende.gob.cl/fichas/172
  - Vendedores ambulantes de alimentos: https://www.chileatiende.gob.cl/fichas/16578
  - Seguros de drones (RPAS) ante la JAC: https://www.chileatiende.gob.cl/fichas/64817
  - Inscripción en el registro de corredores de seguros: https://www.chileatiende.gob.cl/fichas/3991-inscripcion-en-el-registro-de-auxiliares-del-comercio-de-seguros
- **Términos de uso:** se puede reutilizar citando la fuente y enlazando a ChileAtiende. Lo dice el resumen de búsqueda de la página de política de uso; no lo leí completo, porque devolvió 403 a WebFetch. https://chileatiende.gob.cl/desarrolladores/politica-de-uso

### 2.3 datos.gob.cl
- Usa la API CKAN `https://datos.gob.cl/api/3/action/package_search?q=...`. **[PROBADO]**
  - `q=patentes comerciales`: 52 datasets de municipios (La Reina 2026, La Serena 2024, Puerto Octay 2026, PAC 2016…), en XLS, XLSX y CSV.
  - También aparece "Catastro de trámites del Estado 2017" (CSV).
- **Uso:** sirve para mostrar "qué rubros tienen patente en tu comuna" en unas pocas comunas. No sirve como fuente de requisitos.

### 2.4 SII
- **Nómina de personas jurídicas** en TXT, con actividad económica, región, tramo de ventas y trabajadores. https://www.sii.cl/sobre_el_sii/nominapersonasjuridicas.html **[DOC]**, por el resumen de búsqueda.
  - **[SUPUESTO]** No confirmé si trae comuna.
  - Sirve para mapear el negocio del usuario a un código de actividad o giro y para estadísticas por región.
- El SII no publica una API de "situación tributaria por RUT", y Croma tampoco la tiene.

### 2.5 CMF, registro de corredores de seguros (clave para `corredores_de_region`)
- Listado público: https://www.cmfchile.cl/institucional/mercados/consulta_busqueda.php?mercado=S **[PROBADO]**
  - Una sola página HTML de 1,5 MB con unas 3.748 filas.
  - Incluye **2.032 corredores persona natural** y **1.092 persona jurídica**, con RUT, nombre y estado "Vigente".
- Ficha por entidad: `entidad.php?...rut=...` **[PROBADO]** Trae RUT, razón social, teléfono, **domicilio, comuna, ciudad y región**.
- **Plan:** bajar con HTTP simple las unas 1.092 fichas de **personas jurídicas**, con 1 petición por segundo (unos 20 minutos), y guardarlas en `cache/cmf/`. Las personas naturales se dejan fuera para no exponer datos personales en la demo.

### 2.6 DGAC
- No encontré una API. Lo relevante para pymes que usan drones es la norma DAN 151 y el trámite de seguros RPAS ante la JAC (ficha ChileAtiende 64817). Basta con cachear esa ficha y la norma.

### 2.7 SEREMI de Salud
- Los trámites se hacen en "SEREMI en Línea", según la ficha 172. No hay API documentada. Las fichas de ChileAtiende ya resumen los requisitos.

---

## 3. ElevenLabs (Agents Platform, hoy "ElevenAgents")

| Capacidad | Estado | Fuente |
|---|---|---|
| Agente de voz (STT + LLM + TTS + turnos) | **[DOC]** | https://elevenlabs.io/docs/eleven-agents/overview.md |
| Base de conocimiento: PDF, DOCX, TXT, MD, HTML, EPUB y URLs; hasta 20 MB por archivo; RAG opcional; unos 300 mil caracteres en contexto completo | **[DOC]** | https://elevenlabs.io/docs/eleven-agents/customization/knowledge-base |
| Tools: **client** (corre en el navegador y devuelve valores al agente), **webhook** (ElevenLabs llama a tu servidor; GET o POST, path params, Bearer o headers), **code**, **MCP** y **system** | **[DOC]** | https://elevenlabs.io/docs/eleven-agents/customization/tools · https://elevenlabs.io/docs/eleven-agents/customization/tools/client-tools · https://elevenlabs.io/docs/eleven-agents/customization/tools/webhook-tools |
| Widget embebible: `<elevenlabs-convai agent-id="...">` más el script `@elevenlabs/convai-widget-embed`; modo voz, texto o ambos; allowlist de dominios. **Requiere agente público** (auth desactivada). | **[DOC]** | https://elevenlabs.io/docs/eleven-agents/customization/widget |
| SDK JS `@elevenlabs/client` (`Conversation.startSession`; agentes privados con URL firmada o token desde el backend), React, y Python `elevenlabs` (`elevenlabs.conversational_ai.conversation.Conversation`) | **[DOC]** | https://elevenlabs.io/docs/eleven-agents/libraries/java-script · https://elevenlabs.io/docs/eleven-agents/libraries/python.md |
| **Claude como LLM nativo**: Opus 5.5, Opus 5, Sonnet 5.5, Sonnet 5, Sonnet 4.6, Sonnet 4.5, Haiku 4.5, entre otros | **[DOC]** | https://elevenlabs.io/docs/eleven-agents/customization/llm |
| **Custom LLM**: un endpoint compatible con OpenAI (`/v1/chat/completions` o `/v1/responses`) con streaming SSE y function calling. Si el custom LLM es el primario, **no hay fallback**. | **[DOC]** | https://elevenlabs.io/docs/eleven-agents/customization/llm/custom-llm.md |
| Claude a través de la capa de compatibilidad OpenAI de Anthropic (`base_url=https://api.anthropic.com/v1/`). Anthropic la describe principalmente para pruebas y no soporta prompt caching. | **[DOC]** Anthropic | https://platform.claude.com/docs/en/api/openai-sdk |
| TTS en español: Multilingual v2 (*"Spanish (Spain, Mexico)"*) y **Flash v2.5** (unos 100 ms, recomendado para agentes) | **[DOC]** | https://elevenlabs.io/docs/overview/models |
| Voces chilenas: la página antigua de voces pre-hechas lista "Chilean Spanish"; en la Voice Library aparecen voces comunitarias chilenas | **[SUPUESTO]**, verificar en la Voice Library | https://docs.elevenlabs.io/voicelab/pre-made-voices |
| STT **Scribe v2 / v2 Realtime**: más de 90 idiomas, unos 150 ms en realtime. No da cifras de precisión para español ni para el acento chileno. | **[DOC]** | https://elevenlabs.io/docs/overview/models |

### Costo en créditos
- **Agentes:** *"$0.08 per minute"* en todos los planes. **[DOC]** https://elevenlabs.io/pricing/agents
  - El silencio de más de 10 s tiene un 95% de descuento.
  - Se cobra por la duración de la conexión.
  - **Los costos del LLM se cobran aparte, al precio del proveedor.** **[DOC]** https://elevenlabs.io/docs/help-center/product/eleven-agents/how-much-does-eleven-agents-cost.md · https://elevenlabs.io/docs/eleven-agents/customization/llm
- **Conversión a créditos.** No está documentada; la derivé cruzando dos tablas oficiales:
  - Creator: 121 mil créditos y 275 minutos de agente, o sea unos **440 créditos/min**.
  - Pro: 600 mil créditos y 1.238 minutos, o sea unos **485 créditos/min**.
  - Fuentes: https://elevenlabs.io/pricing y https://elevenlabs.io/pricing/agents. **[SUPUESTO, derivado]**
- **Con 131.000 créditos salen unos 270 a 300 minutos de conversación de voz**, antes de descontar el LLM. Si se usa Claude nativo dentro de ElevenLabs, el costo del LLM también sale de los créditos. **[SUPUESTO]** Haiku 4.5 es el más barato.
  - **Cálculo realista:** unos 200 minutos útiles, o sea 4 a 5 horas de prueba y demo en total.
- **STT suelto (Scribe):** *"uses 330 per minute"* de créditos. **TTS** API Flash: 0,5 créditos por carácter. **[DOC]** https://elevenlabs.io/pricing

---

## 4. Wispr Flow

- **Qué es:** una app de dictado con IA para **Mac, Windows, iPhone (como teclado) y Android 13 o superior** que escribe en "cualquier campo de texto" de cualquier app. **[DOC]** https://docs.wisprflow.ai/articles/1036674442-supported-devices-and-system-requirements · https://wisprflow.ai/developers
  - La página /developers es **marketing de la app para programadores**, no de una API.
- **Sí existe una API**, la "Voice Interface API": REST y WebSocket de speech-to-text, con tokens JWT para que el cliente llame directo. **[DOC]** https://api-docs.wisprflow.ai/introduction.md · https://api-docs.wisprflow.ai/client_side_auth_basics.md
  - **Pero** *"Your organization must be approved by the Flow team before you can access the dashboard"* (contacto: enterprise@wisprflow.ai). **[DOC]** https://api-docs.wisprflow.ai/quickstart.md
  - Se cobra por tokens con método de pago en la plataforma de desarrolladores. **[DOC]** https://api-docs.wisprflow.ai/usage_billing.md
  - Recibe audio WAV de 16 kHz en base64 (hay que convertir el webm del navegador). **[DOC]**
- **Los "3 meses Pro" son una suscripción a la app**, no créditos de API. **[SUPUESTO]** Es muy improbable que incluyan acceso a la API.
- **Conclusión explícita:** en 24 h **no se puede integrar Wispr Flow en el sitio para que el usuario final dicte**. La API necesita aprobación empresarial y es solo STT, sin agente ni voz de respuesta. El SDK de GitHub `ThisisShashwat/wisprflow-sdk` es **no oficial**, usa ingeniería inversa de la app de escritorio y **no se debe usar**.
- **Uso realista:**
  1. Que el equipo programe y escriba prompts más rápido dictando.
  2. En la demo, mostrar que un usuario con Wispr Flow instalado puede **dictar en el chatbot de texto**, porque funciona en cualquier campo. Hay que presentarlo como "accesibilidad para quien ya lo usa", no como una función del sitio.
- **Qué lo reemplaza en el sitio:** el **agente de ElevenLabs** (voz completa de ida y vuelta) o **Scribe v2 Realtime** si solo se quiere dictar dentro del chat.

---

## 5. Firecrawl: plan para 5.000 créditos

- **Costos:** scrape cuesta 1 crédito por página, crawl 1 crédito por página, map 1 crédito por llamada y search 2 créditos por cada 10 resultados. Los recargos son **+1 por página de PDF** y **+4 por página con formato JSON**. Se cobra aunque el sitio devuelva 403 o 404. El plan Free permite 10 req/min en scrape, map y search, y 2 req/min en crawl. **[DOC]** https://docs.firecrawl.dev/billing.md
- **Capacidad teórica:** unas 5.000 páginas HTML en markdown. En la práctica, unas 3.500 a 4.000, contando PDFs, errores y un margen.
- **Reglas de uso:**
  1. **No gastar en ChileAtiende, CMF, BCN ni datos.gob.cl.** Todas responden con HTTP simple (ver sección 2). Firecrawl queda para municipalidades, que usan sitios heterogéneos, JS y PDFs.
  2. **Usar map más scrape, no crawl.** `map` (1 crédito) sobre el sitio municipal con filtro `search: "patente"` encuentra las URLs; después se hace `scrape` solo de 1 a 3 URLs. Un `crawl` sin `limit` puede gastar cientos de páginas en noticias.
  3. **No usar el formato JSON**, que cuesta 5 veces más. Conviene pedir solo `markdown` y extraer los campos con Claude localmente.
  4. Usar `onlyMainContent: true` y guardar cada respuesta en `cache/firecrawl/<dominio>/<slug>.md`, junto con un `.meta.json` con URL, timestamp y créditos. Esto cumple la regla del proyecto.
  5. Con los PDF de ordenanzas de derechos municipales hay que tener cuidado: una de 40 páginas cuesta 41 créditos. Usar `pdfOptions.maxPages`.
- **Presupuesto sugerido**, alineado con el eje territorial de Maule y Araucanía:

| Bloque | Cálculo | Créditos |
|---|---|---|
| Comunas foco: 30 de Maule, 32 de Araucanía y unas 10 de la RM para la demo | 72 × (1 map + 3 scrape) | unos 290 |
| Ordenanzas de derechos municipales en PDF de las mismas comunas | 72 × unas 25 páginas | unos 1.800 |
| SEREMI regionales (páginas de requisitos sanitarios) | unas 50 páginas | unos 50 |
| Reintentos y errores | — | unos 500 |
| **Reserva** | — | **unos 2.300** |

---

## 6. Arquitectura mínima para 24 h

```
               ┌──────────── PRE-DEMO (offline, scripts) ───────────────┐
 ChileAtiende ─┤ httpx → cache/chileatiende/fichas/{id}.html + .json    │
 Ley Chile XML ┤ httpx → cache/leychile/{idNorma}.xml                   │
 CMF corredores┤ httpx → cache/cmf/corredores_pj.json (comuna, región)  │
 Municipios    ┤ Firecrawl map+scrape → cache/firecrawl/<dominio>/*.md  │
 Croma         ┤ consultas puntuales → cache/croma/<endpoint>/<hash>.json│
 Curación      ┤ Claude + humano → data/curated/permisos.yaml           │
               │                    data/curated/seguros.yaml           │
 Seed          ┤ data/seed/graph_data.json (9.120 licitaciones)         │
               └────────────────────────────────────────────────────────┘
                                    │ (solo lectura)
                     ┌──────────────▼───────────────┐
                     │ Backend Python (FastAPI)      │
                     │ tools puras sobre cache:      │
                     │  buscar_permisos(negocio,comuna)
                     │  seguros_recomendados(negocio)│
                     │  corredores_de_region(region) │
                     │  licitaciones_de_region(region, rubro?)
                     │  citar_norma(norma)           │
                     │  perfil_publico(razon_social) │ (Croma: cache primero)
                     │ /chat → Claude Messages API + tools
                     └───────┬───────────────┬───────┘
                             │               │
              chat de texto  │               │ client tools (navegador → backend)
                             ▼               ▼
                     ┌───────────────────────────────┐
                     │ apps/web (Martin)              │
                     │  chat texto + botón de voz     │
                     │  @elevenlabs/client o React SDK│
                     └──────────────┬────────────────┘
                                    │ WebRTC/WS
                     ┌──────────────▼────────────────┐
                     │ Agente ElevenLabs               │
                     │  LLM: Claude nativo (Haiku 4.5 o Sonnet)
                     │  KB: guías Ley Fácil + resumen permisos.yaml
                     │  voz: Flash v2.5, voz chilena/latina
                     └───────────────────────────────┘
```

**Decisiones:**
1. **La base de conocimiento es curada, no generada en vivo.**
   - `permisos.yaml` lista por rubro (unos 5 a 8 rubros de demo: almacén, food truck, peluquería, taller mecánico, operador de drones…) los permisos con `fuente_url`, `organismo`, `costo`, `plazo` y `norma`.
   - Las particularidades por comuna salen de la cache municipal.
   - Cada respuesta cita la fuente y el `as_of`, como exige el proyecto.
2. **Claude es el cerebro, con las mismas tools en texto y en voz.** En texto, el backend usa la Messages API con tools. En voz, el agente de ElevenLabs con **Claude nativo** llama **client tools** que el navegador reenvía al backend local.
   - Así **no hace falta exponer una URL pública** para webhooks.
   - Las client tools devuelven valores al agente. **[DOC]**
3. **Custom LLM solo si sobra tiempo.** Exige un proxy SSE compatible con OpenAI y deja el agente sin fallback.
4. **`licitaciones_de_region`** lee el seed existente: 9.120 licitaciones con `region`, `organismo`, `riesgo` y `flags`. La comuna se deduce del nombre del organismo cuando es "Municipalidad de X" **[SUPUESTO]**. Une las dos historias: "esto contrata tu municipio y con qué señales de riesgo".
5. **Qué es en vivo:** solo las llamadas a **Claude** y a **ElevenLabs**, porque son inherentes a la conversación.
   - Croma, Firecrawl, ChileAtiende, BCN y CMF se leen **desde `cache/`**.
   - Croma puede tener un modo "cache primero; en vivo solo si falta".
   - **Plan B:** grabar un video de la demo y dejar listo el modo de texto, por si falla la red o se acaban los créditos de ElevenLabs.
6. **Dueños según `CLAUDE.md`:**
   - La ingesta y las tools sobre datos (`packages/core` y `packages/mcp-server`) son de JP.
   - El agente de voz y la web (`packages/agents` y `apps/web`) son de Martin.
   - El scraper de Firecrawl ya está asignado a `packages/agents`.

---

## 7. Riesgos técnicos principales en 24 h

1. **Créditos de ElevenLabs y latencia de la voz.**
   - 131 mil créditos son unos 270 a 300 minutos **[SUPUESTO, derivado]** antes del LLM, y las pruebas del equipo los consumen.
   - El widget exige un agente público, y cualquiera con el `agent-id` puede gastar créditos.
   - Mitigación: allowlist de dominio, pruebas en modo texto, Haiku 4.5 y apagar el agente fuera de la demo.
2. **Calidad y exactitud legal de los permisos por comuna.**
   - No existe una fuente estructurada de ordenanzas municipales: ni Croma, ni la API de ChileAtiende (bloqueada por token), ni datos.gob.cl la cubren de forma uniforme.
   - Si Claude improvisa requisitos, la demo da consejos legales erróneos.
   - Mitigación: limitar la demo a pocos rubros y comunas, responder solo desde `permisos.yaml` y la cache, y mostrar siempre la fuente con un aviso.
3. **Cruce por nombre en Croma e integración de tools.**
   - Croma no acepta RUT, así que un "chequeo de credibilidad" por razón social puede dar falsos positivos con impacto reputacional.
   - El cableado Claude, ElevenLabs y tools tiene varios puntos de falla: client tools, sin fallback si se usa Custom LLM, y URL pública si se usan webhooks.
   - Mitigación: usar Croma sobre todo para **verificar corredores** (fiscalizados por la CMF) y para citar normas, no para juzgar pymes; y elegir Claude nativo con client tools.
