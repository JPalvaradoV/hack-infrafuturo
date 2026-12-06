# Investigación 6: logística terrestre en Chile (permisos, seguros, casos, métricas, competencia)

Fecha de la investigación: 2026-12-05. Fuentes: búsqueda web y lectura de páginas (WebSearch/WebFetch). No se usó Firecrawl.
Convención: **[CONFIRMADO]** = leí el texto de la norma o de la fuente primaria. **[SECUNDARIA]** = lo dice un medio o un gremio, sin fuente primaria leída. **[NO CONFIRMADO]** = no lo pude verificar; no usar en la demo como hecho.

---

## 0. Correcciones y precisiones a la investigación previa

| Tema | Lo que se dijo antes | Precisión |
|---|---|---|
| "No hay registro nacional obligatorio de carga" | Se mantiene para **transportistas** (personas o empresas). | Sí existe un registro obligatorio de **remolques y semirremolques** de 3.860 kg o más de peso bruto, en el Registro Civil (Ley 19.872 de 2003). Sin el certificado de inscripción no se puede hacer la revisión técnica. Multa: 1 a 8 UTM al propietario y 1 a 2 UTM al conductor que no lo porte. [CONFIRMADO] https://chile.justia.com/nacionales/leyes/ley-n-19-872/gdoc . Un proyecto de "Sistema Nacional de Transportes de Carga por Carretera" con registro obligatorio de transportistas (Boletín 13.125-15, 2019) no tiene estado final confirmado [NO CONFIRMADO] https://www.diarioconstitucional.cl/2019/12/30/presentan-proyecto-que-busca-crear-el-sistema-nacional-de-transportes-de-carga-por-carretera/ |
| Documentación de la carga | No se mencionó. | **Todo traslado de bienes en un vehículo de carga debe ir con factura o guía de despacho** (art. 97 N°17 del Código Tributario y Ley de IVA). El SII hace controles carreteros (Res. Ex. SII N°110, 02-12-2024), y la multa del art. 109 va de 1% a 100% de 1 UTA, o hasta el triple del impuesto eludido. [CONFIRMADO] https://www.sii.cl/noticias/2024/021224noti02smn.htm |

---

## 1. Delivery de última milla (moto, bici, auto, courier pyme, dark stores)

### 1.1 Ley 21.431 (plataformas digitales de servicios): qué exige y a quién
Texto leído en el Diario Oficial del 11-03-2022 (vigente desde el 1-09-2022): https://www.diariooficial.interior.gob.cl/publicaciones/2022/03/11/43200/01/2099107.pdf

| Obligación | A quién obliga | Norma | Detalle |
|---|---|---|---|
| Seguro de daños de los **bienes personales** del trabajador (celular, casco, mochila, etc.) | **Plataforma**, para dependientes e independientes | Art. 152 quinquies F letra c), Código del Trabajo | Cobertura mínima anual de **50 UF**. [CONFIRMADO] |
| Casco, rodilleras y coderas certificados | **Plataforma**, para quien usa bici o moto | Art. 152 quinquies F letra b) | Deben cumplir las certificaciones de la Ley de Tránsito y se devuelven al terminar. [CONFIRMADO] |
| Capacitación en seguridad y salud | **Plataforma** | Art. 152 quinquies F letra a) | [CONFIRMADO] |
| Seguro de accidentes del trabajo (Ley 16.744) para el **dependiente** | **Plataforma como empleador** (régimen general) | Ley 16.744 y art. 152 quáter P (ámbito) | Cotización patronal del régimen general. [CONFIRMADO para el ámbito; la tasa no se revisó] |
| Seguro de accidentes del trabajo (Ley 16.744) para el **independiente** | **El propio repartidor**, que cotiza como trabajador a honorarios | Art. 152 quáter Y: remite al art. 92 del DL 3.500 (cotización en la Operación Renta) y da derecho al seguro de la Ley 16.744 | La plataforma exige boleta de honorarios y retiene el impuesto (art. 74 N°2 LIR), pero **la ley no la obliga a pagar el seguro 16.744 del independiente**. La cobertura rige del 1 de julio del año de la declaración al 30 de junio siguiente (ISL). [CONFIRMADO] https://www.isl.gob.cl/beneficios/ley-n21-431-para-empresas-y-trabajadores-as-de-plataformas-digitales-de-servicios/ |
| Seguro de **responsabilidad civil** de 150 UF | — | Aparece en la tramitación (Historia de la Ley, BCN) | **No está en el texto publicado**: busqué "seguro" en la ley publicada y solo aparecen el 152 quáter Y y el 152 quinquies F. No afirmar que es obligatorio. https://www.bcn.cl/historiadelaley/historia-de-la-ley/vista-expandida/7981/ |

Lo que hacen las plataformas por su cuenta (no es obligación legal): Uber Chile da a repartidores RC y accidentes personales con Seguros SURA, y un seguro de robo y daño de bienes personales que exige 60 horas de entregas en los 30 días previos. [SECUNDARIA, fuente de la empresa] https://www.uber.com/es-CL/blog/coberturas-de-seguros-ley-21431

**Hueco relevante para el producto:** el repartidor independiente que no hizo la Operación Renta (o es nuevo) **no tiene seguro 16.744 activo** hasta el 1 de julio siguiente, salvo que cotice voluntariamente por Previred (ISL). Ahí entra un seguro de accidentes personales comercial.

### 1.2 Requisitos para motos de reparto
| Requisito | Norma | Estado |
|---|---|---|
| Licencia **clase C** para motos | Ley 18.290 (Ley de Tránsito) | [SECUNDARIA] https://practicatest.cl/blog/licencias-de-conducir/licencia-conduccion-delivery-chile |
| SOAP, permiso de circulación y revisión técnica al día | Ley 18.490 (SOAP), Ley 18.290 | SOAP obligatorio para todo vehículo motorizado [CONFIRMADO, cubierto por la investigación previa] |
| Casco certificado (lo entrega la plataforma) | Art. 152 quinquies F b) | [CONFIRMADO] |
| Fallas de control de las apps: PedidosYa aceptó permisos de circulación vencidos; Rappi no pidió patente ni licencia C; hay mercado negro de cuentas ($20.000 a $120.000) | Reportaje de BioBio citado por CNN Chile (2025) | [SECUNDARIA] https://www.cnnchile.com/pais/mercado-negro-de-cuentas-de-repartidores-un-vacio-legal-que-pone-en-riesgo-la-seguridad-vial/ |
| Exigencias especiales para motos de reparto (caja, chaleco con patente) | — | [NO CONFIRMADO]: no encontré norma vigente. |

### 1.3 Tabla resumen: última milla
| Perfil | Permisos | Seguros obligatorios | Seguros recomendables | Sanción o riesgo |
|---|---|---|---|---|
| Repartidor independiente en app (moto) | Licencia C, permiso de circulación, revisión técnica, inicio de actividades y boleta de honorarios | SOAP (moto). Ley 16.744 solo si cotizó en la Operación Renta | Accidentes personales, RC frente a terceros, robo de moto | Sin 16.744 activo: el accidente no tiene cobertura laboral |
| Repartidor en bici | Inicio de actividades | Ninguno por su cuenta (la plataforma pone el seguro de bienes de 50 UF y el casco) | Accidentes personales, RC | — |
| Plataforma o app | — | Seguro de bienes personales de 50 UF, EPP y capacitación (152 quinquies F); Ley 16.744 para los dependientes | RC general, flota | Fiscaliza la Dirección del Trabajo |
| Courier pyme con repartidores contratados | Inicio de actividades (giro de transporte o courier) y guía de despacho en el traslado | SOAP de cada vehículo y **Ley 16.744** como empleador | Carga y mercadería en tránsito, RC, robo, flota | Multa del art. 97 N°17 si viaja sin guía |
| Dark store | Patente municipal y, con alimentos, autorización sanitaria | Ley 16.744 si hay trabajadores | Incendio y robo de contenido, RC | — |

---

## 2. Fletes y mudanzas con furgón o camión pequeño

| Ítem | Detalle | Norma o fuente |
|---|---|---|
| Habilitación como transportista | **No hay un permiso sectorial** para fletar carga dentro del país; basta el inicio de actividades en el SII con el giro 492300 "Transporte de carga por carretera" | SII; [CONFIRMADO] el código figura en documentos del SII, por ejemplo https://www.sii.cl/documentos/normativa_ddrr/2025/antofagasta/reso819_80453.pdf |
| Documento de la carga | Factura o guía de despacho en todo traslado, aunque no haya venta | Art. 97 N°17 del Código Tributario; Res. Ex. SII 110/2024 [CONFIRMADO] |
| Remolque de 3.860 kg o más | Inscripción en el Registro Civil y placa única | Ley 19.872 [CONFIRMADO] |
| Restricción en la RM | Los camiones sin sello verde tienen restricción dentro del anillo Américo Vespucio en días hábiles, de 10:00 a 18:00, según el dígito; los dígitos cambian por resolución | [SECUNDARIA; verificar la resolución vigente] https://www.bcn.cl/leychile/navegar?idNorma=1212847 |
| Mudanzas | No encontré un permiso específico | [NO CONFIRMADO] |
| Seguro obligatorio | **Solo el SOAP** | Ley 18.490 |
| Seguros recomendables | Carga y mercadería en tránsito (el Código de Comercio presume la culpa del porteador; ver la investigación previa), RC frente a terceros, casco del vehículo, accidentes personales del conductor | — |
| Sanción típica | Multa del SII por trasladar sin guía. Caso real: **$2.400.000 y 6 días de clausura** por una carga de $800.000 (ver la sección 5) | — |
| Conducir informalmente con pasajeros | La Ley 21.787 (DO 20-12-2025) multa de 10 a 100 UTM al **transporte informal de pasajeros**; **no se aplica a carga**, pero un flete que lleva al cliente podría caer ahí [inferencia, no confirmada] | https://www.diarioconstitucional.cl/2026/01/09/nueva-ley-endurece-sanciones-contra-el-transporte-informal-de-pasajeros/ |

---

## 3. Carga por carretera de mayor tamaño

### 3.1 Carga general (camiones y empresas de transporte)
| Ítem | Detalle | Norma o fuente |
|---|---|---|
| Jornada de choferes de carga interurbana | Máximo 180 horas al mes, distribuidas en al menos 21 días; tiempos de espera de hasta 88 horas al mes. La Ley 21.755 (DO 11-07-2025) cambió el inciso 1° y agregó 6 días de descanso anual adicional desde el 26-04-2028 | Art. 25 bis del Código del Trabajo; DT [SECUNDARIA, resumen de dictámenes de la DT] https://dt.gob.cl/portal/1628/w3-article-60075.html |
| Ley 16.744 | Obligatoria para cada chofer contratado (la paga el empleador) | Ley 16.744 |
| Controles del SII | Control carretero de Angostura reactivado el 28-10-2024 | https://www.sii.cl/noticias/2025/230725noti01pcr.htm |
| Seguro obligatorio | Solo el **SOAP**. No hay seguro obligatorio de RC ni de carga en el transporte nacional de carga | Ley 18.490. No encontré otra norma [la ausencia no se puede probar] |
| Exigido por clientes | RC, carga y flota. Los grandes generadores de carga y las bases de licitación suelen pedir pólizas; **no encontré bases concretas con montos** | [NO CONFIRMADO con documento] |

### 3.2 Carga peligrosa: DS 298/1994 del Ministerio de Transportes
Texto leído: versión BCN generada el 18-12-2021 (https://faolex.fao.org/docs/pdf/chi207396.pdf ; https://www.bcn.cl/leychile/navegar?idNorma=12087). Ojo: hubo una modificación publicada el 21-07-2022 que no revisé (https://www.diariooficial.interior.gob.cl/publicaciones/2022/07/21/43307/01/2159117.pdf).

| Requisito | Artículo |
|---|---|
| Vehículo motorizado con **antigüedad máxima de 15 años**; prohibidos los vehículos "hechizos" | Art. 3 |
| Rótulos según la **NCh 2190.Of93**, visibles por los 4 costados | Art. 4 |
| **Tacógrafo** o dispositivo que registre velocidad y distancia | Art. 5 |
| El transportista inspecciona el vehículo antes de cada viaje y el conductor revisa el estanque, las amarras y los rótulos | Arts. 21 y 22 |
| Cero alcohol durante la conducción y en las 6 horas previas; sin acompañantes no autorizados | Arts. 27 y 28 |
| El transportista exige al expedidor la guía o factura con la clase y el **N° ONU**, y las **instrucciones escritas de emergencia** basadas en la Hoja de Datos de Seguridad (NCh 2245) en la cabina | Art. 30 |
| Fiscalizan Carabineros e inspectores fiscales y municipales | Art. 35 |
| Licencia: especialidad de sustancias peligrosas en la licencia **A5** | https://www.bcn.cl/leychile/navegar?idNorma=151009 [CONFIRMADO el título de la norma] |
| **Seguro: el DS 298 no exige un seguro específico** (la palabra no aparece como obligación en el texto leído) | — |

Recomendables: RC por contaminación o daño ambiental, RC frente a terceros con límite alto y carga. Los mandantes (minería, combustibles) suelen exigirlos [NO CONFIRMADO con documento].

### 3.3 Alimentos refrigerados
| Requisito | Norma |
|---|---|
| Alimentos perecibles que requieren frío: solo en vehículo de **carrocería cerrada**, con equipo de frío y **termómetro legible desde el exterior**, siempre limpio | Art. 68 del DS 977/1996 MINSAL (Reglamento Sanitario de los Alimentos) [CONFIRMADO] https://iura.cl/dto-977-minsal/68 |
| **Autorización sanitaria del vehículo** otorgada por la SEREMI de Salud del domicilio del propietario, con visita inspectiva; **vigencia de 3 años** | Art. 68 del DS 977; trámite en ChileAtiende https://www.chileatiende.gob.cl/fichas/16583-autorizacion-sanitaria-para-vehiculos-de-transporte-de-alimentos |
| Seguro obligatorio | Solo el SOAP |
| Recomendable | Carga con cobertura de **avería de maquinaria de frío o pérdida de cadena de frío**, RC por producto contaminado, robo (la carne es un objetivo frecuente: ver casos) |
| Sanción | Sumario sanitario (Código Sanitario) [no revisé montos] |

### 3.4 Transporte internacional terrestre (Argentina, Bolivia, Perú): ATIT
| Ítem | Detalle | Norma o fuente |
|---|---|---|
| Marco | **Acuerdo sobre Transporte Internacional Terrestre (ATIT)**, promulgado en Chile por el **DS 257 de 1991 del Ministerio de Relaciones Exteriores** | [SECUNDARIA: ChileAtiende lo cita] https://www.chileatiende.gob.cl/fichas/3916-permiso-complementario-para-transporte-internacional-terrestre |
| Permisos (SUBTRANS) | **Permiso originario** (lo da el país de la empresa), **permiso complementario** (lo da el otro país) y **permisos ocasionales** | https://www.chileatiende.gob.cl/fichas/3925-permiso-originario-permanente-para-efectuar-transporte-internacional-terrestre ; https://www.chileatiende.gob.cl/fichas/3946-permiso-ocasional-de-carga-bilateral ; https://chileatiende.gob.cl/fichas/64766-permiso-ocasional-chile-chile-de-transporte-internacional-terrestre |
| Seguros: base legal | El ATIT regula los seguros en su **artículo 13 y su Anexo III**, así que no hace falta una norma interna adicional (Aduana, Oficio Circular 289 del 25-10-2013) | [CONFIRMADO lo que dice Aduana] https://www.aduana.cl/oficio-circular-n-289-de-25-10-2013/aduana/2013-10-30/150137.html |
| Seguros: sanción | El **Segundo Protocolo Adicional sobre Infracciones y Sanciones** (promulgado por el **DS 155/2009 RREE**) califica como **infracción gravísima** "no poseer seguros vigentes de responsabilidad civil por lesiones o daños ocasionados a terceros no transportados" y como **infracción media** no tener el seguro de RC por daños a la carga transportada | [CONFIRMADO] Aduana, Oficio Circular 86 (2012) https://www.aduana.cl/aduana/site/artic/20120405/pags/20120405174207.html |
| Nombre de las pólizas | (1) **"Póliza de Seguro de Responsabilidad Civil del Transportador Carretero en Viaje Internacional"** (daños a personas o cosas, transportadas o no, salvo la carga), depositada en la CMF como **POL 1 2014 0039**; (2) para vehículos livianos comerciales, POL 1 2013 0171 "RC Vehicular Internacional"; (3) para la carga: "Seguro de Responsabilidad Civil del Transportador por Carretera en Viaje Internacional", **Acuerdo 1.67 (XVI)** de ministros de transporte del Mercosur | Banco de Chile/Zurich https://sitiospublicos.bancochile.cl/empresas/seguros/detalle/seguro-responsabilidad-civil-internacional ; MTOP Uruguay https://www.gub.uy/ministerio-transporte-obras-publicas/comunicacion/publicaciones/seguro-responsabilidad-civil-del-transportador-carretera-viaje |
| Montos mínimos de cobertura | No los encontré | [NO CONFIRMADO] |
| Perú | Hay un decreto de 2026 sobre un protocolo del ATIT aplicable a Chile y Perú que modifica el Anexo III; no confirmé el contenido | https://www.diariooficial.interior.gob.cl/publicaciones/2026/08/11/44522/01/2849143.pdf [NO CONFIRMADO] |

---

## 4. Seguros del rubro: obligatorio o exigido

| Seguro | ¿Obligatorio por ley? | ¿Quién lo exige en la práctica? | Nota |
|---|---|---|---|
| SOAP | **Sí**, todo vehículo motorizado (Ley 18.490) | — | Cubre personas, no daños materiales ni carga |
| Ley 16.744 (accidentes del trabajo) | **Sí**, para el empleador con trabajadores; el independiente cotiza en la Operación Renta | — | Plataformas: art. 152 quáter Y |
| Seguro de bienes personales del repartidor (50 UF) | **Sí**, lo paga la plataforma (152 quinquies F c) | — | — |
| RC del transportador en viaje internacional | **Sí** en viajes ATIT (infracción gravísima si falta) | Aduanas y control fronterizo | POL 1 2014 0039 |
| RC por daños a la carga en viaje internacional | **Sí** en viajes ATIT (infracción media) | — | Acuerdo 1.67 Mercosur |
| Carga y mercadería en tránsito (transporte nacional) | No | Dueños de la carga y retail; el porteador responde por presunción de culpa (Código de Comercio) | Chubb y Banco de Chile/Zurich lo venden; robo, choque y volcamiento https://sitiospublicos.bancochile.cl/empresas/seguros/detalle/seguro-transporte-terrestre |
| RC general o RC del transportista (nacional) | No | Mandantes y licitaciones [sin documento concreto] | — |
| Casco del vehículo (daño propio) | No | Leasing y financieras (habitual, no verificado) | — |
| Robo de carga | No (va dentro de la póliza de carga) | Aseguradoras: alzas de primas de hasta 40% para empresas con siniestros múltiples [SECUNDARIA] | https://www.reporteminero.cl/noticia/noticias/2026/06/ley-cabotaje-seguros-transporte-logistica-chile |
| Accidentes personales del conductor | No | Plataformas (Uber, voluntario) | Cubre el hueco del independiente sin 16.744 |
| Flota | No | — | — |
| Garantías de licitación (seriedad y fiel cumplimiento) | Las exigen las bases de Mercado Público | Organismos públicos | Simplee las vende 100% online https://www.simplee.cl |

---

## 5. Casos reales (2018–2026)

| # | Caso | Monto | Fecha | Fuente |
|---|---|---|---|---|
| 1 | Unas 20 personas en 10 autos asaltan dos camiones de cigarrillos en Lo Espejo (ruta Casablanca–Los Ángeles), usan inhibidores de GPS y secuestran al conductor | **~$3.000 millones** en carga (estimación de la empresa) | Jul 2020 | https://www.cnnchile.com/pais/roban-camion-con-carga-de-cigarrillos-avaluada-en-3-mil-millones-el-conductor-aparecio-tras-ser-secuestrado_20200717/ |
| 2 | Camión de computadores interceptado en Pudahuel (Ciudad de Los Valles) por unos 10 encapuchados; conductor y peoneta secuestrados. La carga se recuperó íntegra y hubo 7 detenidos gracias al vehículo escolta | **> $350 millones** (US$374 mil) | 22-07-2026 | https://www.t13.cl/noticia/nacional/roban-camion-computadores-avaluados-mas-350-millones-siete-detenidos-toda-carga-22-7-2026 |
| 3 | La Corte Suprema confirma la condena **solidaria** del conductor del camión **y su empresa de transportes** por un accidente en la Autopista Central (2013) en que murió una niña de 2 años | **$143.320.000** | Fallo informado el 20-08-2021 | https://www.diarioconstitucional.cl/2021/08/20/cs-confirma-fallo-que-condeno-a-conductor-de-camion-y-empresa-de-transportes-a-pagar-solidariamente-una-indemnizacion-total-de-143-320-000-por-su-responsabilidad-en-accidente-de-transito-en-que-perdi/ |
| 4 | **Fletero multado**: persona natural sin inicio de actividades que trasladaba mercadería de Victoria a Temuco en un vehículo de carga, sin guía ni factura, detectado en control carretero | **Multa de $2.400.000 y 6 días de clausura** por una operación de $800.000 (3 veces el valor de la carga) | Infracción del 19-05-2025; Res. Ex. N°562, SII Temuco, 07-10-2025 | https://www.sii.cl/documentos/normativa_ddrr/2025/temuco/reso562_79930.pdf |
| 5 | Robo de un camión con salmones en Cabrero | ~$200 millones | Mar 2022 | https://www.biobiochile.cl/noticias/nacional/region-del-bio-bio/2022/03/24/roban-camion-con-200-millones-en-salmones-en-cabrero.shtml [SECUNDARIA, solo leí el titular] |
| 6 | Robo de un camión de carne con secuestro del conductor y del peoneta en Cerrillos | Sin monto | Ago 2026 | https://www.meganoticias.cl/nacional/529053-robo-camion-carne-cerrillos-secuestro-chofer-carabineros-10-08-2026.html [SECUNDARIA] |
| 7 | La Corte Suprema confirma $60 millones contra empresas por un trabajador muerto en un camión con sobrecupo | $60 millones | Feb 2025 | https://eldesconcierto.cl/2025/02/05/empresa-de-transporte-ignoro-normas-de-seguridad-un-trabajador-fallecio-y-su-familia-demando-suprema-confirmo-pago-de-60-millones [SECUNDARIA, no leí la nota] |

**No encontrado:** (a) un caso documentado de un **repartidor accidentado sin seguro** que llegara a tribunales; (b) una **pyme de transporte que quebrara por un siniestro sin seguro**. Solo hay afirmaciones genéricas de corredoras. No los inventé; si la demo necesita esa historia, presentarla como escenario hipotético.

---

## 6. Métricas

| Métrica | Valor | Fuente | Calidad |
|---|---|---|---|
| Contribuyentes con giro de transporte de carga por carretera | **> 196.000** | SII, 23-07-2025 https://www.sii.cl/noticias/2025/230725noti01pcr.htm | [CONFIRMADO]. Son contribuyentes con el giro inscrito, no empresas activas |
| Controles del SII a carga (Angostura, oct-2024 a may-2025) | 104.810 controles y 497 infracciones; **96% por viajar sin guía o factura** | Misma fuente | [CONFIRMADO] |
| Peso del transporte en el PIB | **5,3% del PIB en 2024** (transporte, Banco Central, serie empalmada) | https://si3.bcentral.cl/Siete/Es/Siete/Cuadro/CAP_CCNN/MN_CCNN76/CCNN_EP18_05_ratio/637801088750197615 | [SECUNDARIA: lo leí en el resumen del buscador, no en el cuadro] |
| Logística como % del PIB | ~4% del PIB y más de 250.000 personas ocupadas | https://www.infraestructurapublica.cl/la-logistica-chilena-aporta-el-4-del-pib-y-forma-a-mas-de-19-000-estudiantes-al-ano/ | [SECUNDARIA] |
| Personas ocupadas en plataformas digitales | **205.741** (2,3% de los ocupados), abr–jun 2022; incluye todas las plataformas, no solo reparto | INE, estadística experimental de la ENE https://eldesconcierto.cl/2022/07/28/empleo-ine-estima-205-741-personas-ocupadas-en-plataformas-digitales/amp ; infografía INE https://www.ine.gob.cl/docs/default-source/ocupacion-y-desocupacion/infografias/estadisticas-experimentales/plataformas-digitales/plataformas-digitales-2.pdf | [SECUNDARIA del dato del INE] |
| Repartidores por plataforma | Rappi: más de 6.500 repartidores activos (ago 2025) | https://www.eldinamo.cl/economia/negocios-economia/2025/08/22/rappi-celebra-una-decada-y-aterriza-cifras-en-chile-inversiones-por-us35-millones-6-500-repartidores-y-10-mil-restaurantes/ | [SECUNDARIA, cifra de la empresa] |
| Permisos de circulación 2024 | 6.727.472 en total; **motos 268.012**; remolques y semirremolques 88.413 | INE https://www.ine.gob.cl/sala-de-prensa/prensa/general/noticia/2025/08/14/permisos-de-circulaci%C3%B3n-crecieron-un-2-9-en-2024 | [CONFIRMADO]. **No encontré el total nacional de camiones simples y tractocamiones** |
| Robo de camiones | **130 robos de camiones de alto tonelaje** entre el 1-ene y el 1-oct de 2023 (105 con intimidación), 25% menos que en 2022 | Carabineros, vía Emol 30-01-2024 https://www.emol.com/noticias/Nacional/2024/01/30/1120059/ataque-camioneros-preocupan-cifras-gremios.html | [SECUNDARIA de un dato oficial] |
| Robo de camiones (gremio) | ~300 camiones al año | Multigremial Nacional, vía Reporte Minero https://www.reporteminero.cl/noticia/noticias/2025/10/robos-transporte-minero-norte-chile-2025 | [SECUNDARIA; difiere de la cifra de Carabineros] |
| Delitos contra el transporte de carga | **+31% en el 1er semestre de 2025**, según aseguradoras; las zonas críticas son Antofagasta, Tarapacá y Atacama | Misma fuente | [SECUNDARIA] |
| Delitos en el movimiento de mercancías | +27% en un año (ALOG) y al menos 162 investigaciones por asaltos a camiones desde 2022 (Carabineros) | Emol, 10-01-2025 https://www.emol.com/noticias/Economia/2025/01/10/1153761/plataforma-de-reporte-seguridad.html | [SECUNDARIA] |
| Ventas de seguros generales en 2024 | MMUS$ 5.137,8; vehículos motorizados 26,2%; SOAP 1,3%. **El ramo transporte no aparece** entre los ramos destacados (el menor listado es el SOAP, con 1,3%), lo que sugiere que pesa menos que eso [inferencia] | CMF, 23-05-2025 https://www.cmfchile.cl/portal/prensa/625/articles-94681_doc_pdf.pdf | [CONFIRMADO]. **Prima exacta del ramo transporte: NO CONFIRMADA** |
| Gasto histórico en seguros por camión | $768 mil al mes por camión (2012, sin fuente citada) | Mundo Marítimo, 2012 https://mundomaritimo.cl/noticias/transportistas-pierden-al-ano-us240-millones-por-robos-en-carreteras-y-en-grandes-ciudades | Dato viejo; no usar como actual |

---

## 7. Competencia específica del rubro

| Actor | Qué hace | ¿Asesora en permisos y seguros? | Fuente |
|---|---|---|---|
| Shipit | Multicourier para pymes de e-commerce que compara couriers y ofrece bodegaje | No | https://www.tiendanube.com/cl/blog/empresas-de-envios-en-chile/ |
| Envíame | Multicourier con más de 40 couriers integrados | No | https://enviame.io/en |
| Chazki (Perú) | Última milla para e-commerce; dice gestionar ~150.000 envíos al día y apunta al 80% del e-commerce chileno | No | https://www.biobiochile.cl/noticias/economia/actualidad-economica/2026/03/22/la-startup-peruana-que-proyecta-conquistar-el-80-del-e-commerce-en-chile-con-su-red-logistica.shtml |
| DispatchTrack (compró a la chilena Beetrack en 2021) | Software de ruteo y trazabilidad de última milla con más de 850 clientes en LatAm | No | https://www.df.cl/empresas/consumo/chilena-beetrack-se-fusiona-con-empresa-norteamericana-de-software-de |
| Drivin + Conecta Logística, "Sosafe para transportistas" (2025) | Reporte anónimo de asaltos con mapa de riesgo | No, pero **genera un mapa territorial del riesgo** | https://www.emol.com/noticias/Economia/2025/01/10/1153761/plataforma-de-reporte-seguridad.html |
| inDrive Flete, 2x3.cl, FEX | Marketplaces de fletes; 2x3 da "protección de pago", no un seguro | No | https://portalinnova.cl/indrive-flete-implementa-nuevas-funciones-para-aumentar-la-calidad-y-seguridad-de-cada-envio/ ; https://www.2x3.cl/servicios/flete-economico |
| SubCargo, WebCarga | Calce de carga con transportistas y software de gestión; WebCarga conecta con aseguradoras | Parcial (WebCarga, seguros) | https://www.df.cl/df-lab/innovacion-y-startups/subcargo-libero-software-de-gestion-para-transportistas-registrados-en |
| Lalamove | **No confirmé que opere en Chile** | — | — |
| Fletapp / Fletefy | Fletefy solo aparece como tesis de la U. de Chile (un "seguro básico de carga" como propuesta) | — | https://repositorio.uchile.cl/handle/2250/206012 |
| **Simplee** (corredora digital) | Tiene el producto "Transporte y Carga"; vende RC, Minipyme y **garantías de Mercado Público 100% online**. No se indica si "Transporte y Carga" se contrata online | No asesora en permisos | https://www.simplee.cl |
| ComparaLatam | Comparador de seguros de transporte (HDI, Liberty, Sura), "desde $35.000 al mes" según su publicidad | No | https://comparalatam.com/cl/seguro/pro/transporte/ |
| Chubb, Banco de Chile/Zurich | Pólizas de transporte terrestre; Chubb emite certificados online, pero se contrata con un corredor | No | https://www.chubb.com/cl-es/empresas/terrestre.html |

**Conclusión:** no encontré a nadie que le diga a un transportista chileno, según qué hace y dónde opera, **qué permisos y qué seguros necesita** ni que lo derive a un corredor por tipo de seguro. La información está repartida entre ChileAtiende (trámites sueltos), el SII, la DT, la SEREMI de Salud y SUBTRANS. Ese es el hueco.

---

## 8. Recomendación para la demo de 24 h

**Sub-segmento: fletes y courier pyme de última milla (furgón o camioneta, más repartidores), con un "módulo de riesgo territorial".**

Razones:
1. **Un caso de uso claro y legible:** "Tengo un furgón, hago fletes en Temuco y quiero repartir para un retail". La respuesta cabe en una pantalla: inicio de actividades con el giro 492300, guía de despacho en cada viaje, SOAP, Ley 16.744 si contrata gente, más seguros recomendables de carga, RC y accidentes personales. Cada línea tiene norma citable.
2. **El caso real que engancha al jurado:** la multa de $2.400.000 y la clausura a un fletero de La Araucanía por una carga de $800.000 (SII Temuco, 2025). Encaja con el eje territorial del proyecto (Araucanía ya aparece en los datos de licitaciones).
3. **El dato que vende:** la Ley 21.431 obliga a la plataforma a pagar solo un seguro de bienes de 50 UF; el repartidor independiente queda **sin seguro de accidentes laboral** hasta que hace la Operación Renta. Es un hueco concreto que el asistente puede explicar en voz.
4. **Riesgo territorial:** robos concentrados en Antofagasta, Tarapacá y Atacama y en la periferia de la RM (Pudahuel, Lo Espejo, Cerrillos). Sirve para recomendar el seguro de robo de carga según la región.
5. **Evitar en 24 h:** carga peligrosa e internacional. Tienen más normas (DS 298, ATIT y protocolos), montos mínimos que no confirmé y menos usuarios pyme. Dejarlos como "próximamente" o como una ficha estática.

---

## 9. Vacíos que no pude cerrar
- Tasa de cotización de la Ley 16.744 para independientes y la gradualidad hasta 2028.
- Total nacional de camiones (camión simple y tractocamión) del INE.
- Prima directa del ramo transporte (CMF o AACH).
- Montos mínimos de las pólizas ATIT y Mercosur.
- Texto vigente del DS 298 después de la modificación de 2022.
- Resolución vigente de restricción de camiones en la RM.
- Un caso documentado de repartidor accidentado sin seguro y otro de una pyme quebrada por un siniestro sin seguro.
- Que Lalamove opere en Chile.
