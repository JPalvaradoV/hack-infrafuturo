# Traspaso a Martin — estado completo al 2026-12-05

> **Cómo usar este documento:** cárgalo entero en tu chat de Claude al empezar.
> Contiene todo lo investigado, las decisiones tomadas y por qué, los errores que
> ya cometimos, y dos investigaciones pendientes con el prompt listo para correr.
> La idea es que partas desde acá con el mismo contexto que tiene JP, no desde cero.
>
> Está escrito el viernes previo a la hackathon. Todo lo que dice "verificado"
> fue comprobado contra la fuente, no asumido.

---

## 0 · Resumen en 30 segundos

Partimos haciendo **detección de corrupción en licitaciones públicas**. Al
investigar la competencia descubrimos que ese espacio —y varios adyacentes— ya
están tomados por 17 servicios chilenos. Pivoteamos dos veces.

**Donde estamos ahora:** una plataforma que convierte **adjudicaciones públicas
en leads para corredores de seguros**, más el lado gratis donde la pyme que acaba
de ganar encuentra un corredor de su región.

Lo validó **una dueña de corredora de seguros**, que además nos dijo que **no
conoce nada parecido**. Esa es la señal más fuerte que tenemos.

---

## 1 · Cómo llegamos acá (y por qué importa que lo sepas)

Hicimos tres intentos. Los dos primeros murieron por investigación, no por
opinión. Te los cuento porque si no, vas a proponer uno de ellos de nuevo.

### Intento 1: detector de licitaciones corruptas ❌
Teníamos un motor que marca 12 señales de riesgo (plazos irreales, descripciones
ambiguas, fragmentación del gasto). **Problema:** ChileCompra ya tiene un
Observatorio que investiga adjudicaciones dirigidas, y licitó en 2025 un sistema
de IA anticorrupción. El espacio del fiscalizador está ocupado por el regulador.

### Intento 2: alertas con match de IA para pymes ❌
**Problema:** hay **17 servicios chilenos** haciendo exactamente eso, en guerra
de precios de $0 a 5 UF. Ver `docs/COMPETENCIA.md`.

### Intento 3: marketplace pyme ↔ corredora de seguros ❌
**Lo mató una experta.** Entrevistamos a la dueña de una corredora. Textual:

> *"La corredora **ya es** el intermediario entre la compañía y el afianzado.
> Entonces lo que estás diciendo es: ¿te quiero poner otro intermediario
> entremedio? **No.**"*

La cadena ya tiene su intermediario. Nosotros proponíamos ser el segundo.

### Intento 4: el actual ✅
En la misma conversación, ella nos redirigió:

> *"Si tú me dices: quiero hacer una plataforma que **el corredor pueda ir a
> buscar personas**, sí. Puede ser más interesante. Pero tendría que ser **una
> herramienta que el corredor contrate**."*

Y cuando le preguntamos por el sentido inverso —que la pyme adjudicada busque
corredor— respondió lo más importante de la grabación:

> *"Eso… ¿sabes si existe? **No, yo no sé.**"*

---

## 2 · La tesis actual

**Cambia el cliente.** No le vendemos a la pyme (17 competidores, $29.990/mes).
Le vendemos **al corredor de seguros**, donde no identificamos competencia.

### El mecanismo
Cuando una empresa **se adjudica** un contrato público sobre 1.000 UTM, queda
legalmente obligada a constituir una **garantía de fiel cumplimiento** (5% del
contrato). Ese evento es **público, fechado y gratuito**: aparece en el endpoint
de adjudicaciones de Mercado Público a horas de ocurrido.

Hoy ningún corredor tiene ese feed. Los encuentran por referidos y llamadas frías.

### El dato que ella regaló y que no estaba en ninguna investigación
> *"En el contrato de construcción de un colegio público no solamente hay un
> seguro garantía, sino que también hay un seguro que se llama **todo riesgo
> construcción**."*

**Una adjudicación no genera un seguro: genera varios**, y distintos corredores
se especializan en distintos. Eso multiplica el valor de cada lead.

Y además: *"corredores que están **en su región**"*. **Los corredores son
territoriales.** Esa es la dimensión del match, y es lo que conecta con nuestro
track.

### Los dos lados
- **Corredor (paga):** *"47 empresas de tu región se adjudicaron contratos sobre
  1.000 UTM esta semana. Acá están, con monto, organismo, tipo de obra y qué
  seguros necesitan."*
- **Pyme (gratis):** *"Acabas de ganar. Acá están los corredores de tu región
  especialistas en lo que necesitas."*

### El volumen (medido sobre nuestros datos)
| | |
|---|---|
| Licitaciones que exigen fiel cumplimiento (>1.000 UTM) | **29,8%** |
| Universo real (8.100–13.900 publicadas/mes) | **2.400–4.100 adjudicaciones/mes** |
| Por semana | **560–960 leads** |
| De esas, obra o construcción (seguro adicional) | **25%** |
| Masa por región (muestra) | Valparaíso 292 · Biobío 196 · Araucanía 177 · Los Lagos 168 |

Un corredor regional recibiría del orden de **40–70 leads calificados por
semana**. En solo 455 licitaciones con monto conocido hay **$378 mil millones**
adjudicados = **$18.900 millones en garantías**.

---

## 3 · Por qué encaja con el track (sin estirarlo)

Nuestro track es **"Sociedad, Ciudades y Territorio"**: *"La información con que
se planifican las ciudades está dispersa y es ilegible. Construye software que la
ordene y la haga entendible."*

El match corredor ↔ pyme adjudicada **es geográfico por naturaleza**. La pregunta
del producto es literalmente territorial: *"¿qué empresa de mi región acaba de
ganar un contrato que necesita seguro?"*

Y hay una segunda capa que refuerza el ángulo de ciudades: **las municipalidades
pagan a 43 días contra 30 de obligación legal** (dato público de ChileCompra).
Eso significa que un municipio que paga tarde atrae menos oferentes, sus
proveedores incumplen más por falta de capital de trabajo, y termina comprando
más caro. **Nadie se lo ha dicho nunca.** Esa es la vista del municipio.

---

## 4 · Lo verificado (y las fuentes)

Hay cuatro documentos en el repo con el detalle completo. Léelos antes de
proponer cualquier cosa:

| Documento | Qué contiene |
|---|---|
| `docs/COMPETENCIA.md` | Los 17 servicios, verificados uno por uno, y los huecos reales |
| `docs/GARANTIAS.md` | El marco legal (DS 661/2024) y el hueco de pricing |
| `docs/DATOS-INTERNACIONALES.md` | Perú, Brasil, EE.UU., Japón — medidos, no leídos |
| `docs/OCDS-AWARDS.md` | El endpoint `urlAward`, el hallazgo técnico base |
| `docs/CONTEXTO-INICIAL.md` | Estado del repo, contrato de datos, trampas del dataset |
| `docs/RUBRICA.md` | Cómo nos evalúan y qué implica |

### Lo más importante de cada uno

**Competencia:** cero de 17 servicios detectan direccionamiento. Hay una razón
estructural: todos cobran por mostrarte **más** oportunidades, así que un producto
que dice "no postules" destruye su propia métrica. **Ninguno le vende al
corredor.**

**Garantías:** el **DS 250 está derogado** desde dic-2024, rige el **DS 661/2024**.
La garantía de **seriedad** solo se exige sobre 5.000 UTM y de forma excepcional
(8,6% del volumen) — un producto centrado ahí nace muerto. El volumen está en
**fiel cumplimiento sobre 1.000 UTM (29,8%)**. Existe un tercer instrumento que
nadie mira: la **garantía por anticipo** (art. 125), 100% del anticipo, sin umbral
ni techo.

**Croma:** **no tiene datos de compras públicas de Chile** y **no acepta RUT** en
ningún endpoint chileno — el cruce es por razón social como texto libre. Las
sanciones que trae son solo de la **CMF (sector financiero)**, así que una
constructora no aparece. Lo que **sí** sirve: **cobranza laboral y previsional**
del Poder Judicial (~26.000 fallos) — un contratista que no paga las imposiciones
de sus trabajadores es un hallazgo verificable con PDF oficial.

**Internacional:** **Perú** es casi copiar-pegar (mismo OCDS, 93,1% con oferentes).
**EE.UU.** es el que de verdad prueba que el método no depende de OCDS.
**Brasil es una trampa activa**: etiqueta al ganador como "tenderer", y en 50.006
de 50.006 casos los tenderers son idénticos a los suppliers. Mostrar monoferentes
de Brasil daría 100% de falsos positivos.

---

## 5 · ⚠️ Lo que NO podemos decir (ya nos equivocamos con esto)

Estas afirmaciones parecen obvias y **son falsas**. Un jurado con un celular las
desarma en 30 segundos.

1. ❌ **"Nadie estima la probabilidad de ganar."** SmarTenderAI publica *"47% de
   probabilidad de ganar"* con un modelo entrenado sobre **1,98 millones de
   ofertas reales**. LicitaIA, LicitaFácil y Licitados también.
2. ❌ **"Nadie muestra quién ganó antes."** Es feature estándar **desde
   $5.990/mes** (AdjudicaPro). LicitaLAB lo textualiza.
3. ❌ **"Nadie filtra por comuna."** LicitaUno lo hace, con mapa.
4. ❌ **"El mercado son unos pocos."** Son 17+, en guerra de precios.
5. ❌ **No citar el DS 250** — derogado. Es DS 661/2024.
6. ❌ **No usar "el 77% está bajo 1.000 UTM"** — según cómo se mida da 64,8% o
   75,5%. Usar el **29,8% que exige fiel cumplimiento**, que es robusto.
7. ❌ **No reutilizar los porcentajes de Finservice** (1-5% / 5-10%):
   contradicen los topes legales de 3% y 5%.

✅ **Lo que sí es defendible:**
> *"Los 17 productos del mercado le venden a la pyme y optimizan la misma
> variable: cuántas oportunidades ves. Ninguno le vende al corredor. Y quienes
> emiten garantías no hacen descubrimiento de clientes. El evento que los conecta
> —quién acaba de ganar un contrato que por ley necesita seguro— es público,
> gratuito y nadie lo está usando."*

---

## 6 · Las dos investigaciones pendientes

**Córrelas tú.** Son críticas: la primera define si el producto es construible, la
segunda si el modelo de negocio se sostiene. Pégalas tal cual en tu Claude.

### Agente 1 — Registro de corredores de la CMF

```
Contexto: hackathon en Chile, 24h. Estamos construyendo una plataforma que
conecta empresas que acaban de adjudicarse contratos públicos (de Mercado
Público) con corredores de seguros de su región, porque al adjudicarse sobre
1.000 UTM quedan obligadas por ley a constituir una garantía de fiel
cumplimiento. Necesitamos el directorio del lado de la oferta: los corredores.

Investiga el Registro de Corredores de Seguros de la CMF (Comisión para el
Mercado Financiero) de Chile:

1. ¿Existe un registro público de corredores de seguros? URL exacta.
2. ¿Es descargable (CSV, Excel, API) o solo consultable por pantalla?
3. ¿Qué campos trae? Específicamente necesitamos saber si incluye:
   - Nombre y RUT del corredor
   - REGIÓN o dirección (es la dimensión clave: los corredores son territoriales)
   - Especialidad o ramos en que opera (¿garantías? ¿todo riesgo construcción?)
   - Contacto (correo, teléfono)
   - Estado vigente/no vigente
4. ¿Cuántos corredores hay registrados en Chile? ¿Cuántos por región?
5. ¿Hay alguna fuente alternativa mejor? Revisa también la Asociación de
   Corredores de Seguros de Chile (ACOSEG u otras gremiales).

PREGUNTA CRÍTICA: ¿se puede saber qué corredores trabajan específicamente
seguros de GARANTÍA y TODO RIESGO CONSTRUCCIÓN? Si el registro no distingue
ramos, dilo claramente, porque cambia nuestro diseño.

Reglas estrictas:
- CITA LA FUENTE (URL) de cada afirmación.
- Si algo no se puede obtener, DILO EXPLÍCITAMENTE. No inventes campos ni cifras.
- Si encuentras el archivo descargable, bájalo y cuenta los registros reales.
```

### Agente 2 — Modelo de negocio del lado corredor

```
Contexto: hackathon en Chile, 24h. Validamos con la dueña de una corredora de
seguros que una herramienta para que CORREDORES encuentren clientes nuevos
"puede ser interesante, pero tendría que ser una herramienta que el corredor
contrate". Ella no conoce nada parecido. Necesitamos confirmar que el espacio
está vacío y entender cómo se le vende a un corredor.

Investiga:

1. ¿Existe en Chile o Latinoamérica alguna herramienta de generación de leads o
   prospección para CORREDORES DE SEGUROS? Busca términos como "software para
   corredores de seguros", "CRM corredores seguros Chile", "prospección
   corredores de seguros", "leads para corredores".
2. ¿Alguna usa datos públicos de licitaciones o adjudicaciones estatales como
   fuente de leads? Esta es la pregunta central.
3. ¿Cómo se monetiza el software para corredores hoy? Suscripción mensual,
   comisión por lead, revenue share. Rangos de precio si los encuentras.
4. ¿Cuántos corredores de seguros hay en Chile y cómo es el mercado de seguros
   de garantía? (volumen de primas, principales actores: AVLA, Orsan, Coface,
   Solunion, Continental, Konsegur).
5. Maxxa (gomaxxa.com) declara emitir más del 25% de todas las garantías
   presentadas al Mercado Público. ¿Cómo consigue sus clientes? ¿Tiene algún
   producto de descubrimiento o prospección?
6. Himmel Go (himmelgo.cl) muestra un panel con licitaciones y proveedores.
   ¿Qué hace exactamente? ¿Es competencia directa de lo que proponemos?

Reglas estrictas:
- CITA LA FUENTE (URL) de cada afirmación.
- Si NO encuentras competidores, dilo explícitamente — es un resultado válido y
  valioso, pero di cuántas búsquedas hiciste y con qué términos.
- NO inventes precios, cifras de mercado ni funcionalidades.
- Distingue entre promesa comercial de un sitio y lo que puedes verificar.
```

---

## 7 · Estado del repo

```
hack-infrafuturo/              https://github.com/JPalvaradoV/hack-infrafuturo
├── CLAUDE.md                  reglas para ambos Claudes — se lee solo al abrir
├── data/seed/graph_data.json  9.120 licitaciones reales, 882 organismos
├── docs/                      las 6 investigaciones
└── packages/
    ├── core/                  contrato Pydantic + tests (9 pasando)
    ├── mcp-server/            vacío
    └── agents/                vacío
```

**Stack:** Python 3.13 + uv (workspace), ruff, pytest, pyright. Node solo como
runtime de herramientas MCP.

```bash
uv sync && uv run pytest     # tienes que ver "9 passed"
```

**Trampa conocida:** si te sale `ModuleNotFoundError: No module named 'core'` con
los archivos en su sitio, el venv perdió el editable install. Se arregla con
`uv sync --reinstall`. No busques el bug en el código.

**Otra trampa:** no lances `claude` con `ANTHROPIC_API_KEY` exportada en el
shell, o factura por token en vez de usar la suscripción. Las llaves van en
`.env` y los scripts las leen con `python-dotenv`.

### Herramientas de la hackathon
| Herramienta | Créditos | Nota |
|---|---|---|
| **ElevenLabs** | 131.000 | **Tiene premio propio** (3 meses Scale, USD 897/integrante) |
| **Croma** | 20.000 | 1 crédito por consulta. Alcanza de sobra |
| **Firecrawl** | **solo 5.000** | Escaso — cachear desde el primer scrape |
| **Wispr Flow** | 3 meses Pro | Dictado, para programar más rápido |

⚠️ **Croma no se configura en `.mcp.json`** — `${CROMA_API_KEY}` no lee el `.env`.
Ver issue #5 para el comando correcto (`claude mcp add`).

---

## 8 · Qué está decidido y qué está abierto

### Decidido
- **Track:** Sociedad, Ciudades y Territorio (no se puede cambiar por reglas).
- **Stack:** Python + uv. El contrato de datos está en
  `packages/core/src/core/schemas/` y **para cambiarlo hay que avisarle a JP**.
- **LicitaCheck (`~/Desktop/hackkk`) es SOLO LECTURA.** Es el proyecto base de JP.
- **No construir la integración con la aseguradora** — mostrarla, no implementarla.
- **No perseguir Brasil ni Japón.**
- **No agregar más red flags.** La rúbrica premia explicar bien una, no detectar muchas.

### Abierto — hay que decidirlo entre los dos
- ¿El producto principal es la vista del **corredor** o la de la **pyme**? La del
  corredor es el modelo de negocio; la de la pyme es más vistosa para la demo.
  Probablemente hay que mostrar las dos.
- ¿Incluimos la vista del **municipio** (el que paga a 43 días)? Es lo que más
  conecta con el track, pero es una tercera pantalla.
- El caso concreto de la demo: **una región, un rubro, una empresa adjudicada, un
  corredor**. Hay que elegirlo temprano, no el domingo a las 9.

---

## 9 · Cómo trabajamos

- Las tareas viven en **GitHub Issues**. `/tarea <n>` las abre y propone un plan
  antes de escribir código.
- **Nunca en `main`.** Rama `feat/<n-issue>-<tema>`.
- `/ship` corre tests y linter, actualiza `docs/STATUS.md`, commitea y abre el PR.
- **El otro revisa el PR y mergea.** Después los dos corren `/sync`.
- PRs de menos de ~300 líneas. Merges chicos y frecuentes.

### Reparto
- **JP:** `packages/core`, `packages/mcp-server` — el motor de datos
- **Martin:** `packages/agents`, `apps/web` — producto y demo

### La rúbrica, que define las prioridades
**Impacto 35% · Creatividad 25% · Funcionalidad 25% · Complejidad técnica 15%.**

Impacto y Creatividad son el 60% y **no se ganan escribiendo código**. La
complejidad técnica es apenas 15% y ya la tenemos cubierta. Entre pulir la
explicación de un hallazgo y agregar otra pieza técnica, **gana la explicación**.

---

## 10 · Lo primero que deberías hacer

1. Clonar y verificar: `uv sync && uv run pytest` → `9 passed`
2. Leer `CLAUDE.md` y `docs/COMPETENCIA.md`
3. **Correr los dos agentes de la sección 6**
4. Mandarle los resultados a JP para cerrar el diseño

Si los agentes confirman que el registro de la CMF trae región, y que no hay
herramientas de prospección para corredores usando datos públicos, tenemos un
producto genuinamente nuevo con validación de una experta del rubro.

Si **no** lo confirman, mejor saberlo el viernes que el domingo a las 10.
