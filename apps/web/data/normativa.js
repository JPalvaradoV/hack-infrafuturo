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

  // Las 10 áreas de la grilla. guia = tiene guía completa de permisos.
  // claves = expresiones regulares (sin tildes) que el asistente reconoce en el relato.
  // seguros = seguros típicos del rubro: criterio del equipo, no exigencia legal.
  rubros: [
    {
      id: "transporte", n: "Transporte y logística", d: "Fletes, reparto, carga y drones", guia: true,
      claves: ["flete", "camioneta", "camion(es)?\\b", "furgon", "mudanza", "reparto\\b", "delivery", "transporte", "carga\\b", "dron"],
      seguros: [],
    },
    {
      id: "construccion", n: "Construcción y obras", d: "Obras, remodelaciones, contratistas",
      claves: ["construc", "obra\\b", "obras\\b", "contratista", "remodela", "albanil", "gasfiter", "electricista"],
      seguros: ["trc", "contratista", "rc", "garantia", "accidentes"],
    },
    {
      id: "comercio", n: "Comercio y almacenes", d: "Tiendas, almacenes, venta al detalle",
      claves: ["almacen", "tienda", "negocio de barrio", "minimarket", "comercio", "botilleria", "ferreteria"],
      seguros: ["incendio", "robo", "terremoto", "cristales", "rc"],
    },
    {
      id: "gastronomia", n: "Gastronomía y alimentos", d: "Restoranes, cocinas, food trucks",
      claves: ["restoran", "restaurant", "cocina", "comida", "food ?truck", "panader", "pasteler", "cafeteria", "almuerzo"],
      seguros: ["incendio", "rc", "maquinaria", "robo", "terremoto"],
    },
    {
      id: "agro", n: "Agro y agroindustria", d: "Cultivos, frutales, ganado",
      claves: ["agricol", "campo\\b", "fundo", "cultivo", "huerto", "fruta", "ganad", "lecher", "vino", "viña"],
      seguros: ["agricola", "maquinaria", "incendio", "flota"],
    },
    {
      id: "pesca", n: "Pesca y acuicultura", d: "Pesca artesanal, cultivos marinos",
      claves: ["pesca", "pesco\\b", "pescador", "acuicul", "salmon", "mitilid", "chorito", "lancha", "bote", "caleta"],
      seguros: ["casco_mar", "carga_mar", "rc", "accidentes"],
    },
    {
      id: "manufactura", n: "Manufactura y talleres", d: "Talleres, fábricas, maestranzas",
      claves: ["taller", "fabrica", "maestranza", "manufactura", "carpinter", "metalurg", "torneria"],
      seguros: ["incendio", "maquinaria", "perdida", "rc"],
    },
    {
      id: "turismo", n: "Turismo y hotelería", d: "Hospedajes, cabañas, tours",
      claves: ["turis", "hotel", "hostal", "cabana", "hospedaje", "tour", "camping"],
      seguros: ["incendio", "terremoto", "rc", "accidentes"],
    },
    {
      id: "servicios", n: "Servicios profesionales y tecnología", d: "Consultoras, agencias, software",
      claves: ["consultor", "agencia", "software", "programa", "diseno", "marketing", "contador", "abogad", "informatic"],
      seguros: ["rc_prof", "electronico", "incendio"],
    },
    {
      id: "salud", n: "Salud y cuidado personal", d: "Consultas, centros, estética",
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

  // Permisos específicos de rubros sin guía completa, solo si están verificados.
  extras: {
    gastronomia: [
      {
        t: "Autorización sanitaria de la SEREMI de Salud",
        d: "Todo establecimiento que elabora o vende alimentos la necesita. Dura 3 años y se prorroga sola.",
        norma: "DS 977/1996, art. 6",
        url: "https://iura.cl/dto-977-minsal/6",
        v: "texto_leido",
        multa: "Hasta 1.000 UTM, clausura y decomiso (Código Sanitario, art. 174)",
      },
    ],
  },

  // Actividades dentro de transporte, el rubro con guía completa.
  modos: {
    // camion sin mas va a fletes: un camion 3/4 es carga liviana-mediana. Para
    // pasar a carga mayor hace falta el tonelaje, y eso se pregunta (condiciones).
    fletes: { n: "Fletes y mudanzas", d: "Camioneta, furgón o camión chico", claves: ["flete", "camioneta", "furgon", "camion(es)?\\b", "mudanza", "tiendas"] },
    ultima: { n: "Última milla", d: "Reparto en moto, bici o auto", claves: ["delivery", "repartidor", "reparto\\b", "motos?\\b", "bicicleta", "ultima milla", "courier", "app\\b"] },
    // Solo senales inequivocas de vehiculo pesado. Lo que se transporta ya no
    // activa este modo: "refrigerad" y "peligros" son condiciones, no modos.
    mayor: { n: "Carga mayor", d: "Tracto, rampla o sobre 3.500 kg", claves: ["tracto", "rampla", "semirremolque", "carga pesada", "alto tonelaje"] },
    internacional: { n: "Internacional", d: "Cruzas la frontera", claves: ["argentina", "bolivia", "peru", "internacional", "frontera", "mendoza"] },
    drones: { n: "Drones", d: "Vuelos con carga o servicios", claves: ["dron", "drones", "rpa"] },
    estado: { n: "Venderle al Estado", d: "Licitaciones en Mercado Público", claves: ["licitacion", "estado\\b", "municipio", "mercado publico", "municipalidad"] },
  },

  // Lo que no se deduce del rubro ni del lugar: depende de QUE transportas o de
  // que tan grande es tu vehiculo. Un permiso con `si` no se muestra como
  // exigencia hasta que la condicion sea verdadera, y mientras tanto la web
  // pregunta. `claves` deja que el relato la responda solo.
  condiciones: {
    alimentos: {
      pregunta: "¿Transportas alimentos que necesiten frío?",
      nota: "Si llevas carga refrigerada o congelada, el vehículo necesita su propia autorización sanitaria.",
      claves: ["refrigerad", "congelad", "cadena de frio", "alimento", "perecible", "comida"],
    },
    peligrosa: {
      pregunta: "¿Transportas carga peligrosa?",
      nota: "Combustibles, químicos, inflamables o explosivos.",
      claves: ["peligros", "quimic", "combustible", "explosiv", "inflamab", "corrosiv"],
    },
    tonelaje: {
      pregunta: "¿Alguno de tus vehículos pasa los 3.500 kg de peso bruto?",
      nota: "Un camión 3/4 queda por debajo. Un tracto o una rampla, por encima. Si pasas ese peso, se suma la guía de carga mayor.",
      claves: [],
      activa: "mayor",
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
    estado: [
      { t: "Inscripción en el Registro de Proveedores", d: "ChileCompra verifica tu inicio de actividades vigente.", norma: "DS 661/2024, arts. 145 y 148", url: "https://www.chilecompra.cl/wp-content/uploads/2025/02/Decreto-661_12-DIC-2024.pdf", v: "texto_leido" },
      {
        t: "Garantía de fiel cumplimiento",
        d: "5% del precio en contratos sobre 1.000 UTM. La de seriedad es excepcional.",
        norma: "DS 661/2024, art. 52",
        url: "https://www.chilecompra.cl/wp-content/uploads/2025/02/Decreto-661_12-DIC-2024.pdf",
        v: "texto_leido",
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
