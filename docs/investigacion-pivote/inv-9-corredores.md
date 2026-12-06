# Investigación 9: especialidad y calidad de los corredores de seguros en Chile

**Fecha de consulta:** 2026-12-05 · **Pregunta:** ¿con qué datos se puede saber en qué ramos se especializa cada corredor y qué tan bueno es, para recomendar por cada seguro de una pyme logística al mejor corredor de su región?

**Convención de evidencia**
- **[V]**: verificado; abrí la fuente o descargué el dato.
- **[T]**: lo dice un tercero (snippet de buscador, prensa, comentario académico), sin verificar en la fuente primaria.
- **[NO EXISTE]**: lo busqué y no está publicado; esto obliga a cambiar el diseño.

Archivos generados en el scratchpad (todos con fuente CMF y fecha de consulta):
- `C:\Users\bulla\AppData\Local\Temp\claude\s\873883500361\scratchpad\corredores_pj_ramos_202512.csv`: 1.092 corredoras PJ vigentes × ramo, con prima y comisión 2025 (M$), región, comuna y fecha de nombramiento. Son 18.362 filas.
- `C:\Users\bulla\AppData\Local\Temp\claude\s\873883500361\scratchpad\bulk\corredores_pj_202512.jsonl`: los mismos datos en crudo.
- `C:\Users\bulla\AppData\Local\Temp\claude\s\873883500361\scratchpad\bulk_cmf.py` y `analiza.py`: script de descarga (con pausas de 0,3 s) y análisis.
- `C:\Users\bulla\AppData\Local\Temp\claude\s\873883500361\scratchpad\analisis.txt`: salida completa del análisis.

---

## 0. Resumen ejecutivo

1. **Hallazgo principal [V]. La CMF publica la prima intermediada POR CORREDOR y POR RAMO.** Lo hace en la ficha de cada corredora **persona jurídica** (pestaña "Información Financiera", "Cuadro Técnico y Estadístico"), en dos cuadros: *Intermediación por Ramos* y *Intermediación por Compañía*. Se descargan como **CSV sin login**. Descargué los 1.092 de 2025: **811 traen datos y 281 vienen vacíos.** Con eso la especialidad se **mide** con datos oficiales y no depende de lo que el corredor declare.
2. **Hay un segundo dataset [V, existencia y formato].** "Producción Corredores de Seguros", que reportan las **aseguradoras** según la Circular 1.266 de 1996. Cubre corredores **personas naturales y jurídicas**, por ramo y por compañía, desde 2017 y en ZIP con TXT de ancho fijo. **La descarga pide CAPTCHA.** No lo intenté sortear: un humano del equipo puede bajar el ZIP a mano (es un dato público). Es la **única vía para tener la especialidad de las 2.032 personas naturales.**
3. **El registro CMF no distingue ramos ni generales/vida [V].** La ley permite subdividirlo por ramos (art. 58 DFL 251), pero la CMF no lo hace. El examen de conocimientos es **único** y no es por ramo (Circular 2.271).
4. **Reclamos por corredor: [NO EXISTE].** El informe IRMA está **descontinuado** desde 2017 y solo nombraba a filiales bancarias y retail. La calidad de servicio no se puede medir con datos oficiales.
5. **Sanciones [V]:** hay un buscador de la CMF por fecha y entidad, y una pestaña en cada ficha. Desde 2023 hay 7 resoluciones que involucran a corredoras. Sirve como **filtro duro**.
6. **Legal:** la plataforma puede **rankear y recomendar corredores** con datos públicos y cobrar una **suscripción plana**, con riesgo bajo o medio. **No debe** mostrar ni cotizar pólizas, ni cobrar **comisión compartida o pago por póliza emitida**, sin estar inscrita como corredora: el Dictamen CMF 4304/2019 y la Circular 2.123 apuntan a que "mostrar u ofrecer seguros" es intermediación. ComparaOnline está **inscrita como corredora** [V].
7. **Implicancia territorial (clave para la demo) [V]:** la especialización está **concentrada en la RM**. De las 39 corredoras PJ con prima en casco aéreo, 30 tienen domicilio en la RM. En carga, el top 10 nacional concentra el 70,8% de la prima. En varias regiones la mejor corredora local en un ramo tiene menos de 10% de su cartera en él. **El recomendador tiene que decir con honestidad "en tu región no hay un especialista en X; el mejor a nivel nacional es Y"**, y eso en sí es un hallazgo territorial.

---

## 1. Registro CMF de corredores

### 1.1 Listado [V]
URL: https://www.cmfchile.cl/institucional/mercados/consulta_busqueda.php?mercado=S
Descargué el HTML completo (~1,5 MB) y lo convertí a tabla. Columnas: RUT, Nombre, Tipo Entidad, Inscripción (vacía) y Estado. Cada nombre enlaza a `entidad.php?...&tipoentidad=CSJUR|CSNAT&row=<token>&pestania=N`.

| Tipo (vigentes al 2026-12-05) | N |
|---|---|
| Corredores de Seguros, persona jurídica (CSJUR) | **1.092** |
| Corredores de Seguros, persona natural (CSNAT) | **2.032** |
| Liquidadores PJ / PN | 84 / 126 |
| Cías. Seguros Generales / Crédito / Vida | 26 / 7 / 33 |

El tipo de entidad **no distingue ramo ni generales/vida**. En las 1.091 fichas PJ con dato, el campo "Vigencia" dice siempre "Corredor No Previs. Con Registro Vigente": solo separa previsional de no previsional.

### 1.2 Campos de la ficha PJ [V]
Ejemplos abiertos: 123 Corredores de Seguros SpA (76.815.712-K), Marsh, Aviaplus. Además, 1.092 fichas parseadas en el barrido.

| Pestaña (`pestania=`) | Contenido verificado |
|---|---|
| 1 Identificación | RUT, código, razón social, nombre de fantasía, vigencia, tipo de persona, **n.º de inscripción**, tipo, número y **fecha del documento de nombramiento**, teléfono, domicilio, **comuna, ciudad y región (número)** |
| 2 Constitución legal | notaría, fecha de escritura, Registro de Comercio (fojas/número/fecha), Diario Oficial. No trae objeto social. |
| 3 Información Financiera | por año/mes: Carátula, Activo, Pasivo, Patrimonio, ERI, Flujo, Cambio de Patrimonio y **Cuadro Técnico y Estadístico: Intermediación por Compañía (CTC) y por Ramos (CTR)**. Ver §2. |
| 25 Hechos esenciales | no revisado |
| 36 Sanciones | N.º, Fecha, Materia, Archivo. Por defecto muestra los últimos 12 meses ("No se han emitido sanciones en los últimos 12 meses"), con filtro de fechas. |
| 37 Resoluciones | no revisado |
| 89 Póliza de Garantía y/o RC | formulario POST con fechas. Para Marsh devuelve **aseguradora, tipo ("Póliza de Garantía de Corredores" / "Póliza de Responsabilidad Civil de Corredores"), vigencia (p. ej. 15/04/2026 al 14/04/2027), n.º de póliza y código del texto genérico** (POL120130965 / POL120130969). **No muestra el monto asegurado.** |

- **Antigüedad [V]:** la "fecha del documento de nombramiento" es coherente con la fecha de inscripción. Marsh y Aon tienen 05/04/1982 con inscripciones n.º 698 y 793; Aviaplus, 21/03/2016 (n.º 7908). Distribución entre las PJ vigentes: mediana 2020; 389 antes de 2016, 183 entre 2016 y 2020, y 519 desde 2021. *Confirmar con la CMF que es la fecha de inscripción.*
- **Persona natural [V]:** la ficha tiene solo Identificación, Hechos esenciales, Sanciones, Resoluciones y Póliza. **No tiene Información Financiera.**
- **Calidad del dato [V]:** hay domicilios con región y comuna inconsistentes (p. ej. una corredora con región 7 y comuna Providencia) y un registro sin región. El domicilio es la **casa matriz**: **no hay datos de sucursales [NO EXISTE]**.

### 1.3 Lo que dice la ley [V]
- **Art. 58 DFL 251** (texto en SUSESO, https://www.suseso.gob.cl/612/w3-propertyvalue-176728.html): exige inscripción, requisitos (antecedentes comerciales intachables, conocimientos, enseñanza media) y garantía. Cita: "Dicho registro podrá subdividirse en ramos o tipos de seguros, en la forma que determine la Superintendencia" (facultad no ejercida). Letra d): garantía "por un monto no inferior a la suma más alta entre 500 unidades de fomento o el 30% de la prima neta" del año anterior, con tope de 60.000 UF.
- **CMF Educa** (https://www.cmfchile.cl/educa/600/w3-propertyvalue-530.html): los corredores "pueden intermediar y asesorar sobre todo tipo de riesgos, excepto rentas vitalicias previsionales". Deben contratar pólizas de garantía y de RC y remitir información técnico-financiera periódica. No tienen capital mínimo.
- **Examen** (https://www.cmfchile.cl/portal/principal/623/w4-article-14631.html): uno solo, "Corredor de Seguros de Vida y Generales y Liquidadores de Siniestros", Circular N° 2.271. **No es por ramo y no hay re-certificación publicada.** No sirve como señal de especialidad.

---

## 2. Primas intermediadas por corredor y por ramo

### 2.1 Fuente A: Cuadro Técnico de la FECU de corredoras PJ [V]
- **Norma:** Circular N° 2.137 de 2014 (EEFF IFRS de corredoras). La cita la CMF en su informe de filiales bancarias [V]. La periodicidad semestral (trimestral para filiales bancarias) viene de una presentación CMF [T].
- **Descarga directa, CSV `;`, UTF-8, M$, sin login:**
  ```
  https://www.cmfchile.cl/institucional/inc/inf_financiera/csifr/index.php?pagina=paginas.reporte_csv&funcion=hoja
     &periodo=AAAAMM&rut=<RUT sin DV>&nombre=<RAZÓN SOCIAL url-encoded>&clasificacion=CTR   (por ramo)
                                                                       &clasificacion=CTC   (por compañía)
  ```
- **Columnas:** `Ramo (o Compañía); Prima / Fondo CCI (M$); Comisiones Relacionadas (M$); Comisiones No Relacionadas (M$); Premios Relacionados (M$); Premios No Relacionados (M$)`.
- **Período:** el 202512 viene completo. Para 202506, 202606 y 202609 la descarga vino vacía en la corredora probada. **En la práctica, el dato confiable es anual a diciembre.**
- **Limitación:** CTR y CTC son tablas separadas. **No existe el cruce ramo × compañía por corredor.**
- **Cobertura del barrido 2025 [V]:** de 1.092 PJ vigentes, **811 tienen CTR con datos y 281 (26%) lo tienen vacío**: nuevas, inactivas o sin reporte. Entre las vacías hay corredoras de nicho por nombre, como Icargo Brokers, Austral Garantía y Brokers Logistics.

### 2.2 Fuente B: "Producción Corredores de Seguros" (Circular 1.266, la informan las aseguradoras) [V existencia; datos NO descargados]
- Página: https://www.cmfchile.cl/institucional/estadisticas/merc_seguros/produccion/ispro/descarga_ispro.php?tipoentidad=CSJUR&tipoentidad=CSNAT. Llega desde Estadísticas › "Intermediarios de Seguros, Producción y Comisión de Corredores de Seguros".
- Descripción en la página: "Incluye identificación de corredores, montos, ramos y productos que han intermediado para seguros generales y de vida", "a partir del periodo 2017", y se marca como "provisoria".
- Documento descriptivo descargado [V]: `ISPRO_circ_1266.doc`. El ZIP trae `IDENTIFI.TXT` (RUT, nombre, domicilio, ciudad, región, tipo de persona N/J), `INTERCIA.TXT` (período, RUT, grupo 1 = generales / 2 = vida, RUT de la compañía, monto M$) y `PRODRAMO.TXT` (período, RUT, grupo, **código de ramo** según la Circular 2.022, monto M$). Son archivos de ancho fijo.
- **Pide CAPTCHA para descargar. No lo sorteé.** Un humano del equipo puede bajar el ZIP del año 2025 una vez y dejarlo en `cache/`. **Es lo que permite puntuar a las personas naturales.**

### 2.3 Catálogo oficial de ramos (Circular 2.022, según el documento ISPRO) [V]
**Generales:** 1 Incendio · 2 Pérdida beneficios incendio · 3 Otros adicionales incendio · 4 Terremoto y tsunami · 5 Pérdida beneficios terremoto · 6 Otros riesgos naturaleza · 7 Terrorismo · 8 Robo · 9 Cristales · **10 Daños físicos vehículos motorizados** · 11 Casco marítimo · **12 Casco aéreo** · 13 RC hogar y condominios · 14 RC profesional · **15 RC industria, infraestructura y comercio** · **16 RC vehículos motorizados** · **17 Transporte terrestre** · **18 Transporte marítimo** · **19 Transporte aéreo** · 20 Equipo contratista · 21 TRCM · 22 Avería maquinaria · 23 Equipo electrónico · **24 Garantía** · 25 Fidelidad · 26 Extensión y garantía · 27 Crédito ventas a plazo · 28 Crédito exportación · 29 Otros crédito · 30 Salud · **31 Accidentes personales** · 32 SOAP · 33 Cesantía · 34 Título · 35 Agrícola · 36 Asistencia · 50 Otros.
**Vida:** 1xx individuales, 2xx colectivos tradicionales, 3xx banca-seguros y retail, 4xx previsionales (p. ej. 110/210/310 Accidentes personales, 112/212 Desgravamen hipotecario, 109/209 Salud).

### 2.4 Otras estadísticas CMF [V]
- "Informe Corredoras de Seguros Filiales Bancarias y Grandes Tiendas" (semestral, PDF; https://www.cmfchile.cl/portal/estadisticas/626/w4-propertyvalue-46229.html). Dic-2025: 3.069 corredores (1.002 PJ / 2.067 PN), 13 filiales bancarias, 4 de grandes tiendas y **19 con producción > 750.000 UF o comisión > 75.000 UF**. Solo separa generales/vida y solo para esas 17. Sirve de contexto.
- Corredores personas naturales: Circular 1.652 de 2003. Manual SEIL: https://www.cmfchile.cl/sitio/seil/software-manual/isfpn/Manual_Usuarios_C_1652.pdf. Reportan una vez al año la prima de generales, vida, APV, APVC, otros vida y la comisión total. **No reportan por ramo y no se publica por persona [NO EXISTE]**, salvo lo que entra vía la Fuente B.
- Anuario de Seguros: se publicó hasta 2012 y es pagado.

---

## 3. Lo que muestran los datos 2025 (barrido de 1.092 PJ) [V]

Prima intermediada 2025 en M$. "Foco" es la prima del grupo dividida por la prima total de la corredora. Sale de `analisis.txt`.

| Grupo (ramos) | Corredoras con prima > 0 | Prima total M$ | Top 10 concentra | "Especialistas" (foco ≥ 50% y prima ≥ M$50.000) |
|---|---|---|---|---|
| Carga (17, 18, 19) | 534 | 181.323.175 | 70,8% | 9 |
| RC general (15) | 666 | 164.703.227 | 72,8% | 4 |
| Flota (10, 16) | 740 | 1.621.712.417 | 73,4% | 143 |
| Aéreo/drones (12) | **39** (30 en la RM) | 22.807.109 | 96,5% | 2 |
| Accidentes personales (31, 110, 210) | 754 | 147.408.588 | 70,5% | 1 |
| Garantía (24) | 407 | 83.372.462 | 55,4% | 15 |

**Ejemplos (empresas) [V]:**
- **Carga:** líderes en volumen: JTC Corredores de Seguros SpA (M$ 63,6 mil millones, 35% del mercado, foco 18%) y Marsh (M$ 28,9 mil millones, foco 3,5%). Especialistas: **Tech Corredores de Seguros Ltda.** (M$ 3.438.261, foco 99,8%), Singular Corredores de Seguros Ltda. (89%), LNM Corredores de Seguros SpA (100%), **Transportes y Corretaje de Seguros Ltda.** (M$ 411.812, foco 70%; inscrita desde 1993), Sociedad Comercial Sigra International Ltda. (Valparaíso, 99%).
- **Aviación (casco aéreo):** Marsh (46% del ramo), Arthur J. Gallagher (20%) y **Aviaplus Corredores de Seguros SpA** (M$ 3.230.910, 14% del ramo, foco 97,5%; coloca con Continental Generales, FID y Unnio según su CTC).
- **Garantía:** Marsh (14,7%), Gallagher (8,3%), FR Group (7,4%). Especialistas: **Sincronía Corredores de Seguros SpA** (M$ 2.460.620, foco 98%), Balder Corredora de Seguros SpA (85%), **Corredora de Seguros Garantía Segura SpA** (M$ 421.926, foco 100%; coloca con Contempora y Renta Nacional según su CTC), Atenea Corredores de Seguros SpA (85%).
- **Una advertencia que muestran los datos:** Sicher Cargo Chile Corredores de Seguro SpA tiene poca prima de carga (marítimo M$ 26.048) y una cartera diversificada. **El nombre no prueba la especialidad**; el CTR sí.

**Vista territorial (mejor corredora con domicilio en la región, por prima en el grupo) [V]:**
- **Maule:** en carga, la mejor local tiene M$ 105.189 y foco 31%. En garantía, la mejor local tiene M$ 938.457 y foco 44% (empresa con nombre de persona natural, se omite). En aéreo solo hay una corredora con domicilio declarado en la región 7, con M$ 128.351 y foco 5%.
- **Araucanía:** en carga, IM&A Corredores de Seguros Ltda. tiene M$ 306.493 y foco 18%. En garantía, la mejor local tiene M$ 70.278 y foco 3%. En aéreo no hay **ninguna**.
- **Aéreo/drones:** solo 8 regiones tienen alguna corredora PJ con prima en casco aéreo, y fuera de la RM y Valparaíso son montos marginales.
- **Lectura:** el sesgo hacia la RM es fuerte (743 de las 1.092 PJ). Para la demo, "por región" debe mostrar la brecha: la pyme del Maule tiene especialistas locales en flota y garantía, pero casi no en drones.

*(Hay empresas cuya razón social incluye el nombre de una persona natural. En este informe no las nombro; el CSV las trae.)*

---

## 4. Reclamos

| Fuente | Estado | Evidencia |
|---|---|---|
| IRMA (Informe de Reclamos del Mercado Asegurador) | **Descontinuado**, último anual 2017 | [V] https://www.cmfchile.cl/portal/estadisticas/626/w4-propertyvalue-46986.html |
| IRMA 2014 (contenido) | Tasa de reclamos por aseguradora (por cada mil millones de prima) y **por corredora solo para filiales bancarias y retail**. "Otros corredores" agregado: 63 de 1.703. | [V] https://www.cmfchile.cl/portal/prensa/615/articles-21070_doc_pdf.pdf |
| Reclamos actuales ante la CMF | Hay canal de reclamo; **no hay estadística por corredor** | [NO EXISTE] |
| SERNAC | Ranking de reclamos de **aseguradoras** de autos (2.º semestre 2024) | [T] https://www.sernac.cl/portal/604/w3-article-86140.html |

**Consecuencia de diseño:** la "calidad" se aproxima con conducta regulatoria (sanciones, póliza vigente, antigüedad) y, más adelante, con **reseñas propias** de las pymes atendidas.

---

## 5. Sanciones [V]
- **Buscador (GET):** `https://www.cmfchile.cl/institucional/sanciones/sanciones_portada.php?mercado=S&entidad=&nom_entidad=&desde=DD/MM/AAAA&hasta=DD/MM/AAAA`. Columnas: N.º, Fecha, Materia, Archivo (PDF).
- Entre el 01/01/2023 y el 05/12/2026 hay 45 resoluciones en seguros; **7 involucran corredoras**: Banchile Corredores (Res. 5645, 29-05-2026, censura junto a Chubb; comunicado https://www.cmfchile.cl/portal/principal/623/w4-article-110960.html); Tanner Corredora (Res. 3278 del 04-04-2025, reposición 4555 y Res. 12750 del 09-12-2025); Outsourcing Internacional Corredores (Res. 9170, 09-09-2025); La Polar Corredores (Res. 10612, 18-11-2024); Corredores de Seguros Security (Res. 10100, 26-12-2023).
- Sanciones a **aseguradoras por vender con corredores no inscritos** (arts. 57 y 58 DFL 251; NCG 471): Continental Crédito, UF 200 (https://www.cmfchile.cl/portal/prensa/625/w4-article-103312.html); Consorcio Vida y MetLife, UF 100 cada una (https://www.cmfchile.cl/portal/prensa/625/w4-article-108611.html); Renta Nacional, UF 150 (https://www.cmfchile.cl/portal/prensa/625/w4-article-110376.html). **La vigencia en el registro se fiscaliza; la plataforma debe revisarla siempre.**
- Personas naturales sancionadas: aparecen por nombre. Hay que cruzarlas por RUT y no exhibir el nombre en la demo.

---

## 6. Gremios, certificaciones y especialistas
- **ACOSEG** [V] (https://acoseg.cl/asociados/): 51 empresas, entre ellas 41 corredoras y 10 aseguradoras adherentes (BCI, Consorcio, Southbridge, Renta Nacional, HDI, Orsan, Reale, Mapfre, Sura y Zurich). **Requisito de ingreso: al menos 5 años en el mercado y prima entre UF 25.000 y UF 500.000 al año.** Es una señal de trayectoria. No publica ramos ni regiones.
- **Colegio de Corredores de Seguros de Chile** [T] (DF brandcorner): da formación para generales/vida y previsional. No informa certificación por ramo.
- **AACH:** agrupa aseguradoras, no corredores (no revisado a fondo).
- **Certificación por ramo:** **[NO EXISTE]** en Chile para corredores.
- **Aseguradoras de garantía y crédito vigentes [V, registro CMF]:** AVLA Seguros de Crédito y Garantía, Orsan Seguros de Crédito y Garantía, Solunion Chile, Coface Chile, Continental Crédito, CESCE Chile y Konsegur de Garantías y Crédito. Generales con caución: Liberty Mutual Surety Seguros Chile, AVLA Generales y Continental Generales. El **CTC** de cada corredora muestra cuánto coloca con cada una.
- **Aviación (sitios de los brokers) [T]:** Aon (https://www.aon.com/chile/productos-y-servicios/industria/aviacion), Gallagher (https://www.ajg.com/cl/industrias/aviacion-y-aeroespacio/), Howden (https://www.howdengroup.com/cl-es/individuales/aviacion).
- **Drones (JAC) [T]:** según un snippet de ChileAtiende (ficha 64817; la página devolvió 403), los RPAS comerciales operan solo con seguro aprobado por la JAC, con un mínimo de 2,5 UF por kg de peso máximo de despegue. **No hay ramo "drones" en el catálogo; el proxy es el 12 Casco aéreo**, que según la definición de la FECU de 2001 [V] incluye la RC de la aeronave.

---

## 7. Señales alternativas: legalidad y cacheo

| Señal | ¿Legal y cacheable? | Uso |
|---|---|---|
| CTR y CTC de la CMF (PJ) | **Sí**, dato público sin login | Base del puntaje |
| ISPRO de la CMF (PN y PJ) | Sí, pero con CAPTCHA: la descarga la hace un humano | Puntaje de personas naturales |
| Ficha CMF (región, comuna, inscripción, pólizas) | Sí | Filtros, territorio y antigüedad |
| Buscador de sanciones CMF | Sí | Filtro duro |
| Lista de socios de ACOSEG | Sí | Señal de trayectoria |
| Sitio web del corredor | Sí, respetando robots.txt y términos | Desempate o texto de "servicios". Es autodeclarado. |
| Reseñas de Google (Places API) | **No para un cache offline.** La política [V] (https://developers.google.com/maps/documentation/places/web-service/policies) permite guardar el place_id para siempre y lat/lng por 30 días, pero dice "Don't copy and save business names, addresses, or user reviews". Además exige atribución y enlace a Maps. | A lo más, mostrarlas en vivo; no van en el puntaje |
| Reseñas propias de la plataforma | Sí | Componente de servicio en una fase 2 |

---

## 8. Restricciones legales

### 8.1 Normas y pronunciamientos
- **Art. 57 DFL 251** [V, iura.cl]: el seguro se contrata directo con la aseguradora, por sus agentes de ventas o por "corredores de seguros independientes". Los corredores "deben asesorar a la persona que desea" asegurarse.
- **Art. 58 DFL 251** [V, SUSESO]: "A las personas que participen en la intermediación de seguros por cuenta de los corredores se les podrá exigir" los requisitos de los agentes de ventas, y los corredores "deberán llevar un registro de las personas que participen en la intermediación por su cuenta".
- **DS 1.055 de 2012, arts. 9 a 11** [V, iura.cl]: el corredor actúa "como intermediarios independientes" (art. 9), tiene obligaciones de asesoría e información (art. 10) y prohibiciones (art. 11: asumir otras obligaciones; modificar pólizas sin autorización escrita). **No encontré** una norma explícita que prohíba compartir la comisión con no inscritos.
- **Circular 2.123, sección V** [T, citada textual en el comentario]: "la promoción, publicidad u oferta de seguros, sólo podrá ser efectuada por entidades aseguradoras y corredores de seguros debidamente autorizados".
- **Dictamen CMF N° 4304 (07-02-2019)** [T]. Lo comenta L. Villablanca en la Revista de Derecho UdeC 245 (2019), https://revistas.udec.cl/index.php/revista_de_derecho/article/download/1066/1764/2044. Ante un portal que "muestra seguros" y redirige a la aseguradora, la CMF dijo que eso "podría corresponder a una actividad propia del corretaje o intermediación de seguros". La autora discrepa: si no hay contratación ni remuneración por contratación, sería publicidad.
- **ComparaOnline y otros [V, listado CMF]:** "COMPARA ONLINE CORREDORA DE SEGUROS SPA" (RUT 76.328.367), "COMPARAENCASA SPA", "SEGUROS FALABELLA CORREDORES LIMITADA" y "KLARE CORREDORA DE SEGUROS S.A." **están inscritas como corredoras.** Rankia no aparece en el registro.

### 8.2 Matriz de riesgo para la plataforma (análisis, no asesoría legal)
| Actividad | Riesgo | Razón |
|---|---|---|
| Ranking y recomendación de **corredores** con datos CMF y metodología pública | **Bajo** | No ofrece seguros; recomienda auxiliares inscritos y verificables. Rige la Ley del Consumidor: publicidad veraz y declarar quién paga. |
| **Suscripción plana** del corredor (visibilidad o recepción de solicitudes) | **Bajo-medio** | Es un pago por marketing, no ligado a contratos. Hay que **separar el ranking orgánico de lo pagado** y rotularlo. |
| Checklist educativo de qué seguros necesita la pyme (p. ej. "una licitación pide garantía de fiel cumplimiento") | **Medio** | "Asesorar" es propio del corredor (art. 57). Mantenerlo genérico, sin recomendar una póliza ni una aseguradora concreta. |
| Mostrar precios o pólizas, cotizar, comparar coberturas | **Alto** | Es lo que el Dictamen 4304 y la Circular 2.123 llaman "mostrar u ofrecer seguros". Requiere inscripción. |
| Cobro **por lead** | **Medio-alto** | Si depende de que se emita la póliza, se acerca a participar en la intermediación. |
| **Comisión compartida o % de la prima** | **Alto** | Calza con "participar en la intermediación por cuenta de los corredores" (art. 58). Expone a la plataforma, al corredor y a la aseguradora. |

**Ruta si se quiere cobrar por éxito:** inscribir a la empresa como corredora, como hizo ComparaOnline. Es factible: no hay capital mínimo, pero se necesita un apoderado con el examen aprobado, garantía desde 500 UF (o el 30% de la prima) y póliza de RC. **Validar con un abogado antes de cobrar cualquier cosa ligada a la venta.**

---

## 9. Puntaje propuesto (0–100) por corredor × seguro

### 9.1 Necesidad de la pyme → ramos CMF
| Seguro | Ramos | Nota |
|---|---|---|
| Carga | 17 (+18, 19 si importa o exporta) | directo |
| RC del transportista | 15 | **proxy**: no hay ramo "RC transportista" |
| Casco del vehículo / flota | 10 + 16 | directo |
| Drones (RC y casco, aprobados por la JAC) | 12 | **proxy débil**: mezcla aviación tripulada |
| Accidentes personales | 31 + 110 + 210 | directo |
| Garantía de fiel cumplimiento | 24 | directo |

### 9.2 Filtros duros (antes de puntuar)
1. Registro **vigente** en el listado CMF el día de la consulta. Las aseguradoras han sido multadas por operar con corredores cancelados.
2. **Pólizas de garantía y RC con vigencia que cubra hoy** (pestaña 89).
3. **Sin sanción de multa, suspensión o revocación en los últimos 24 meses** (buscador de sanciones, cruce por nombre o RUT). Una censura no excluye, pero resta puntos (ver C6).
4. Prima en los ramos del seguro **≥ M$ 20.000 en el último año** (umbral a calibrar). Bajo ese monto se lo trata como "no especialista".

### 9.3 Componentes
| # | Componente | Cálculo | Fuente | Peso |
|---|---|---|---|---|
| C1 | **Experiencia en el ramo** (volumen) | percentil nacional de log(prima del grupo) entre corredoras con prima > 0 | CTR (PJ) / ISPRO PRODRAMO (PN) | **30** |
| C2 | **Foco / especialización** | min(foco / 0,5; 1) × 25, con foco = prima del grupo / prima total | CTR | **25** |
| C3 | **Cercanía territorial** | misma región que la pyme = 15 · región contigua = 7 · otra = 0 | ficha (región/comuna) | **15** |
| C4 | **Acceso a aseguradoras del ramo** | n.º de compañías en el CTC (≥ 4 = máximo). En garantía, % de la prima colocada con aseguradoras de garantía o crédito (AVLA, Orsan, Solunion, Coface, Continental, Konsegur, Liberty Surety, CESCE, Contempora, etc.) | CTC | **15** |
| C5 | **Trayectoria y continuidad** | años desde la inscripción (≥ 10 = 6 pts) + prima > 0 en el grupo en los 2 años anteriores (CTR 2024 y 2023 = 4 pts) | ficha + CTR histórico | **10** |
| C6 | **Conducta** | 5 si no tiene sanciones en 5 años; 2 si tuvo una censura; 0 si tuvo otra sanción más antigua | buscador de sanciones | **5** |

- **Recomendación por seguro:** el corredor con mayor puntaje de su región, siempre que llegue a ≥ 50. Si nadie llega, se muestra el mejor nacional con la etiqueta "atiende a distancia".
- **Mismo corredor para varios seguros:** se permite solo si su puntaje es ≥ 50 en **cada** seguro. Si no, se recomienda uno por seguro.
- **Corredoras sin datos** (281 PJ con CTR vacío, y las PN mientras no se cargue el ISPRO): **no se puntúan**. Se listan aparte como "inscritas, sin datos públicos de producción".
- **Neutralidad comercial:** el pago de la suscripción **no entra en el puntaje**. Si el mejor no es suscriptor, se muestra igual, y se rotula como "suscriptor" a quien lo sea.

### 9.4 Explicación al usuario (plantilla)
> "Te recomendamos **Transportes y Corretaje de Seguros** para tu **seguro de carga** porque en 2025 intermedió **$412 millones en transporte de carga** (es el **70% de su cartera**), lleva **inscrita en la CMF desde 1993**, tiene **póliza de garantía y RC vigentes** y **no registra sanciones** de la CMF. *Fuente: CMF, FECU corredores dic-2025 y registro de auxiliares, consultado el 05-12-2026.*"

Para drones en Araucanía:
> "En tu región **no hay corredoras con experiencia en seguros aéreos** (0 con prima en casco aéreo en 2025). La más especializada del país es **Aviaplus** (97% de su cartera en aviación); atiende a distancia."

### 9.5 Riesgos del puntaje
- El volumen premia a los grandes (Marsh, JTC, Gallagher). Por eso el foco (C2) pesa 25 y C1 usa log y percentil.
- El dato es anual y con hasta 12 meses de rezago.
- El domicilio es el de la casa matriz; no captura sucursales.
- Los proxies de RC del transportista (15) y drones (12) son imperfectos. Hay que decirlo en la interfaz.
- La "calidad de servicio" real no está medida (no hay reclamos públicos). El puntaje mide **experiencia, foco y cumplimiento**, no satisfacción. Hay que decirlo así.
