// Base curada de rubros, permisos y seguros para la web.
//
// Fuente: informes del equipo en docs/investigacion-pivote/ (inv-4 mapa
// regulatorio, inv-6 terrestre, inv-7 aéreo) y docs/GARANTIAS.md.
// Cada permiso lleva v = verificación, con los mismos valores que el enum
// Verificacion de packages/core (pyme.py):
//   texto_leido   leímos la norma o la fuente primaria
//   secundaria    lo dice un tercero confiable; no leímos la norma
//   no_confirmado no pudimos confirmarlo: se muestra como "verifica", nunca como exigencia
// Nunca se completa con plausibilidad: si no está acá, la web dice que no está.
//
// aplica = dónde rige el papel, solo cuando la investigación lo respalda:
//   nacional    uno solo para todo el país (p. ej. uno por RUT)
//   domicilio   lo da la autoridad del domicilio (donde está registrada la empresa)
//   cada_local  uno por cada comuna con local, oficina o bodega
//   operacion   por cada zona donde se opera
//   vehiculo    uno por cada vehículo
// donde = la frase que explica esa regla. Sin aplica, el papel se muestra
// como antes, sin regla territorial.
// Orientación con fuentes, no asesoría legal.

const ASOF = "2026-12-05";

// Papeles que se repiten en varias actividades. Van una sola vez para que no se
// desincronicen; la ruta los muestra una sola vez aunque dos actividades los pidan.
// Los de rubros nuevos (6-dic) salen de fichas de ChileAtiende y normas leídas
// en la búsqueda; donde solo vimos el resumen de la ficha, van como secundaria.
const P_COMUN = {
  autSanitaria: {
    t: "Autorización sanitaria de la SEREMI de Salud",
    d: "Todo establecimiento que elabora o vende alimentos la necesita. Dura 3 años y se prorroga sola.",
    norma: "DS 977/1996, art. 6; DS 40/2023 (vigencia)",
    url: "https://iura.cl/dto-977-minsal/6",
    v: "texto_leido",
    multa: "Hasta 1.000 UTM, clausura y decomiso (Código Sanitario, art. 174)",
    // DS 977, art. 6: la autorización es de la "instalación y funcionamiento de
    // cualquier establecimiento" (inv-4 §A1, texto leído): una por establecimiento.
    aplica: "cada_local",
    donde: "Una por cada local o sala donde elaboras o vendes alimentos.",
  },
  bnup: {
    t: "Permiso municipal para instalarte en la calle o la plaza",
    d: "Es precario: la municipalidad puede revocarlo sin indemnizarte. Cada municipio fija en su ordenanza dónde se puede vender.",
    norma: "Ley 18.695, art. 36; Ley 21.426, arts. 4 y 5",
    url: "https://iura.cl/18695/36",
    v: "texto_leido",
    multa: "0,5 a 2 UTM y decomiso de la mercadería (Ley 21.426)",
    // inv-4 §A3: "Sí, por comuna. Cada feria en otra comuna requiere permiso de esa municipalidad".
    aplica: "operacion",
    donde: "Uno por cada comuna donde te instales: cada municipalidad da el suyo.",
  },
  plataformas: {
    t: "Inicio de actividades verificado por la plataforma",
    d: "Las apps de delivery, los marketplaces y los medios de pago tienen que exigirte el inicio de actividades antes de dejarte vender.",
    norma: "Código Tributario, art. 68 (Ley 21.713); Res. Ex. SII 99/2025",
    url: "https://www.sii.cl/normativa_legislacion/resoluciones/2025/reso99.pdf",
    v: "texto_leido",
  },
  informeSanitario: {
    t: "Informe sanitario para la patente",
    d: "La municipalidad lo pide para darte la patente definitiva. Se pide en SEREMI en Línea con plano o croquis del local y certificado de zonificación. Arancel base $124.300 más 0,5% del capital.",
    norma: "SEREMI de Salud, ficha ChileAtiende 163",
    url: "https://www.chileatiende.gob.cl/fichas/163",
    v: "secundaria",
    aplica: "cada_local",
    donde: "Uno por cada local, en la SEREMI de Salud de su región.",
  },
  alcoholes: {
    t: "Patente de alcoholes",
    d: "La da la municipalidad, aparte de la patente comercial. Antes tienes que comunicar tu inicio de actividades al SAG (0,14 UTM más IVA).",
    norma: "Ley 19.925; Ley 18.455 (SAG)",
    url: "https://www.chileatiende.gob.cl/fichas/2560",
    v: "secundaria",
    si: "alcohol",
    aplica: "cada_local",
    donde: "Una por cada local donde vendes alcohol.",
  },
  rpa: {
    t: "Inscripción en el Registro Pesquero Artesanal (RPA)",
    d: "En Sernapesca de tu región, gratis. Pide al menos 3 años de residencia en la región, y la embarcación se inscribe en la misma región que tú.",
    norma: "Ley 19.713, arts. 25 bis y 28",
    url: "https://www.chileatiende.gob.cl/fichas/2893-inscribirse-en-el-registro-pesquero-artesanal-rpa",
    v: "secundaria",
    aplica: "domicilio",
    quien: "Sernapesca de {region}",
    donde: "En una sola región, la tuya: no puedes estar inscrito en dos.",
  },
  datos: {
    t: "Cumplir la nueva ley de datos personales",
    d: "Si guardas datos de personas, la Ley 21.719 exige, entre otras cosas, registrar qué haces con ellos, con multas de hasta 20.000 UTM. Su vigencia estaba fijada para el 1 de diciembre de 2026 y el Congreso aprobó postergarla: confirma la fecha.",
    norma: "Ley 21.719",
    url: "https://www.diarioconstitucional.cl/2026/06/12/la-ley-21-719-entra-en-vigor-el-1-de-diciembre-y-expone-vacios-en-regulacion-de-pequenas-empresas/",
    v: "no_confirmado",
    si: "datos",
  },
  registroProveedores: {
    t: "Inscripción en el Registro de Proveedores",
    d: "ChileCompra verifica tu inicio de actividades vigente.",
    norma: "DS 661/2024, arts. 145 y 148",
    url: "https://www.chilecompra.cl/wp-content/uploads/2025/02/Decreto-661_12-DIC-2024.pdf",
    v: "texto_leido",
  },
  fielCumplimiento: {
    t: "Garantía de fiel cumplimiento",
    d: "5% del precio en contratos sobre 1.000 UTM. La de seriedad es excepcional.",
    norma: "DS 661/2024, art. 52",
    url: "https://www.chilecompra.cl/wp-content/uploads/2025/02/Decreto-661_12-DIC-2024.pdf",
    v: "texto_leido",
  },
  sernatur: {
    t: "Inscripción en el registro de Sernatur",
    d: "Obligatoria para alojamiento y turismo aventura; para los demás servicios turísticos es voluntaria. Se hace en línea y pide patente comercial, provisoria o definitiva.",
    norma: "Ley 20.423 de Turismo",
    url: "https://www.chileatiende.gob.cl/fichas/4652-inscripcion-en-el-registro-nacional-de-prestadores-de-servicios-turisticos",
    v: "secundaria",
  },
};

window.NORMATIVA = {
  revisado: "2026-12-06",
  asOf: ASOF,

  regiones: [
    // Norte a sur. c = código CMF; lugares = ciudades y comunas que reconoce el asistente.
    { c: 15, n: "Arica y Parinacota", lugares: ["arica", "putre"] },
    { c: 1, n: "Tarapacá", lugares: ["iquique", "alto hospicio", "pozo almonte"] },
    { c: 2, n: "Antofagasta", lugares: ["antofagasta", "calama", "tocopilla", "mejillones"] },
    { c: 3, n: "Atacama", lugares: ["copiapo", "vallenar", "caldera", "chanaral"] },
    { c: 4, n: "Coquimbo", lugares: ["la serena", "coquimbo", "ovalle", "illapel"] },
    { c: 5, n: "Valparaíso", lugares: ["valparaiso", "vina del mar", "quilpue", "san antonio", "los andes", "quillota", "petorca"] },
    { c: 13, n: "Metropolitana", lugares: ["santiago", "maipu", "puente alto", "la florida", "providencia", "lo espejo", "quilicura", "pudahuel", "metropolitana"] },
    { c: 6, n: "O'Higgins", lugares: ["rancagua", "san fernando", "rengo", "pichilemu", "ohiggins"] },
    { c: 7, n: "Maule", lugares: ["talca", "curico", "linares", "constitucion", "cauquenes", "hualane", "maule"] },
    { c: 16, n: "Ñuble", lugares: ["chillan", "san carlos", "quillon", "bulnes", "nuble"] },
    { c: 8, n: "Biobío", lugares: ["concepcion", "talcahuano", "los angeles", "laja", "coronel", "lota", "yumbel", "arauco", "biobio"] },
    { c: 9, n: "La Araucanía", lugares: ["temuco", "victoria", "angol", "villarrica", "pucon", "padre las casas", "freire", "lautaro", "malleco", "araucania"] },
    { c: 14, n: "Los Ríos", lugares: ["valdivia", "la union", "panguipulli", "rio bueno", "los rios"] },
    { c: 10, n: "Los Lagos", lugares: ["puerto montt", "osorno", "castro", "ancud", "puerto varas", "chiloe", "rio negro", "los lagos"] },
    { c: 11, n: "Aysén", lugares: ["coyhaique", "puerto aysen", "aysen"] },
    { c: 12, n: "Magallanes", lugares: ["punta arenas", "puerto natales", "porvenir", "magallanes"] },
  ],

  // Las 10 áreas de la grilla. guia = tiene actividades (modos) con su guía de
  // permisos y seguros. falta = qué le pedimos que cuente si no nombró ninguna
  // actividad; pista = el texto de "Lo que entendimos" mientras está vacío.
  // claves = expresiones regulares (sin tildes) que el asistente reconoce en el relato.
  // seguros = seguros típicos del rubro: criterio del equipo, no exigencia legal.
  rubros: [
    {
      id: "transporte", n: "Transporte y logística", d: "Fletes, reparto, carga y drones", guia: true,
      falta: "qué transportas (fletes, reparto, carga mayor…)",
      pista: "Cuéntanos qué transportas arriba (fletes, reparto, carga mayor, internacional, drones…) y aquí aparece lo que entendimos.",
      claves: ["flete", "camioneta", "camion(es)?\\b", "furgon", "mudanza", "reparto\\b", "delivery", "transporte", "carga\\b", "dron"],
      seguros: [],
    },
    {
      id: "construccion", n: "Construcción y obras", d: "Obras, remodelaciones, contratistas", guia: true,
      falta: "qué obras haces (remodelaciones, instalaciones eléctricas, obras para el Estado…)",
      pista: "Cuéntanos qué obras haces arriba (remodelaciones, instalaciones eléctricas o de gas, obras para el Estado…) y aquí aparece lo que entendimos.",
      claves: ["construc", "obra\\b", "obras\\b", "contratista", "remodela", "albanil", "gasfiter", "electricista"],
      seguros: ["trc", "contratista", "rc", "garantia", "accidentes"],
    },
    {
      id: "comercio", n: "Comercio y almacenes", d: "Tiendas, almacenes, venta al detalle", guia: true,
      falta: "cómo vendes (local, feria, internet…)",
      pista: "Cuéntanos cómo vendes arriba (local, feria o calle, internet…) y aquí aparece lo que entendimos.",
      claves: ["almacen", "tienda", "negocio de barrio", "minimarket", "comercio", "botilleria", "ferreteria"],
      seguros: ["incendio", "robo", "terremoto", "cristales", "rc"],
    },
    {
      id: "gastronomia", n: "Gastronomía y alimentos", d: "Restoranes, cocinas, food trucks", guia: true,
      falta: "cómo cocinas y vendes (local, food truck, desde la casa…)",
      pista: "Cuéntanos cómo cocinas y vendes arriba (restorán o local, food truck, desde la casa…) y aquí aparece lo que entendimos.",
      claves: ["restoran", "restaurant", "cocina", "comida", "food ?truck", "panader", "pasteler", "cafeteria", "almuerzo"],
      seguros: ["incendio", "rc", "maquinaria", "robo", "terremoto"],
    },
    {
      id: "agro", n: "Agro y agroindustria", d: "Cultivos, frutales, ganado", guia: true,
      falta: "qué produces (cultivos, animales, vino o quesos…)",
      pista: "Cuéntanos qué produces arriba (cultivos o frutales, ganado, vino, quesos o conservas…) y aquí aparece lo que entendimos.",
      claves: ["agricol", "campo\\b", "fundo", "cultivo", "huerto", "fruta", "ganad", "lecher", "vino", "viña"],
      seguros: ["agricola", "maquinaria", "incendio", "flota"],
    },
    {
      id: "pesca", n: "Pesca y acuicultura", d: "Pesca artesanal, cultivos marinos", guia: true,
      falta: "qué haces en el mar (pesca artesanal, orilla, acuicultura…)",
      pista: "Cuéntanos qué haces arriba (pesca artesanal, recolección de orilla o buceo, acuicultura…) y aquí aparece lo que entendimos.",
      claves: ["pesca", "pesco\\b", "pescador", "acuicul", "salmon", "mitilid", "chorito", "lancha", "bote", "caleta"],
      seguros: ["casco_mar", "carga_mar", "rc", "accidentes"],
    },
    {
      id: "manufactura", n: "Manufactura y talleres", d: "Talleres, fábricas, maestranzas", guia: true,
      falta: "qué fabricas (taller, fábrica, alimentos…)",
      pista: "Cuéntanos qué fabricas arriba (taller o maestranza, muebles, ropa, alimentos…) y aquí aparece lo que entendimos.",
      claves: ["taller", "fabrica", "maestranza", "manufactura", "carpinter", "metalurg", "torneria"],
      seguros: ["incendio", "maquinaria", "perdida", "rc"],
    },
    {
      id: "turismo", n: "Turismo y hotelería", d: "Hospedajes, cabañas, tours", guia: true,
      falta: "qué ofreces (alojamiento, tours, turismo aventura…)",
      pista: "Cuéntanos qué ofreces arriba (cabañas u hostal, tours, rafting, cabalgatas…) y aquí aparece lo que entendimos.",
      claves: ["turis", "hotel", "hostal", "cabana", "hospedaje", "tour", "camping"],
      seguros: ["incendio", "terremoto", "rc", "accidentes"],
    },
    {
      id: "servicios", n: "Servicios profesionales y tecnología", d: "Consultoras, agencias, software", guia: true,
      falta: "qué servicio das (consultoría, software…)",
      pista: "Cuéntanos qué servicio das arriba (consultoría, contabilidad, diseño, software…) y aquí aparece lo que entendimos.",
      claves: ["consultor", "agencia", "software", "programa", "diseno", "marketing", "contador", "abogad", "informatic"],
      seguros: ["rc_prof", "electronico", "incendio"],
    },
    {
      id: "salud", n: "Salud y cuidado personal", d: "Consultas, centros, estética", guia: true,
      falta: "qué atención das (pacientes, estética, adultos mayores…)",
      pista: "Cuéntanos qué atención das arriba (consulta con pacientes, peluquería o estética, residencia de adultos mayores…) y aquí aparece lo que entendimos.",
      claves: ["consulta medica", "clinica", "dental", "kinesiolog", "psicolog", "peluquer", "estetica", "salud"],
      seguros: ["rc_prof", "electronico", "incendio"],
    },
  ],

  // Papeles que necesita cualquier emprendimiento, sea cual sea el rubro.
  comunes: [
    {
      t: "Inicio de actividades en el SII",
      d: "Declaración jurada dentro de los 2 meses siguientes a empezar. Es gratis y en línea.",
      norma: "Código Tributario, art. 68",
      url: "https://www.sii.cl/preguntas_frecuentes/rut_inicio_actividades/001_105_2030.htm",
      v: "texto_leido",
      multa: "Multa del art. 97 N°1 del Código Tributario",
      // inv-4 §0: "¿Por comuna? No, nacional".
      aplica: "nacional",
      donde: "Uno por RUT, en el SII, aunque trabajes en varias regiones.",
    },
    {
      t: "Patente municipal",
      d: "Se paga en la comuna donde está tu local u oficina: entre 2,5 y 5 por mil de tu capital propio, mínimo 1 UTM al año.",
      norma: "DL 3.063 de Rentas Municipales, arts. 23 y 24",
      url: "https://iura.cl/dl-3063-ministerio-del-interior/24",
      v: "texto_leido",
      comuna: true,
      // DL 3.063, arts. 23-24: grava la actividad "en un local, oficina,
      // establecimiento, kiosko o lugar determinado" (inv-4 §0, texto leído).
      aplica: "cada_local",
      donde: "Una patente por cada comuna donde tengas local, oficina o bodega.",
    },
    {
      // inv-4, caso A4: en ferias de otras comunas suele cobrarse un permiso o
      // derecho temporal además de la patente [práctica, NO CONFIRMADO].
      t: "Permiso para vender en ferias de otras comunas",
      d: "Además de la patente, en ferias de otras comunas suele cobrarse un permiso o derecho temporal. Pregúntalo en la municipalidad.",
      norma: "Práctica municipal: no encontramos la norma",
      v: "no_confirmado",
      aplica: "operacion",
      si: "vende_fuera",
    },
  ],

  // Las actividades de cada rubro. Es el mismo mecanismo para todos: el relato
  // (o un toque) prende actividades, y cada actividad trae sus permisos
  // (permisos[id]) y sus seguros (segurosPorModo[id]). rubro = a qué área
  // pertenece; el relato solo prende actividades del rubro elegido.
  // porDefecto = la que se prende si se cambia de rubro con el botón de la ruta.
  modos: {
    // --- transporte ---
    // camion sin mas va a fletes: un camion 3/4 es carga liviana-mediana. Para
    // pasar a carga mayor hace falta el tonelaje, y eso se pregunta (condiciones).
    fletes: { rubro: "transporte", porDefecto: true, n: "Fletes y mudanzas", d: "Camioneta, furgón o camión chico", claves: ["flete", "camioneta", "furgon", "camion(es)?\\b", "mudanza", "tiendas"] },
    ultima: { rubro: "transporte", n: "Última milla", d: "Reparto en moto, bici o auto", claves: ["delivery", "repartidor", "reparto\\b", "motos?\\b", "bicicleta", "ultima milla", "courier", "app\\b"] },
    // Solo senales inequivocas de vehiculo pesado. Lo que se transporta ya no
    // activa este modo: "refrigerad" y "peligros" son condiciones, no modos.
    mayor: { rubro: "transporte", n: "Carga mayor", d: "Tracto, rampla o sobre 3.500 kg", claves: ["tracto", "rampla", "semirremolque", "carga pesada", "alto tonelaje"] },
    internacional: { rubro: "transporte", n: "Internacional", d: "Cruzas la frontera", claves: ["argentina", "bolivia", "peru", "internacional", "frontera", "mendoza"] },
    drones: { rubro: "transporte", n: "Drones", d: "Vuelos con carga o servicios", claves: ["dron", "drones", "rpa"] },
    estado: { rubro: "transporte", n: "Venderle al Estado", d: "Licitaciones en Mercado Público", claves: ["licitacion", "estado\\b", "municipio", "mercado publico", "municipalidad"] },

    // --- construcción ---
    obras: { rubro: "construccion", porDefecto: true, n: "Obras y remodelaciones", d: "Construir, ampliar o remodelar", claves: ["obra(s)?\\b", "remodela", "ampliacion", "construc", "albanil", "maestro", "contratista", "terminaciones"] },
    instalaciones: { rubro: "construccion", n: "Instalaciones eléctricas y de gas", d: "Instalador autorizado por la SEC", claves: ["electric", "instalador", "instalacion(es)? de gas", "tableros", "gasfiter", "plomer"] },
    obra_publica: { rubro: "construccion", n: "Obras para el Estado", d: "MINVU, SERVIU, municipios", claves: ["licitacion", "obra(s)? publica(s)?", "serviu", "minvu", "\\bmop\\b", "municipalidad", "vivienda(s)? social(es)?"] },

    // --- comercio ---
    local: { rubro: "comercio", porDefecto: true, n: "Local o tienda", d: "Almacén, minimarket, tienda a la calle", claves: ["local\\b", "tienda\\b", "almacen", "minimarket", "botilleria", "ferreteria", "kiosco", "negocio de barrio", "bazar"] },
    feria: { rubro: "comercio", n: "Feria o venta en la calle", d: "Puesto en feria, persa o comercio ambulante", claves: ["feria", "ambulante", "puesto\\b", "persa", "en la calle"] },
    online: { rubro: "comercio", n: "Venta por internet", d: "Tienda web, redes sociales o marketplace", claves: ["online", "internet", "instagram", "tienda web", "ecommerce", "marketplace", "mercado libre", "pagina web", "despacho a domicilio"] },

    // --- gastronomía ---
    restoran: { rubro: "gastronomia", porDefecto: true, n: "Restorán o local de comida", d: "Cocina y atención en un local", claves: ["restoran", "restaurant", "cafeteria", "local de comida", "picada", "pizzeria", "sushi", "panader", "pasteleria\\b", "fuente de soda"] },
    foodtruck: { rubro: "gastronomia", n: "Food truck o carro", d: "Carro de comida en la calle o en ferias", claves: ["food ?truck", "carro de comida", "carrito", "sangucheria movil"] },
    casa: { rubro: "gastronomia", n: "Cocina desde la casa", d: "Microempresa familiar, pedidos por redes", claves: ["desde (mi|la) casa", "en mi casa", "casera", "tortas", "por encargo", "pedidos por"] },

    // --- agro ---
    cultivos: { rubro: "agro", porDefecto: true, n: "Cultivos y frutales", d: "Huertos, frutales, hortalizas", claves: ["cultivo", "huerto", "frutal", "cerez", "palto", "manzan", "arandan", "hortaliza", "siembra", "cosecha", "fruta"] },
    ganaderia: { rubro: "agro", n: "Ganadería", d: "Vacunos, ovinos, cerdos o cabras", claves: ["ganad", "vacuno", "bovino", "ovino", "oveja", "vaca", "cerdo", "caprino", "lecher"] },
    elabora: { rubro: "agro", n: "Vino, quesos y conservas", d: "Elaboras lo que produces", claves: ["vino", "vina\\b", "queso", "mermelada", "conserva", "miel\\b", "embutido", "agroindustria", "elaboro"] },

    // --- pesca ---
    artesanal: { rubro: "pesca", porDefecto: true, n: "Pesca artesanal", d: "Con tu lancha o bote", claves: ["pescador", "pesca artesanal", "pesco\\b", "lancha", "bote\\b", "caleta", "embarcacion"] },
    orilla: { rubro: "pesca", n: "Orilla y buceo", d: "Recolector de orilla, alguero o buzo mariscador", claves: ["alga(s)?\\b", "luga\\b", "recolector", "buzo", "mariscador", "orilla"] },
    acuicultura: { rubro: "pesca", n: "Acuicultura", d: "Centros de cultivo en el mar o en tierra", claves: ["acuicul", "centro de cultivo", "salmon", "mitilicultura", "chorito", "mejillon", "ostion", "ostra"] },

    // --- manufactura ---
    taller: { rubro: "manufactura", porDefecto: true, n: "Taller o fábrica", d: "Maestranza, muebles, textil, metal", claves: ["taller", "fabrica\\b", "maestranza", "metalurg", "soldadura", "torneria", "carpinter", "muebles", "textil", "confeccion"] },
    alimentos_ind: { rubro: "manufactura", n: "Fabricación de alimentos", d: "Planta o sala de elaboración", claves: ["fabrica de alimentos", "planta de alimentos", "envasado", "elaboramos", "conservas", "embutidos", "galletas"] },

    // --- turismo ---
    alojamiento: { rubro: "turismo", porDefecto: true, n: "Alojamiento", d: "Cabañas, hostal, hotel o camping", claves: ["cabana", "hostal", "hospedaje", "hotel", "camping", "residencial", "airbnb", "alojamiento"] },
    aventura: { rubro: "turismo", n: "Turismo aventura", d: "Rafting, kayak, cabalgatas, trekking", claves: ["rafting", "kayak", "cabalgata", "trekking", "canopy", "parapente", "aventura", "escalada"] },
    tours: { rubro: "turismo", n: "Tours y agencia", d: "Excursiones, city tours, agencia de viajes", claves: ["tour(s)?\\b", "excursion", "agencia de viaje", "guia turistic"] },

    // --- servicios ---
    profesional: { rubro: "servicios", porDefecto: true, n: "Servicios profesionales", d: "Consultoría, contabilidad, diseño, agencia", claves: ["consultor", "asesor", "contador", "contabilidad", "abogad", "diseno", "agencia", "marketing", "arquitect"] },
    software: { rubro: "servicios", n: "Software y tecnología", d: "Desarrollo, plataformas, soporte TI", claves: ["software", "desarrollo web", "programa", "informatic", "tecnologia", "saas", "plataforma"] },

    // --- salud ---
    consulta: { rubro: "salud", porDefecto: true, n: "Atención de pacientes", d: "Consulta, kinesiología, psicología, dental", claves: ["paciente", "consulta", "kinesiolog", "psicolog", "dentista", "dental", "nutricionista", "medic", "clinica", "fonoaudiolog", "enfermer"] },
    estetica: { rubro: "salud", n: "Peluquería y estética", d: "Salón, barbería, manicure, spa", claves: ["peluquer", "estetica", "barberia", "manicure", "masaje", "spa\\b", "belleza"] },
    eleam: { rubro: "salud", n: "Residencia de adultos mayores", d: "Establecimiento de larga estadía (ELEAM)", claves: ["adulto(s)? mayor(es)?", "eleam", "hogar de ancianos", "residencia", "geriatr"] },
  },

  // Lo que no se deduce del rubro ni del lugar: depende de QUÉ haces o con qué.
  // Un permiso con `si` no se muestra como exigencia hasta que la condición sea
  // verdadera, y mientras tanto la web pregunta. `claves` deja que el relato la
  // responda solo. `rubros` = en qué áreas tiene sentido leerla del relato.
  // `cuando` = la pregunta corre aunque ningún permiso cuelgue de ella, si esa
  // actividad está prendida y la que `activa` no.
  condiciones: {
    alimentos: {
      rubros: ["transporte"],
      pregunta: "¿Transportas alimentos que necesiten frío?",
      nota: "Si llevas carga refrigerada o congelada, el vehículo necesita su propia autorización sanitaria.",
      claves: ["refrigerad", "congelad", "cadena de frio", "alimento", "perecible", "comida"],
    },
    peligrosa: {
      rubros: ["transporte"],
      pregunta: "¿Transportas carga peligrosa?",
      nota: "Combustibles, químicos, inflamables o explosivos.",
      claves: ["peligros", "quimic", "combustible", "explosiv", "inflamab", "corrosiv"],
    },
    tonelaje: {
      rubros: ["transporte"],
      pregunta: "¿Alguno de tus vehículos pasa los 3.500 kg de peso bruto?",
      nota: "Un camión 3/4 queda por debajo. Un tracto o una rampla, por encima. Si pasas ese peso, se suma la guía de carga mayor.",
      claves: [],
      cuando: "fletes",
      activa: "mayor",
    },
    alcohol: {
      rubros: ["gastronomia", "comercio", "agro"],
      pregunta: "¿Vendes o produces bebidas alcohólicas?",
      nota: "Cerveza, vino o destilados, aunque sea acompañando la comida.",
      claves: ["alcohol", "cerveza", "vino\\b", "vinos\\b", "botilleria", "\\bbar\\b", "\\bpub\\b", "destilad", "chicha"],
    },
    vende_alimentos: {
      rubros: ["comercio"],
      pregunta: "¿Vendes alimentos?",
      nota: "Abarrotes, frutas y verduras, carnes, pan o comida preparada.",
      claves: ["almacen", "minimarket", "abarrote", "alimento", "verdura", "carniceria", "\\bpan\\b", "comida", "fiambreria"],
    },
    apps: {
      rubros: ["gastronomia", "comercio"],
      pregunta: "¿Vendes por apps de delivery o marketplaces?",
      nota: "Rappi, PedidosYa, Uber Eats, Mercado Libre y similares.",
      claves: ["rappi", "pedidos ?ya", "uber ?eats", "app(s)? de delivery", "marketplace", "mercado libre"],
    },
    subcontrato: {
      rubros: ["construccion"],
      pregunta: "¿Trabajas como contratista o subcontratista de otra empresa?",
      nota: "Por ejemplo, haces una parte de una obra que contrató una constructora.",
      claves: ["subcontrat", "constructora", "empresa principal", "mandante"],
    },
    plaguicidas: {
      rubros: ["agro"],
      pregunta: "¿Aplicas plaguicidas en tus cultivos?",
      nota: "Herbicidas, fungicidas, insecticidas u otros agroquímicos.",
      claves: ["plaguicida", "pesticida", "fumig", "agroquimic", "fitosanitari", "herbicida"],
    },
    datos: {
      rubros: ["servicios", "salud", "comercio"],
      pregunta: "¿Guardas datos personales de tus clientes o usuarios?",
      nota: "Nombres, RUT, correos, fichas, historial de compras o de atención.",
      claves: ["datos personales", "base de datos", "datos de (mis )?clientes", "\\bcrm\\b", "fichas clinicas"],
    },
  },

  permisos: {
    fletes: [
      {
        t: "Inicio de actividades con el giro 492300",
        d: "Transporte de carga por carretera. No hay un permiso sectorial aparte para fletar dentro del país.",
        norma: "SII, giro 492300",
        url: "https://www.sii.cl/documentos/normativa_ddrr/2025/temuco/reso562_79930.pdf",
        v: "texto_leido",
        multa: "Caso Temuco: $2,4 millones y 6 días de clausura",
        reemplaza: "Inicio de actividades en el SII",
        aplica: "nacional",
        donde: "Uno por RUT, en el SII, aunque trabajes en varias regiones.",
      },
      {
        t: "Guía de despacho o factura en cada traslado",
        d: "Aunque no haya venta. El 96% de las infracciones en los controles del SII fue por viajar sin guía.",
        norma: "Código Tributario, art. 97 N°17; Res. Ex. SII 110/2024",
        url: "https://www.sii.cl/noticias/2024/021224noti02smn.htm",
        v: "texto_leido",
        multa: "De 1% a 100% de 1 UTA, o hasta el triple del impuesto eludido",
      },
      {
        t: "Revisión técnica vigente",
        d: "Semestral si es un vehículo de carga de más de 1.750 kg.",
        norma: "DS 156/1990 MTT, art. 7",
        url: "https://iura.cl/dto-156-mtt/7",
        v: "texto_leido",
        multa: "Infracción grave: 1 a 1,5 UTM (Ley 18.290, art. 200 N°18)",
      },
      {
        t: "Licencia clase B",
        d: "Hasta 3.500 kg de peso bruto vehicular. Sobre eso necesitas A4 profesional.",
        norma: "Ley 18.290 de Tránsito, art. 12",
        url: "https://www.chileatiende.gob.cl/fichas/20592",
        v: "secundaria",
      },
      {
        t: "Remolque inscrito en el Registro Civil",
        d: "Solo si tu remolque pesa 3.860 kg o más. Sin el certificado no puedes hacer la revisión técnica.",
        norma: "Ley 19.872",
        url: "https://chile.justia.com/nacionales/leyes/ley-n-19-872/gdoc",
        v: "texto_leido",
        multa: "1 a 8 UTM al propietario",
      },
      { t: "Permiso específico para mudanzas", d: "Lo buscamos y no encontramos uno.", norma: "Sin norma identificada", v: "no_confirmado" },
    ],
    ultima: [
      {
        t: "Lo que te debe dar la plataforma",
        d: "Seguro de bienes de mínimo 50 UF al año, casco, rodilleras y coderas certificados, y capacitación.",
        norma: "Código del Trabajo, art. 152 quinquies F (Ley 21.431)",
        // inv-6 §1.1 lo marca [CONFIRMADO], pero no dejo la URL del texto de la
        // norma. Sin enlace no mostramos texto_leido: queda secundaria hasta que
        // tengamos el enlace a LeyChile.
        v: "secundaria",
      },
      {
        t: "Cotizar para quedar cubierto por accidentes del trabajo",
        d: "Si eres independiente, te cubres al cotizar en la Operación Renta, y la cobertura parte el 1 de julio.",
        norma: "Código del Trabajo, art. 152 quáter Y; Ley 16.744",
        url: "https://www.isl.gob.cl/beneficios/ley-n21-431-para-empresas-y-trabajadores-as-de-plataformas-digitales-de-servicios/",
        v: "texto_leido",
        multa: "Sin cotizar, respondes con tu patrimonio ante un accidente",
      },
      { t: "Licencia clase C para moto", d: "", norma: "Ley 18.290 de Tránsito", url: "https://practicatest.cl/blog/licencias-de-conducir/licencia-conduccion-delivery-chile", v: "secundaria" },
    ],
    mayor: [
      {
        t: "Guía de despacho en cada traslado",
        d: "Lo mismo que en los fletes.",
        norma: "Código Tributario, art. 97 N°17",
        url: "https://www.sii.cl/noticias/2024/021224noti02smn.htm",
        v: "texto_leido",
      },
      { t: "Jornada de choferes de máximo 180 horas al mes", d: "Distribuidas en al menos 21 días.", norma: "Código del Trabajo, art. 25 bis (Ley 21.755)", url: "https://dt.gob.cl/portal/1628/w3-article-60075.html", v: "secundaria" },
      { t: "Licencia A5 para carga peligrosa", d: "Además de los requisitos del vehículo y sus rótulos.", norma: "DS 298", url: "https://www.bcn.cl/leychile/navegar?idNorma=151009", v: "secundaria", si: "peligrosa" },
      {
        t: "Vehículo apto para alimentos refrigerados",
        d: "Carrocería cerrada, equipo de frío y termómetro legible desde afuera, con autorización sanitaria del vehículo.",
        norma: "DS 977/1996, art. 68",
        url: "https://iura.cl/dto-977-minsal/68",
        v: "texto_leido",
        si: "alimentos",
        // inv-6 §3.3: la autorización la otorga la SEREMI de Salud del domicilio
        // del propietario, con visita inspectiva (ChileAtiende, ficha 16583).
        aplica: "domicilio",
        donde: "La autorización la da la SEREMI de Salud del domicilio del dueño del vehículo.",
      },
    ],
    internacional: [
      { t: "Permisos originario y complementario de SUBTRANS", d: "Para el transporte internacional terrestre.", norma: "ATIT, DS 257/1991 RREE", url: "https://www.chileatiende.gob.cl/fichas/3916-permiso-complementario-para-transporte-internacional-terrestre", v: "secundaria" },
      {
        t: "RC por daños a terceros no transportados",
        d: "No tenerla vigente es infracción gravísima. No tener la de daños a la carga es infracción media.",
        norma: "ATIT, Segundo Protocolo de Infracciones (DS 155/2009 RREE)",
        url: "https://www.aduana.cl/aduana/site/artic/20120405/pags/20120405174207.html",
        v: "texto_leido",
        multa: "Infracción gravísima",
      },
      { t: "Montos mínimos de cobertura", d: "No los encontramos: pregúntaselos a tu corredor.", norma: "ATIT, Anexo III", v: "no_confirmado" },
    ],
    drones: [
      { t: "Certificado de operador (AOC)", d: "Sin AOC la DGAC no autoriza operaciones comerciales desde 2021.", norma: "DAN 119 y DAN 137", url: "https://www.chileatiende.gob.cl/fichas/4484/1/pdf", v: "texto_leido" },
      {
        t: "Registro de cada dron en la DGAC",
        d: "Con fabricante, modelo, número de serie y peso máximo de despegue.",
        norma: "DAN 151, cap. C (151.201 a 151.205)",
        url: "https://www.academiadronchile.cl/dan-151-norma-drones-areas-pobladas/",
        v: "secundaria",
      },
      { t: "Credencial de piloto", d: "30 horas teóricas y 5 prácticas. Dura 36 meses.", norma: "DAN 151 y DAN 137", url: "https://www.diariooficial.interior.gob.cl/publicaciones/2025/03/05/44091/01/2616296.pdf", v: "secundaria" },
      {
        t: "Autorización por zona en SIGO",
        d: "Para cada zona y período. Soltar objetos requiere autorización aparte.",
        norma: "DAN 151, 151.101(b) y 151.103(g)(9)",
        url: "https://www.academiadronchile.cl/dan-151-norma-drones-areas-pobladas/",
        v: "secundaria",
        // inv-7, paso 5: autorización de operación en SIGO para cada zona y período.
        aplica: "operacion",
        donde: "Una por cada zona y período en que vueles, no una para toda la empresa.",
      },
      {
        t: "RC a terceros aprobada por la JAC",
        d: "Mínimo 2,5 UF por kg. El trámite es gratis y toma unos 3 días hábiles.",
        norma: "Código Aeronáutico, arts. 155 y 158",
        url: "https://www.chileatiende.gob.cl/fichas/64817/1/pdf",
        v: "texto_leido",
        multa: "5 a 500 ingresos mínimos y cancelación de licencias (art. 185)",
      },
    ],
    estado: [P_COMUN.registroProveedores, P_COMUN.fielCumplimiento],

    // --- construcción ---
    obras: [
      {
        t: "Permiso de la Dirección de Obras antes de empezar",
        d: "Toda obra de edificación necesita permiso de la DOM de la comuna donde está. Una ampliación de hasta 100 m² va como obra menor, con trámite simplificado. Lo tramita el dueño de la obra: pídeselo antes de empezar.",
        norma: "LGUC (DFL 458), art. 116; OGUC, art. 5.1.4",
        url: "https://www.bcn.cl/leychile/navegar?idNorma=13560",
        v: "secundaria",
        aplica: "operacion",
        donde: "En la Dirección de Obras de cada comuna donde tengas una obra.",
      },
      {
        t: "Certificado F30-1 de la Dirección del Trabajo",
        d: "La empresa principal responde por las deudas laborales y previsionales de sus contratistas, y por eso te va a pedir este certificado, que acredita que estás al día. Cuesta $2.200 en línea.",
        norma: "Código del Trabajo, arts. 183-A a 183-E (Ley 20.123)",
        url: "https://www.bcn.cl/leychile/navegar?idNorma=257655",
        v: "secundaria",
        si: "subcontrato",
      },
    ],
    instalaciones: [
      {
        t: "Licencia de instalador autorizado por la SEC",
        d: "Gratis, en el sitio de la SEC con ClaveÚnica y tu título. La clase de licencia tiene que calzar con la potencia de la instalación que intervienes.",
        norma: "SEC, ficha ChileAtiende 2662",
        url: "https://www.chileatiende.gob.cl/fichas/2662-licencia-de-instalador-electrico",
        v: "secundaria",
        aplica: "nacional",
        donde: "Una sola licencia, personal, para todo el país.",
      },
      {
        t: "Declarar cada instalación en la SEC (TE1)",
        d: "Al terminar, el instalador autorizado la declara en línea en el E-Declarador de la SEC. La respuesta toma unos 10 días hábiles.",
        norma: "SEC, ficha ChileAtiende 2656",
        url: "https://www.chileatiende.gob.cl/fichas/2656-declaracion-de-instalaciones-a-traves-de-e-declarador",
        v: "secundaria",
      },
    ],
    obra_publica: [
      {
        t: "Inscripción en el Registro Nacional de Contratistas del MINVU",
        d: "Para ejecutar obras del MINVU y los SERVIU. Se pide en línea o en la SEREMI de Vivienda de tu domicilio, y caduca a los 6 años.",
        norma: "DS 127 (modifica el DS 330/1975 MINVU)",
        url: "https://www.chileatiende.gob.cl/fichas/5110-inscripcion-en-el-registro-nacional-de-contratistas",
        v: "secundaria",
        aplica: "domicilio",
        quien: "SEREMI de Vivienda de {region}",
        donde: "Si la pides en oficina, va en la SEREMI de Vivienda de tu domicilio.",
      },
      P_COMUN.registroProveedores,
      P_COMUN.fielCumplimiento,
    ],

    // --- comercio ---
    local: [
      P_COMUN.informeSanitario,
      { ...P_COMUN.autSanitaria, si: "vende_alimentos" },
      P_COMUN.alcoholes,
      P_COMUN.datos,
    ],
    feria: [
      P_COMUN.bnup,
      {
        t: "Autorización sanitaria para vender alimentos en la calle",
        d: "Si tu puesto vende alimentos, la SEREMI de Salud tiene un trámite propio para vendedores ambulantes.",
        norma: "SEREMI de Salud, ficha ChileAtiende 16578",
        url: "https://www.chileatiende.gob.cl/fichas/16578",
        v: "secundaria",
        si: "vende_alimentos",
      },
    ],
    online: [
      P_COMUN.plataformas,
      {
        t: "Respetar el derecho a retracto de 10 días",
        d: "Si vendes a distancia, el cliente puede arrepentirse dentro de 10 días desde que recibe el producto, salvo que antes de la compra informes de forma clara que no lo aceptas.",
        norma: "Ley 19.496 del Consumidor, art. 3 bis",
        url: "https://www.sernac.cl/portal/604/w3-propertyvalue-20982.html",
        v: "secundaria",
      },
      {
        t: "Boleta en cada venta, también la de redes sociales",
        d: "Vender por Instagram o WhatsApp sin boleta tiene multa y clausura, que desde la Ley 21.713 puede ser del perfil o del sitio web.",
        norma: "Código Tributario, art. 97 N°10 (Ley 21.713)",
        url: "https://www.sii.cl/normativa_legislacion/circulares/2025/circu33.pdf",
        v: "secundaria",
      },
      P_COMUN.datos,
    ],

    // --- gastronomía ---
    restoran: [P_COMUN.autSanitaria, P_COMUN.alcoholes, { ...P_COMUN.plataformas, si: "apps" }],
    foodtruck: [
      {
        t: "Autorización sanitaria del carro",
        d: "Un carro sin conexión a agua y alcantarillado solo puede vender lo que lista el reglamento, y necesita estanque de agua potable de 100 litros o más, frío entre 0 y 5 °C, baño a 75 metros o menos y un lugar fijado por la municipalidad.",
        norma: "DS 977/1996, arts. 6 y 74 b",
        url: "https://iura.cl/dto-977-minsal/74-b",
        v: "texto_leido",
        multa: "Hasta 1.000 UTM, clausura y decomiso (Código Sanitario, art. 174)",
      },
      P_COMUN.bnup,
      {
        t: "Revisión técnica y permiso de circulación",
        d: "Si el carro circula: permiso de circulación anual en cualquier municipalidad, y revisión técnica.",
        norma: "DL 3.063, art. 12; DS 156/1990 MTT, art. 7",
        url: "https://iura.cl/dto-156-mtt/7",
        v: "texto_leido",
        multa: "Infracción grave: 1 a 1,5 UTM (Ley 18.290, art. 200)",
        aplica: "vehiculo",
        donde: "Uno por cada carro o vehículo que circule.",
      },
      { ...P_COMUN.plataformas, si: "apps" },
    ],
    casa: [
      {
        t: "Inscripción como Microempresa Familiar (MEF)",
        d: "Si trabajas en tu casa, con hasta 5 trabajadores de fuera de la familia y activos de hasta 1.000 UF, la municipalidad no te aplica la zonificación. En un condominio, necesitas además la autorización del comité.",
        norma: "Ley 19.749; DS 102/2002 Hacienda, arts. 2 a 4",
        url: "https://www.sii.cl/documentos/circulares/2002/circu60.pdf",
        v: "texto_leido",
        aplica: "domicilio",
        quien: "Municipalidad de {comuna}",
        donde: "En la municipalidad de la casa donde cocinas.",
      },
      {
        t: "Autorización sanitaria para cocinar en tu casa",
        d: "Ser MEF te libra de la zonificación, no de la autorización sanitaria. Tortas con crema, hamburguesas y platos con cocción son de alto riesgo. Para una MEF el arancel parte en $34.900.",
        norma: "DS 977/1996, art. 6; DS 102/2002, art. 4; Res. Ex. 331/2026",
        url: "https://www.chileatiende.gob.cl/fichas/172-autorizacion-sanitaria-de-alimentos",
        v: "texto_leido",
        multa: "Hasta 1.000 UTM, clausura y decomiso (Código Sanitario, art. 174)",
        aplica: "domicilio",
        quien: "SEREMI de Salud de {region}",
        donde: "La da la SEREMI de Salud de la región donde está tu casa.",
      },
      { ...P_COMUN.plataformas, si: "apps" },
    ],

    // --- agro ---
    cultivos: [
      {
        t: "Credencial de aplicador de plaguicidas del SAG",
        d: "Para aplicar plaguicidas de uso agrícola: apruebas un curso con un proveedor de capacitación y pides la credencial en la oficina regional del SAG.",
        norma: "Res. Ex. SAG 7.093/2025; ficha ChileAtiende 2569",
        url: "https://www.chileatiende.gob.cl/fichas/2569-credencial-de-reconocimiento-como-aplicador-de-plaguicidas-de-uso-agricola",
        v: "secundaria",
        si: "plaguicidas",
      },
    ],
    ganaderia: [
      {
        t: "Inscripción del predio en el SAG (RUP)",
        d: "Cada establecimiento con animales se inscribe en el SAG con el Formulario de Inscripción de Establecimientos y recibe su Rol Único Pecuario, que se usa para registrar los movimientos de animales.",
        norma: "SAG, ficha ChileAtiende 16306",
        url: "https://www.chileatiende.gob.cl/fichas/16306-inscripcion-de-establecimientos-pecuarios",
        v: "secundaria",
        aplica: "cada_local",
        donde: "Uno por cada predio o establecimiento con animales.",
      },
      {
        t: "Declaración anual de existencia animal (DEA)",
        d: "Cada año declaras al SAG cuántos animales tienes en cada predio inscrito.",
        norma: "SAG, ficha ChileAtiende 16313",
        url: "https://www.chileatiende.gob.cl/fichas/16313",
        v: "secundaria",
      },
    ],
    elabora: [P_COMUN.autSanitaria, { ...P_COMUN.alcoholes, t: "Comunicación de inicio de actividades al SAG (Ley de Alcoholes)", d: "Si produces o vendes bebidas alcohólicas, comunicas tu inicio de actividades al SAG. Cuesta 0,14 UTM más IVA y no vence." }],

    // --- pesca ---
    artesanal: [
      P_COMUN.rpa,
      {
        t: "Matrícula de la embarcación en la Capitanía de Puerto",
        d: "Las naves menores (50 TRG o menos) se inscriben en la Capitanía de Puerto, que da el certificado de matrícula que va a bordo.",
        norma: "DL 2.222 Ley de Navegación, arts. 4, 11 y 15",
        url: "https://www.bcn.cl/leychile/navegar?idNorma=6855",
        v: "secundaria",
        aplica: "vehiculo",
        donde: "Una por cada embarcación.",
      },
      {
        t: "Licencia de pescador o título de patrón",
        d: "Las naves menores las manda un patrón con título; la pesca artesanal requiere licencia de la Autoridad Marítima.",
        norma: "DL 2.222, arts. 71 y 72",
        url: "https://www.bcn.cl/leychile/navegar?idNorma=6855",
        v: "secundaria",
      },
      {
        t: "Zarpe en cada salida",
        d: "Toda nave necesita autorización de zarpe, con los papeles en orden y las condiciones de seguridad conformes.",
        norma: "DL 2.222, art. 22",
        url: "https://www.bcn.cl/leychile/navegar?idNorma=6855",
        v: "secundaria",
      },
    ],
    orilla: [P_COMUN.rpa],
    acuicultura: [
      {
        t: "Concesión de acuicultura y aprobación del proyecto técnico",
        d: "Para cultivar en el mar necesitas concesión. La Subpesca evalúa tu proyecto técnico y lo aprueba o rechaza por resolución.",
        norma: "Subpesca, ficha ChileAtiende 3745",
        url: "https://www.chileatiende.gob.cl/fichas/3745-aprobacion-del-proyecto-tecnico-de-una-concesion-acuicola",
        v: "secundaria",
        aplica: "operacion",
        donde: "Una por cada centro de cultivo.",
      },
      {
        t: "Registro Nacional de Acuicultura, si tu centro no necesita concesión",
        d: "Si cultivas en tierra o en un lugar que no requiere concesión, te inscribes igual en el Registro Nacional de Acuicultura de Sernapesca.",
        norma: "Sernapesca, ficha ChileAtiende 2902",
        url: "https://www.chileatiende.gob.cl/fichas/2902-inscribirse-en-el-registro-nacional-de-acuicultura-de-centros-que-no-requieren-concesion-de-acuicultura",
        v: "secundaria",
      },
    ],

    // --- manufactura ---
    taller: [
      {
        t: "Calificación industrial de la SEREMI de Salud",
        d: "Verifica que tu taller o fábrica esté donde el plan regulador permite esa actividad. Con ella tramitas el permiso de construcción y la patente.",
        norma: "SEREMI de Salud, ficha ChileAtiende 169",
        url: "https://www.chileatiende.gob.cl/fichas/169-calificacion-de-industrias-infraestructura-y-actividades-de-impacto-similar-al-industrial",
        v: "secundaria",
        aplica: "cada_local",
        donde: "Una por cada planta o taller.",
      },
      P_COMUN.informeSanitario,
    ],
    alimentos_ind: [P_COMUN.autSanitaria],

    // --- turismo ---
    alojamiento: [P_COMUN.sernatur],
    aventura: [{ ...P_COMUN.sernatur, multa: "5 a 20 UTM por operar turismo aventura sin registro" }],
    tours: [],

    // --- servicios ---
    profesional: [P_COMUN.datos],
    software: [P_COMUN.datos],

    // --- salud ---
    consulta: [
      {
        t: "Inscripción en el Registro de Prestadores Individuales de Salud",
        d: "En la Superintendencia de Salud, gratis y sin adjuntar documentos. No es requisito para ejercer, pero sin ella no puedes dar prestaciones GES.",
        norma: "Superintendencia de Salud, ficha ChileAtiende 8584",
        url: "https://www.chileatiende.gob.cl/fichas/8584-registro-nacional-de-prestadores-individuales-de-salud",
        v: "secundaria",
        aplica: "nacional",
        donde: "Una por profesional, para todo el país.",
      },
      P_COMUN.datos,
    ],
    estetica: [P_COMUN.informeSanitario],
    eleam: [
      {
        t: "Autorización sanitaria del ELEAM",
        d: "Una residencia de larga estadía para personas mayores no puede funcionar sin autorización de la SEREMI de Salud de la región donde está.",
        norma: "DS 20/2021 Minsal (reemplazó al DS 14/2010)",
        url: "https://www.bcn.cl/leychile/navegar?idNorma=1182129",
        v: "secundaria",
        aplica: "cada_local",
        donde: "Una por cada residencia, en la SEREMI de Salud de su región.",
      },
    ],
  },

  // Catálogo de seguros. ramos = cómo se elige al corredor (ver scripts/build_data.py).
  seguros: {
    soap: { n: "SOAP", d: "Obligatorio para todo vehículo. Cubre muerte y lesiones de personas, no daños materiales ni la carga.", sinCorredor: true },
    carga: { n: "Seguro de carga", d: "El Código de Comercio presume la culpa del transportista si la carga se daña o se pierde. Incluye robo.", ramos: "Transporte terrestre (ramo 17)" },
    rc: { n: "Responsabilidad civil", d: "Daños que causas a terceros con tu actividad.", dt: "Daños que causas a terceros. En 2021 la Corte Suprema condenó a un conductor y su empresa a pagar $143 millones.", ramos: "RC industria y comercio (ramo 15)" },
    flota: { n: "Vehículos y flota", d: "Daños a tus vehículos y su responsabilidad civil.", ramos: "Vehículos motorizados (ramos 10 y 16)" },
    accidentes: { n: "Accidentes personales", d: "Para ti o para quienes trabajan contigo sin contrato.", ramos: "Accidentes personales (ramos 31, 110 y 210)" },
    dron: { n: "RC y casco del dron", d: "La RC ante la JAC es obligatoria. No existe en Chile un seguro de carga para drones.", ramos: "Casco aéreo (ramo 12), una aproximación", debil: true },
    garantia: { n: "Póliza de garantía", d: "Reemplaza la boleta bancaria en licitaciones y contratos, sin inmovilizar tu capital.", ramos: "Garantía (ramo 24)" },
    incendio: { n: "Incendio", d: "Tu local, mercadería e instalaciones.", ramos: "Incendio (ramos 1 y 3)" },
    terremoto: { n: "Terremoto y naturaleza", d: "En Chile se contrata aparte del incendio.", ramos: "Terremoto y riesgos de la naturaleza (ramos 4 y 6)" },
    perdida: { n: "Pérdida de beneficios", d: "Lo que dejas de ganar si un siniestro te obliga a parar.", ramos: "Pérdida de beneficios (ramos 2 y 5)" },
    robo: { n: "Robo", d: "Mercadería, equipos y dinero en tu local.", ramos: "Robo (ramo 8)" },
    cristales: { n: "Cristales", d: "Vitrinas y ventanales.", ramos: "Cristales (ramo 9)" },
    trc: { n: "Todo riesgo construcción", d: "Daños a la obra mientras se construye.", ramos: "Todo riesgo construcción y montaje (ramo 21)" },
    contratista: { n: "Equipo de contratista", d: "Maquinaria y herramientas que llevas a la obra.", ramos: "Equipo contratista (ramo 20)" },
    maquinaria: { n: "Avería de maquinaria", d: "Fallas de hornos, cámaras de frío, tornos y otras máquinas.", ramos: "Avería de maquinaria (ramo 22)" },
    electronico: { n: "Equipo electrónico", d: "Computadores, servidores y equipos de diagnóstico.", ramos: "Equipo electrónico (ramo 23)" },
    rc_prof: { n: "RC profesional", d: "Reclamos por errores en tu trabajo o tu asesoría.", ramos: "RC profesional (ramo 14)" },
    agricola: { n: "Seguro agrícola", d: "Heladas, sequía y otros riesgos de la cosecha.", ramos: "Seguro agrícola (ramo 35)" },
    casco_mar: { n: "Casco de la embarcación", d: "Daños a tu lancha o embarcación.", ramos: "Casco marítimo (ramo 11)" },
    carga_mar: { n: "Carga marítima", d: "Lo que transportas por mar.", ramos: "Transporte marítimo (ramo 18)" },
  },

  segurosPorModo: {
    fletes: { ob: ["soap"], rec: ["carga", "rc"] },
    ultima: { ob: ["soap"], rec: ["accidentes", "rc"] },
    mayor: { ob: ["soap"], rec: ["carga", "flota", "rc"] },
    internacional: { ob: ["rc", "carga"], rec: [] },
    drones: { ob: ["dron"], rec: ["accidentes"] },
    estado: { ob: [], rec: ["garantia"] },
    // Desde acá, "rec" es criterio del equipo: ningún seguro de estos rubros es
    // exigido por ley para la actividad (salvo el SOAP del vehículo que circula).
    obras: { ob: [], rec: ["trc", "contratista", "rc", "accidentes"] },
    instalaciones: { ob: [], rec: ["rc", "contratista", "accidentes"] },
    obra_publica: { ob: [], rec: ["garantia", "trc"] },
    local: { ob: [], rec: ["incendio", "robo", "terremoto", "cristales", "rc"] },
    feria: { ob: [], rec: ["rc", "robo"] },
    online: { ob: [], rec: ["rc", "robo"] },
    restoran: { ob: [], rec: ["incendio", "rc", "maquinaria", "terremoto"] },
    foodtruck: { ob: ["soap"], rec: ["rc", "incendio"] },
    casa: { ob: [], rec: ["rc"] },
    cultivos: { ob: [], rec: ["agricola", "maquinaria", "incendio"] },
    ganaderia: { ob: [], rec: ["agricola", "flota"] },
    elabora: { ob: [], rec: ["incendio", "maquinaria", "rc"] },
    artesanal: { ob: [], rec: ["casco_mar", "accidentes", "rc"] },
    orilla: { ob: [], rec: ["accidentes"] },
    acuicultura: { ob: [], rec: ["casco_mar", "rc", "accidentes"] },
    taller: { ob: [], rec: ["incendio", "maquinaria", "perdida", "rc"] },
    alimentos_ind: { ob: [], rec: ["incendio", "maquinaria", "rc", "perdida"] },
    alojamiento: { ob: [], rec: ["incendio", "terremoto", "rc"] },
    aventura: { ob: [], rec: ["accidentes", "rc"] },
    tours: { ob: [], rec: ["rc", "accidentes"] },
    profesional: { ob: [], rec: ["rc_prof", "electronico"] },
    software: { ob: [], rec: ["rc_prof", "electronico"] },
    consulta: { ob: [], rec: ["rc_prof", "electronico", "incendio"] },
    estetica: { ob: [], rec: ["rc", "incendio"] },
    eleam: { ob: [], rec: ["rc", "incendio", "accidentes"] },
  },

  drones: {
    zonas: {
      // Cada cifra afirmada acá lleva su fuente a la vista: el 80-85% y el caso de
      // Laja son datos de terceros, no lectura de norma (inv-7 §5 y §2).
      despoblada: {
        luz: "verde",
        t: "Puedes operar",
        d: "En faenas de zonas no pobladas, con AOC, dron registrado, credencial y RC aprobada por la JAC. Ahí vuela el 80–85% de las operaciones autorizadas.",
        fuente: { t: "Presentación de la DGAC ante la CLAC, abril de 2026", url: "https://clac-lacac.org/wp-content/uploads/2026/04/GE61-Pr02.pdf" },
      },
      rural: {
        luz: "amarillo",
        t: "Solo como operación experimental",
        d: "Delivery rural autorizado caso a caso. Precedente: Walmart Chile con Osiris en Laja, septiembre de 2026.",
        fuente: { t: "Emol, 8 de septiembre de 2026", url: "https://www.emol.com/noticias/Economia/2026/09/08/1210842/drones-delivery-chile-supermercados.html" },
      },
      urbana: {
        luz: "rojo",
        t: "Hoy no hay vía legal",
        d: "El delivery urbano con drones no está permitido. La DAN 151 Ed. 4 sigue en borrador.",
        fuente: { t: "Borrador DAN 151 Ed. 4 (DGAC), en consulta y no vigente", url: "https://www.dgac.gob.cl/wp-content/uploads/2026/04/DAN-151-ED4-24MAR2026-Opinin.pdf" },
      },
    },
    rcMinimaUfPorKg: 2.5,
    responsabilidadUfPorKg: 5,
  },

  // Casos de demo: el fletero trabaja en tres regiones; el pescador, en una sola.
  casos: [
    {
      boton: "un fletero de Victoria",
      texto: "Mi empresa está registrada en Victoria y tengo una bodega en Temuco. Hago fletes de Victoria a Temuco para tiendas y también hago repartos en Los Ángeles y Chillán. Quiero probar drones para llevar repuestos a un fundo.",
    },
    {
      boton: "pesca artesanal en Los Lagos",
      texto: "Soy pescador artesanal. Pesco en Calbuco y Maullín con mi lancha y vendo en la caleta de Puerto Montt.",
    },
  ],
};
