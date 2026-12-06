# Investigación 7: modo AÉREO, delivery con drones en Chile

Fecha de corte: 2026-12-05. Toda afirmación lleva URL y, cuando existe, la norma. Lo que no se pudo confirmar está marcado **[NO CONFIRMADO]**.
No se repite lo ya conocido (DAN 151 Ed. 3 sobre soltar objetos y BVLOS, seguro JAC de 2,5 UF/kg, art. 158 y art. 185 del Código Aeronáutico), salvo para precisarlo.

---

## 0. Precisiones y correcciones a la investigación previa

1. **Art. 158 del Código Aeronáutico (verificado en LeyChile, versión 2026-01-19).** El tope de 5 UF/kg aplica a aeronaves de hasta 30.000 kg; sobre esa cifra baja a 3,75 UF/kg y a 2,5 UF/kg. Para un dron siempre rige 5 UF/kg de peso máximo de despegue. Fuente: Ley 18.916, `https://www.leychile.cl/Consulta/obtxml?opt=7&idNorma=30287` (texto oficial BCN).
2. **Art. 155 del Código Aeronáutico: responsabilidad objetiva.** Es clave para el delivery: "El explotador indemnizará los daños que se causen a las personas o cosas que se encuentren en la superficie, por el solo hecho de que emanen de la acción de una aeronave en vuelo, **o por cuanto de ella caiga o se desprenda**". Un paquete que cae genera responsabilidad sin necesidad de probar culpa. Las únicas exoneraciones están en el art. 156 (acto de autoridad, guerra, sabotaje, apoderamiento ilícito). Misma fuente.
3. **Art. 185 (verificado).** Además de la multa de 5 a 500 ingresos mínimos, puede haber amonestación, suspensión de permisos o licencias hasta por 3 años y cancelación definitiva. El procedimiento es el DAR 51, Reglamento del Procedimiento Infraccional Aeronáutico (`https://www.bcn.cl/leychile/navegar?idNorma=232861`). El art. 188 permite reclamar ante la justicia las multas sobre 20 ingresos mínimos.
4. **Carga aérea doméstica, art. 149 del Código Aeronáutico (verificado).** La pérdida, avería o retraso de mercadería se indemniza hasta **1 UF por kg de peso bruto**. El art. 150 permite pagar un recargo para que el transportista responda hasta el valor declarado.
5. **Borrador DAN 151 Ed. 4.** La investigación previa decía que solo permitiría carga fuera de áreas pobladas. Es correcto, pero bastante más restrictivo de lo que suena (ver §1.3): solo VLOS/EVLOS, corredores predeterminados, de día, sin pasar sobre personas **ni infraestructura**, sin mercancías peligrosas y con verificación en terreno de la DGAC.
6. **BVLOS.** La DGAC, en una presentación ante la CLAC (abril 2026), describe una "Habilitación BVLOS 2020" con alcance máximo de 5 km y 1.200 ft, exigencia de telemetría y aplicación caso a caso. Esto no contradice que la DAN 151 Ed. 3, que regula **áreas pobladas**, reserve el BVLOS a instituciones de servicio público (151.105(d), según `https://www.academiadronchile.cl/dan-151-norma-drones-areas-pobladas/`). En áreas no pobladas, el BVLOS se autoriza caso a caso. No revisé el texto de la enmienda de 2020 **[NO CONFIRMADO en texto primario]**. Fuente: CLAC GE61, `https://clac-lacac.org/wp-content/uploads/2026/04/GE61-Pr02.pdf`.

---

## 1. Camino regulatorio realista para una startup de delivery con drones (hoy, dic-2026)

### 1.1 Marco vigente

| Pieza | Qué es | Fuente |
|---|---|---|
| DAN 151 Ed. 3 | Operaciones RPAS **sobre áreas pobladas**. Res. N° 04/3/0089/1033 del 27-may-2024 | `https://www.academiadronchile.cl/dan-151-norma-drones-areas-pobladas/`; vLex Res. 1033 `https://vlex.cl/vid/resolucion-num-1033-exenta-1073913272` |
| DAN 91 (Reglas del Aire), 91.102 | Rige fuera de áreas pobladas. Modificada por Res. 04/3/0120/1357 (DO 12-mar-2025) | `https://www.diariooficial.interior.gob.cl/publicaciones/2025/03/12/44097/01/2618390.pdf` |
| DAN 119 | Certificado de Operador Aéreo (AOC), obligatorio para trabajo aéreo comercial | `https://www.chileatiende.gob.cl/fichas/4484/1/pdf` |
| DAN 137 (Trabajos Aéreos) | Exige credencial DAN 151 a todo operador RPAS (Res. 04/3/0108/1251, DO 05-mar-2025) | `https://www.diariooficial.interior.gob.cl/publicaciones/2025/03/05/44091/01/2616296.pdf` |
| Borrador DAN 151 Ed. 4 ("ED 4 / ABR 2026") | En consulta, **no vigente** a nov-2026 | PDF DGAC `https://www.dgac.gob.cl/wp-content/uploads/2026/04/DAN-151-ED4-24MAR2026-Opinin.pdf`; estado: `https://www.unmannedairspace.info/uncategorized/chile-is-strengthening-drone-oversight-can-enforcement-keep-pace/` (10-nov-2026: "aún no ha sido adoptado") |

**Sin AOC no hay negocio.** Desde enero de 2021 la DGAC prohíbe las operaciones comerciales de empresas de drones sin AOC y dejó de dar autorizaciones caso a caso a quienes no lo tienen (`https://portalinnova.cl/dgac-prohibe-las-operaciones-comerciales-a-empresas-de-drones-que-no-cuenten-con-certificacion-de-operador-aereo/`, 13-ene-2021). La primera empresa de drones con AOC fue Ecodrones, en agosto de 2020 (misma fuente).

### 1.2 Los pasos (con norma)

1. **Constituir la empresa y obtener el AOC** (DAN 119 + DAN 137). El trámite empieza en línea con una carta de intención. Luego viene una reunión con la DGAC en la que la empresa expone el proyecto, la DGAC pide más documentos por etapas y al final autoriza por resolución y emite el certificado (ChileAtiende ficha 4484, actualizada el 16-mar-2026, `https://www.chileatiende.gob.cl/fichas/4484/1/pdf`). Para RPAS, el AOC exige Manual de Operaciones, matriz de riesgos y Gerente de Operaciones (DAN 151 Ed. 4 borrador, 151.101(c)-(e)). Un académico citado por Emol agrega el sistema de gestión de seguridad operacional (`https://www.emol.com/noticias/Economia/2026/09/09/1210930/drones-delivery-chile.html`). Todo trabajo aéreo nuevo debe pasar una "fase de demostración en terreno, ante la DGAC" (151.101(e) del borrador).
   - **Costo:** está en las "tasas y derechos aeronáuticos (artículo N° 43)" de la DGAC y se reajusta cada trimestre (ficha 4484). **[NO CONFIRMADO: monto en pesos]**. No logré obtener la tabla vigente del DAR 50 desde dgac.gob.cl, que es una SPA.
   - **Plazo:** no hay plazo oficial publicado **[NO CONFIRMADO]**.
2. **Registrar cada dron en la DGAC** (Subdepartamento Aeronavegabilidad). Se presenta una solicitud con huella o FEA y se informan fabricante, marca, modelo, número de serie y MTOW (DAN 151 cap. C, 151.201–151.205; texto del borrador Ed. 4, igual en lo sustantivo a Ed. 3 según la guía de academiadronchile). Se puede registrar a nombre del arrendatario o comodatario (151.201).
3. **Obtener la credencial de operador RPA para cada piloto.** Requisitos: 18 años, 30 h teóricas y 5 h prácticas en una empresa con AOC/CEO que tenga programa de capacitación aprobado, examen escrito con 75% mínimo, solicitud en SIPA (`https://sipa.dgac.gob.cl/`) y pago de la tasa DAR 50. Vigencia: **36 meses**. Las habilitaciones adicionales **VNOC, BVLOS, CARGA y FPV** requieren cada una un programa aprobado por la DGAC (borrador Ed. 4, 151.303 y 151.307). La plazo de 36 meses también aparece como vigente desde 2024 en la presentación DGAC/CLAC.
4. **Contratar un seguro de RC a terceros y obtener su aprobación en la JAC.** La póliza debe ser de aviación e identificar cada RPAS (asegurado, tipo de responsabilidad, monto, MTOW, año, marca, modelo, zona, vigencia y N° de registro DGAC). El trámite es **gratis**, tarda en promedio **3 días hábiles** y la resolución se envía al operador y a la DGAC. Vigencia: la de la póliza; si la póliza vence, la operación queda suspendida (ChileAtiende ficha 64817, actualizada el 10-abr-2025, `https://www.chileatiende.gob.cl/fichas/64817/1/pdf`; correo segurosjac@jac.gob.cl). La JAC pasó a tramitación digital, con transición hasta el 1-mar-2026, según `https://aerotest.cl/blog/test/seguro-para-drones-en-chile-lo-que-exige-la-dgac-para-tu-aoc-o-ceo` (fuente secundaria). Con AOC se presenta la **resolución JAC**; con CEO basta la **póliza** (151.101(a)(3)).
5. **Pedir autorización de operación en SIGO para cada zona y período.** Se adjuntan el registro, las credenciales, la resolución JAC, un KML/KMZ del polígono, la carta del mandante (vigencia máxima de un año) y los permisos del administrador si hay espacios de uso especial o áreas silvestres protegidas. Validez: **hasta 90 días** en el borrador Ed. 4 (151.101(b)); la presentación DGAC/CLAC habla de "Autorización 6 meses" para la norma de 2024. **Soltar o descargar objetos requiere autorización DGAC** (151.103(g)(9)).
6. **Para hacer delivery hay que pedir uno de los procedimientos especiales:**
   - **a) Operación Experimental RPAS** (borrador Ed. 4, 151.105(h)). Exige AOC vigente y se autoriza caso a caso con enfoque de riesgo, **solo en áreas no pobladas** y en un polígono definido. Dura **6 meses, renovable hasta 4 veces**, con informe semestral a la DGAC y fase demostrativa previa. Los procedimientos y productos resultantes "deberán ser de carácter público". Si madura, puede convertirse en un "nuevo trabajo aéreo" reconocido. El borrador menciona que **ya existen** autorizaciones experimentales aprobadas antes de su entrada en vigencia (151.105(h)(8)): hoy la DGAC ya las otorga.
   - **b) Carga externa / transporte de carga** (borrador Ed. 4, 151.105(c)). Ver §1.3.
   - **c) BVLOS** (borrador Ed. 4, 151.105(b)). Solo en áreas no pobladas (faenas mineras, agrícolas y otras de interés nacional, evaluadas caso a caso), de día y con meteorología visual, **máximo 10 km** entre piloto y dron. Exige dron certificado BVLOS por el fabricante, Remote ID, enlaces redundantes, procedimiento acotado geográficamente y **renovable cada 6 meses**, certificado de capacitación BVLOS, matriz de riesgos y demostración.
   - **d) Operación automática con dock** (151.105(d)). Solo en áreas no pobladas y **sin BVLOS** (xii), con geocercas, terminación de vuelo y registro de telemetría.
7. **Revisar permisos complementarios** (borrador Ed. 4, 151.103(g) y 151.107). No se puede volar a menos de 3 NM de un aeródromo sin autorización de su jefe, a menos de 10 km de la frontera sin autorización de DIFROL, en zonas prohibidas o restringidas de la AIP/NOTAM, en áreas silvestres protegidas (ASPE) sin permiso del administrador, sobre recintos militares o cárceles (art. 82 del Código Aeronáutico), ni sobre incendios combatidos con aeronaves tripuladas. Además se deben cumplir los requisitos "tributario, municipal, sanitario, medioambiental ... o de seguros" de otros organismos (151.103(g)(17)(iv)). Para transportar medicamentos habría que revisar la normativa sanitaria (ISP/SEREMI), que no investigué **[NO CONFIRMADO]**.

### 1.3 Qué SÍ y qué NO se puede hacer hoy

| Hoy (Ed. 3 vigente + práctica DGAC) | Fuente |
|---|---|
| **SÍ:** operación experimental de delivery autorizada caso a caso, en rutas acotadas y rurales. Caso: Walmart Chile + Osiris Experience en Laja (sep-2026) | Emol 08-sep-2026 (abajo) |
| **SÍ:** BVLOS en áreas no pobladas, caso a caso (faenas) | CLAC/DGAC 2026; borrador Ed. 4 |
| **NO:** delivery urbano masivo. En área poblada solo VLOS, máx. 400 ft, paracaídas, sin ala fija; BVLOS reservado a servicio público | Borrador Ed. 4 151.103(i); Ed. 3 151.105(d) |
| **NO:** volar sobre personas o infraestructura con carga (borrador Ed. 4) | 151.105(c)(1) |
| **NO:** mercancías peligrosas, personas ni animales | 151.105(c)(4) y (15) |

Requisitos del procedimiento de **carga externa** del borrador Ed. 4 (151.105(c)): fuera de áreas pobladas; VLOS o EVLOS (hasta 1.500 m con un máximo de 2 observadores con credencial, solo en áreas no pobladas, 151.103(f)(2)); corredores predeterminados autorizados por el propietario y la DGAC; vuelo diurno con meteorología visual; procedimiento de "Carga Externa Fuera de Áreas Pobladas"; capacitación de los operadores; RPA y sistema de carga aprobados por el fabricante; matriz de riesgos; verificación en terreno; respetar límites de peso y centro de gravedad; **liberación de emergencia**, aunque la carga debe ir asegurada contra liberación involuntaria; carga y descarga en zonas señalizadas y sin público; inspección previa. Las clases de combinación de carga A, B y C están en el Apéndice F. El Apéndice G clasifica la severidad por energía de impacto (S1–S5, S5 > 250 J); **S4 y S5 no pueden operar sobre áreas pobladas**.

### 1.4 Estado del borrador DAN 151 Ed. 4

- El PDF de la DGAC está fechado "ED 4 / ABR 2026", con archivo de 24-mar-2026 y la etiqueta "Opinión" (consulta): `https://www.dgac.gob.cl/wp-content/uploads/2026/04/DAN-151-ED4-24MAR2026-Opinin.pdf`.
- Al 10-nov-2026 seguía **sin adoptarse** (`https://www.unmannedairspace.info/uncategorized/chile-is-strengthening-drone-oversight-can-enforcement-keep-pace/`). Al oct-2026 seguía "no vigente" según `https://www.academiadronchile.cl/dan-151-norma-drones-areas-pobladas/`.
- **Fecha esperada de entrada en vigencia y plazo de la consulta: [NO CONFIRMADO]**. No encontré resolución aprobatoria ni calendario oficial. El borrador da 6 meses para adecuar las autorizaciones experimentales vigentes una vez que entre en vigor.
- Cambio de alcance: la Ed. 3 cubre "áreas pobladas"; la Ed. 4 se aplica "en áreas pobladas o no pobladas" (151.003(a)), es decir, unifica el régimen.

### 1.5 Casos concretos de delivery o carga con drones en Chile

| Fecha | Caso | Autorización | Fuente |
|---|---|---|---|
| Sep-2026 | **Walmart Chile (Líder Los Ángeles) + Osiris Experience SpA**: primer vuelo experimental de delivery en **Laja (Biobío)**. Despegue desde una estación a unos 5 km al sur de Laja, ~10 familias, 3 semanas, vuelos 2 días por semana, "cargas limitadas" y "rutas previamente evaluadas" | "Autorización de la DGAC para este vuelo experimental" (tipo exacto no informado) | `https://www.emol.com/noticias/Economia/2026/09/08/1210842/drones-delivery-chile-supermercados.html`; `https://www.emol.com/noticias/Economia/2026/09/09/1210930/drones-delivery-chile.html` |
| Mar-2026 | **Osiris Experience SpA figura con AOC N° 1793** (base Concepción) en el listado DGAC de empresas RPAS con AOC habilitadas para capacitar | — | `https://www.dgac.gob.cl/wp-content/uploads/2026/03/LISTADO-EMPRESAS-RPAS-CON-AOC-CAPACITACION-02MAR26-ACT.pdf` |
| Antes de 2026 | Osiris entregó medicamentos con un dron adaptado a un vecino de zona rural, como prueba inicial. Financiamiento: US$50 mil de ángeles + US$150 mil de Fusen Fund. Meta: entrega en <15 min a <US$1 | No informada | Emol 09-sep-2026 |
| Abr-2020 | **Municipalidad de Zapallar**: entrega de medicamentos, mascarillas y alcohol gel a adultos mayores de sectores rurales (La Hacienda, El Blanquillo) con un DJI Matrice 210 RTK, operado por Emergencia y Protección Civil municipal | **[NO CONFIRMADO]** | `https://www.t13.cl/noticia/nacional/zapallar-dron-medicamentos-adultos-mayores-medicamentos-16-04-2020`; `https://www.mediabanco.com/municipalidad-de-zapallar-entregara-mediante-dron-medicamentos-e-insumos-de-proteccion-personal-a-familias-rurales-de-la-comuna/`; WEF `https://www.weforum.org/stories/2020/04/drone-chile-covid19/` |

**No encontré** casos verificables de delivery o carga con drones en Chile en farmacias, correo (Correos de Chile), salmonicultura, hospitales (traslado de muestras) ni minería (transporte de carga). En minería y salmonicultura los usos documentados son inspección y percepción remota **[NO CONFIRMADO: carga]**. Fuentes revisadas: `https://www.df.cl/df-lab/transformacion-digital/aumenta-penetracion-de-drones-en-industrias`, `https://portalinnova.cl/centro-espacial-nacional-y-saf-participan-en-uno-de-los-mayores-encuentros-acuicolas-del-mundo/`.

---

## 2. AOC / certificado de operador para trabajo aéreo con drones

- **Base normativa:** DAN 119 (AOC) y DAN 137 (Trabajos Aéreos, 137.403(f): todo operador RPAS debe tener credencial DAN 151), en Res. 04/3/0108/1251, DO 05-mar-2025 (`https://www.diariooficial.interior.gob.cl/publicaciones/2025/03/05/44091/01/2616296.pdf`).
- **Tres figuras** (borrador Ed. 4, 151.003 y definiciones):
  - **AOC:** para fines comerciales o de lucro (DAN 119).
  - **CEO (Certificado Especial de Operación):** sin fines de lucro, con fines profesionales o de investigación patrocinada por instituciones de educación superior; se otorga caso a caso y por un período determinado (DAR 06 y DAN 137).
  - **AEO:** para organismos del Estado.
- **Proceso:** carta de intención en línea, reunión con la DGAC, entrega escalonada de documentos, resolución y certificado, pago de la tasa y aviso de la DGAC a aeropuertos y aeródromos (ChileAtiende 4484). Para RPAS hay que sumar Manual de Operaciones con matriz de riesgos (151.101(c)), Especificaciones Operativas por cada RPAS (151.103(a)(6)) y demostración en terreno por cada trabajo nuevo (151.101(e)).
- **Costo:** tasa del art. 43 del reglamento de tasas y derechos aeronáuticos (DAR 50), reajustada cada trimestre (ChileAtiende 4484 y 4476). **Montos en pesos de AOC, credencial y registro: [NO CONFIRMADO]**. No aparecieron en fuentes accesibles y el sitio dgac.gob.cl no expone la tabla en HTML estático.
- **Plazo:** **[NO CONFIRMADO]**. Para licencias aeronáuticas ChileAtiende indica un mes, pero ese plazo no aplica al AOC (ficha 4476, `https://www.chileatiende.gob.cl/fichas/4476/1/pdf`).
- **Cuántos AOC RPAS hay:**
  - Listado DGAC de marzo de 2024: **302 empresas RPAS con AOC** y 6 instituciones con CEO (`https://www.dgac.gob.cl/wp-content/uploads/2024/03/ListadoRPA.pdf`, conteo propio de filas).
  - Listado DGAC de 02-mar-2026: **~192 empresas con AOC habilitadas para capacitar operadores** (`https://www.dgac.gob.cl/wp-content/uploads/2026/03/LISTADO-EMPRESAS-RPAS-CON-AOC-CAPACITACION-02MAR26-ACT.pdf`, conteo propio).
  - Los números de AOC de RPAS van al menos de ~1.400 a 2.075: Formation Environmental obtuvo el AOC N° 2075 en ene-2026 (`https://www.reporteminero.cl/noticia/noticias/2026/01/drones-certificados-chile-dan-151-dan-91-operaciones-criticas-mineria-agricultura-medio-ambiente`). Esto sugiere varios cientos de AOC RPAS emitidos, pero **no es un conteo oficial**.

---

## 3. Seguros para drones en Chile

### 3.1 Obligatorio vs recomendable

| Seguro | ¿Obligatorio? | Norma o fuente | Quién lo ofrece (verificado en web) | Precio publicado |
|---|---|---|---|---|
| **RC a terceros en superficie** (aviación), aprobada por la JAC | **Sí**, para uso comercial | ChileAtiende 64817; DAN 151 151.101(a)(3); Código Aeronáutico art. 155 y 158 | Manquilef Seguros (`https://www.manquilefseguros.cl/empresas/seguro-responsabilidad-civil-para-drones/`); Gennoa (`https://gennoa.cl/seguro-para-drones/`), que incluye la gestión ante la JAC; MonteAndino (`https://www.monteandino.cl/seguro-empresas/seguro-de-responsabilidad-civil-drones/`); Baldrich Seguros y MEC Seguros tienen páginas de RC drones, pero no pude leerlas (errores de certificado o conexión) **[NO CONFIRMADO]** | **Manquilef (prima anual neta):** hasta 5 kg, UF 5,00 / 7,50 / 10,50 (límites de UF 1.000 a 5.000; el Plan 1 tiene deducible del 10%, mínimo UF 25); de 5 a 10 kg, UF 9,00 / 12,00; más de 10 kg o flotas de 10+, cotización. **Gennoa:** "desde UF 8,50 + IVA" |
| **Casco** (daño propio del dron, robo con violencia) | No | — | Gennoa ofrece casco "sujeto al valor comercial" y a evaluación de la compañía. Howden Chile ofrece casco "todo riesgo" y RC para aviación general e incluye "sistemas aéreos no tripulados (UAS)" entre los riesgos que cubre (`https://www.howdengroup.com/cl-es/industry/logistics/aviation`) | No publicado |
| **Carga transportada** (mercadería en el dron) | No | Para carga aérea tradicional, art. 149 del Código Aeronáutico | **[NO CONFIRMADO]**: no encontré ningún producto chileno específico para carga transportada por dron. Es una brecha real del mercado | — |
| **Accidentes personales del piloto** | No (salvo obligaciones laborales generales) | — | Howden Chile lista "accidentes personales o pérdida de licencia" en su oferta de aviación, sin detallar si aplica a pilotos RPAS. Gennoa tiene un menú "AP y RC Personas" sin detalle | No publicado |
| **Ciberseguro / pérdida de datos** (enlace C2, hackeo, privacidad) | No | La DGAC exige seguridad "física como cibernética" de la estación de pilotaje (definición RPS, borrador Ed. 4) | **[NO CONFIRMADO]**: no encontré pólizas ciber específicas para drones en Chile | — |

**Advertencias sobre fuentes comerciales:**
- MonteAndino habla de una "cobertura mínima exigida de USD 10.000". Eso **no coincide** con la regla oficial de 2,5 UF/kg MTOW de la JAC (ChileAtiende 64817), así que es mejor no repetirlo.
- Algunas corredoras dicen que el seguro es obligatorio para todo dron de más de 250 g. Según ChileAtiende, los RPAS no comerciales "actualmente están exentos" de acreditar seguro.

**Cálculo útil para la demo:** un dron de delivery de 25 kg MTOW necesita un mínimo JAC de 2,5 × 25 = **62,5 UF**, y su responsabilidad legal tiene un tope de 5 × 25 = **125 UF** por accidente (art. 158). Las pólizas comerciales publicadas, con límites de UF 1.000 a 5.000, superan ambos valores con holgura.

### 3.2 ¿Corredores especializados en aviación o drones en Chile?

- **Howden (Chile):** equipo de aviación general que menciona explícitamente UAS. Fuente arriba.
- **Arthur J. Gallagher Chile:** tiene una página de "aviación y aeroespacio" (`https://www.ajg.com/cl/industrias/aviacion-y-aeroespacio/`), pero su contenido no cargó **[NO CONFIRMADO: drones]**.
- **Gennoa, Manquilef, MonteAndino:** corredoras o agencias generalistas con producto de RC para drones. Ninguna página nombra a la aseguradora que emite la póliza **[NO CONFIRMADO]**.
- Ni la JAC ni la CMF publican un listado de aseguradoras con pólizas RPAS aprobadas, al menos que yo haya encontrado **[NO CONFIRMADO]**.

---

## 4. Incidentes reales en Chile (2018–2026)

| Fecha | Hecho | Monto / sanción | Fuente |
|---|---|---|---|
| 23-ene-2021 | Un dron DJI Mavic Air 2 impactó un **helicóptero de la Armada** en vuelo sobre Santo Domingo (Valparaíso), rompió el parabrisas y causó lesiones de mediana gravedad a un tripulante, que fue trasladado al Hospital Naval. **No se identificó al operador**, porque el dron no estaba registrado | Sin sanción conocida | `https://www.biobiochile.cl/noticias/nacional/region-de-valparaiso/2021/01/23/accidente-aereo-drone-impacta-a-helicoptero-de-la-armada-en-pleno-vuelo-e-hiere-a-tripulante.shtml`; `https://ainonline.com/aviation-news/general-aviation/2021-01-25/drone-injures-helicopter-crewmember` |
| Feb-2023 | CONAF denunció ante la DGAC a un diputado por usar un dron durante un incendio forestal en el Maule y calificó la acción de "temeraria e ilegal" | Resultado de la denuncia **[NO CONFIRMADO]** | `https://www.elmostrador.cl/noticias/2023/02/22/conaf-denuncia-a-diputado-pulgar-ante-la-dgac-por-utilizar-dron-durante-incendio-forestal-en-el-maule/` |
| Ene-2026 | Incendio en **Quillón (Ñuble)**: se suspendieron las labores aéreas por **más de una hora** por drones sobre el sector Queime mientras las aeronaves lanzaban agua. La nota dice "miércoles 23 de enero", fecha que no calza con el calendario 2026. La DGAC reiteró la prohibición el 22-ene-2026 (DAN 91.102 y DAN 151.103) | Sin sanción informada | `https://radionuevomundo.cl/2026/01/drones-en-emergencias-forestales-un-riesgo-que-puede-costar-vidas/`; `https://www.cnnchile.com/pais/dgac-recuerda-prohibicion-volar-drones-en-zonas-donde-operen-aeronaves-que-combaten-incendios-forestales/` |
| Jul-2025 / ago-2026 | **Fiscalización:** la DGAC adjudicó a UAV LATAM Chile SpA dos sistemas portátiles de detección de drones por CLP 19,29 millones (jul-2025). El 14-ago-2026 hizo una inspección conjunta con la PDI en el aeródromo Tobalaba | — | `https://www.unmannedairspace.info/uncategorized/chile-is-strengthening-drone-oversight-can-enforcement-keep-pace/` |

**No encontré:**
- Caídas de drones sobre personas en Chile.
- Multas DGAC concretas a operadores de drones con monto. Solo hay prensa genérica que habla de "desde $500 mil" (`https://www.encancha.cl/enlahora/nacional/2023/08/19/ley-de-drones-cuales-son-las-multas/`, fuente secundaria; el rango legal es el del art. 185).
- Cierres del aeropuerto de Santiago por drones. Los cierres registrados fueron por aves.
- Demandas civiles chilenas por daños de drones.

Todo lo anterior queda **[NO CONFIRMADO / sin casos públicos encontrados]**.

---

## 5. Métricas

| Métrica | Valor | Fuente (calidad) |
|---|---|---|
| **Operaciones RPAS autorizadas por la DGAC** | 1.098 (2022), 1.372 (2023), 2.056 (2024) y **4.017 (2025)**. Crecimiento de +95% en el último año y promedio anual de 57% | Presentación DGAC ante la CLAC/LACAC, abr-2026, `https://clac-lacac.org/wp-content/uploads/2026/04/GE61-Pr02.pdf` (alta, oficial) |
| **Dónde se vuela** | 80–85% de las operaciones en **áreas no pobladas** (minería, energía, agricultura) | Misma fuente (alta) |
| **Empresas RPAS con AOC** | **302** (más 6 CEO) a mar-2024 | Listado DGAC `https://www.dgac.gob.cl/wp-content/uploads/2024/03/ListadoRPA.pdf` (alta; conteo propio) |
| **Empresas con AOC habilitadas para capacitar** | **~192** a mar-2026 | Listado DGAC 02-mar-2026 (alta; conteo propio) |
| Drones inscritos y credenciales (histórico) | 1.664 drones inscritos desde 2015 y **3.263 credenciales** en 5 años (a may-2021). 98 drones registrados en 2015 y 280 en lo que iba de 2021 | DF 26-may-2021, cifras atribuidas a la DGAC, `https://www.df.cl/df-lab/transformacion-digital/aumenta-penetracion-de-drones-en-industrias` (media, antigua) |
| Cifra actual de drones registrados y credenciales | **[NO CONFIRMADO]**. No hay cifra pública 2024–2026; habría que pedirla por Ley de Transparencia | — |
| Tamaño del mercado | Chile, drones comerciales: USD 79,94 M (2025). LatAm, UAV pequeños: USD 300 M (2025). Tecnología de drones LatAm: USD 2,3 mil M (2025) | Deep Market Insights, Mordor e IMARC (**baja**: consultoras sin metodología pública; las cifras no son comparables). **No usar en la demo** |
| **Zipline** | >2 millones de entregas comerciales (ene-2026); **>2,5 millones** (14-jul-2026), un millón de ellas en el último año; >135 M millas autónomas | `https://www.zipline.com/newsroom/zipline-surpasses-2-million-deliveries-raises-more-than-600m-to-power-next-phase-of-growth-and-expands-operations-to-houston-and-phoenix`; `https://www.zipline.com/newsroom/zipline-accelerates-u-s-growth-with-13x-marketplace-expansion-new-leadership-hires-and-launches-in-austin-and-cleveland` (alta, fuente de la empresa) |
| **Wing** | **>750.000 entregas a domicilio** y >2 M de clientes en su área de servicio (mar-2026). Expansión a 150 tiendas Walmart más (ene-2026) | `https://wing.com/news/wing-drone-delivery-bay-area`; `https://wing.com/news/wing-walmart-expand-drone-delivery-coast-to-coast` (alta, empresa) |
| **Walmart (EE. UU.)** | >1 millón de entregas con drones | Citado en Emol 08-sep-2026 (media) |
| **Manna** | >250.000 entregas a ene-2026 (Irlanda). Luego **suspendió** su operación en Irlanda por rechazos de permisos de planificación y falta de avance regulatorio. >300.000 acumuladas, con expansión a EE. UU. | `https://www.irishtimes.com/business/2026/01/28/manna-passes-drone-delivery-milestone`; `https://www.irishexaminer.com/business/companies/arid-41865786.html` (alta, prensa) |

Lección de Manna para el pitch: **la regulación local y los permisos de suelo (dónde aterrizar) pueden frenar incluso a un operador maduro**.

---

## 6. Carga aérea convencional para pymes (breve)

- **¿Tiene sentido incluirla?** Sí, como **módulo secundario de seguros**, no de permisos: la pyme que despacha en avión no necesita un AOC. Lo relevante es:
  - Envíos **nacionales** (Isla de Pascua, Juan Fernández, Aysén, Magallanes): el transportista responde hasta **1 UF/kg** (art. 149 del Código Aeronáutico), salvo que se declare valor y se pague recargo (art. 150). Para mercadería de alto valor por kg (repuestos, electrónica, fármacos), el límite legal queda muy corto y conviene un **seguro de transporte de carga** propio.
  - Envíos **internacionales**: rige el **Convenio de Montreal 1999**, promulgado en Chile por D.S. N° 56/2009 RREE y vigente desde el 18-may-2009 (`https://www.bcn.cl/leychile/navegar?idNorma=1002415`; OACI `https://www.icao.int/sites/default/files/secretariat/legal/Status%20of%20individual%20States/chile_es.pdf`). El límite para carga es **26 DEG/kg desde el 28-dic-2024** (antes 22) (OACI `https://www.icao.int/sites/default/files/secretariat/legal/LEB%20Treaty%20Collection%20Documents/2024_Revised_Limits_of_Liability_Under_the_Montreal_Convention_of_1999_en.pdf`). El Ministerio de Transportes dicta resoluciones para aplicar los reajustes (p. ej., la Res. exenta 1.641 de 2024, citada en búsqueda) **[NO CONFIRMADO en texto primario]**.
- **Tarifas a zonas extremas:** no encontré tarifas oficiales por kg. Hay reclamos de Rapa Nui por precios de carga aérea en una nota sin fecha (`https://www.elciudadano.com/?p=761420`) **[NO CONFIRMADO]**.
- **Recomendación:** en la demo, mencionarla en una línea ("si despachas por avión, el transportista responde solo hasta 1 UF/kg en Chile o 26 DEG/kg internacional; asegura la carga") y no dedicarle más.

---

## 7. Competencia: quién guía hoy a operadores de drones en permisos y seguros

| Actor | Qué hace | ¿Recomienda corredor por tipo de seguro? | Fuente |
|---|---|---|---|
| **Simplo** (simplo.cl) | Plataforma para pymes chilenas con calculadoras, plantillas y fichas de permisos (incluye la ficha JAC de RPAS, actualizada el 3-sep-2026) y un servicio pagado de gestión de permisos con revisión humana | No | `https://simplo.cl/permisos/aprobacion-seguros-aereos-drones-rpas/` (**competidor más cercano** al asistente) |
| **Aerotest** (aerotest.cl) | Preparación del examen DGAC, guías de DAN 151/91 y de seguros para AOC/CEO. Cursos de $9.000 a $29.900. Aclara que no es aseguradora | No | `https://aerotest.cl/blog/test/seguro-para-drones-en-chile-lo-que-exige-la-dgac-para-tu-aoc-o-ceo` |
| **Academia de Drones de Chile** | Escuela con guías de DAN 151 y de seguros | No (no nombra corredores) | `https://www.academiadronchile.cl/guia-completa-sobre-seguros-para-drones-en-chile/` |
| **aereo.cl** | Guías "DAN 91 vs DAN 151" | No verificado (falló el certificado) | `https://aereo.cl/guias/dan-91-vs-dan-151/` **[NO CONFIRMADO]** |
| **~192 empresas con AOC que capacitan** | Escuelas o operadores que suelen asesorar en el AOC | — | Listado DGAC mar-2026 |
| **Corredoras** (Gennoa, Manquilef, MonteAndino, Howden) | Venden RC de drones; Gennoa gestiona la aprobación JAC | Solo sus propios productos | Ver §3 |

**Brecha:** nadie integra en un solo flujo el permiso (DGAC/JAC), la matriz de seguros obligatorios y recomendables y la comparación de corredores por tipo de seguro. Tampoco hay producto visible de **seguro de carga transportada por dron**.

---

## 8. Veredicto para la demo

**Qué se puede decir sin mentir:**
- "En Chile, el delivery con drones **hoy es experimental**: lo autoriza la DGAC caso a caso, en rutas rurales evaluadas y a empresas con AOC. Ya ocurrió en Laja (Biobío) en sep-2026."
- "El borrador DAN 151 Ed. 4 (abr-2026) abriría la carga **solo fuera de áreas pobladas**, a la vista (VLOS/EVLOS), por corredores definidos y de día. A dic-2026 **no está vigente**."
- "Para volar comercialmente necesitas cinco cosas: AOC, registro del dron, credencial de piloto, seguro RC aprobado por la JAC y autorización por zona en SIGO. Para delivery, además, un procedimiento experimental o de carga."
- "El seguro obligatorio cuesta desde unas UF 5–10,5 al año para un dron de menos de 5 kg (precio publicado por Manquilef). El seguro de la carga transportada no tiene producto visible en Chile: hay que armarlo con un corredor."
- "Si un paquete cae, responde el explotador aunque no tenga culpa (art. 155 del Código Aeronáutico), con tope de 5 UF por kg del dron (art. 158)."

**Qué NO decir:**
- Que el delivery urbano con drones es legal.
- Que la Ed. 4 está vigente o tiene fecha.
- Que existen pilotos con farmacias, Correos u hospitales en Chile.
- Cifras actuales de drones registrados.
- Que hay "USD 10.000 de mínimo" de seguro.
- Tamaños de mercado de consultoras como si fueran datos duros.
- Nombres de personas.

**Puesta en escena sugerida (eje territorial):**
- Persona: startup de drones que quiere repartir en una **comuna rural del Biobío o Ñuble**, donde está el caso real de Laja y donde hubo interferencia de drones en incendios.
- El asistente responde con un semáforo: **verde** para inspección o faena en zona no poblada, **amarillo** para delivery experimental rural y **rojo** para delivery urbano.
- Luego entrega el checklist de 5–7 pasos con norma y la matriz de seguros (obligatorio vs recomendable), con el cálculo del mínimo JAC según el MTOW del dron.
