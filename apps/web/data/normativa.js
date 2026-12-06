// Base curada de permisos y seguros de logística.
// Fuente: investigación del equipo del 5-dic-2026 (docs/investigacion-pivote/).
// Solo se enlazan URLs verificadas en esa investigación; el resto cita la norma.
// Orientación con fuentes, no asesoría legal.

const SII_CONTROLES = "https://www.sii.cl/noticias/2025/230725noti01pcr.htm";
const SII_TEMUCO =
  "https://www.sii.cl/documentos/normativa_ddrr/2025/temuco/reso562_79930.pdf";

window.NORMATIVA = {
  revisado: "2026-12-06",

  regiones: [
    // Norte a sur. c = código CMF; lugares = ciudades y comunas que reconoce el asistente.
    { c: 15, n: "Arica y Parinacota", lugares: ["arica", "putre"] },
    { c: 1, n: "Tarapacá", lugares: ["iquique", "alto hospicio", "pozo almonte"] },
    { c: 2, n: "Antofagasta", lugares: ["antofagasta", "calama", "tocopilla", "mejillones"] },
    { c: 3, n: "Atacama", lugares: ["copiapo", "vallenar", "caldera", "chanaral"] },
    { c: 4, n: "Coquimbo", lugares: ["la serena", "coquimbo", "ovalle", "illapel"] },
    {
      c: 5,
      n: "Valparaíso",
      lugares: ["valparaiso", "vina del mar", "quilpue", "san antonio", "los andes", "quillota", "petorca"],
    },
    {
      c: 13,
      n: "Metropolitana",
      lugares: ["santiago", "maipu", "puente alto", "la florida", "providencia", "lo espejo", "quilicura", "pudahuel", "metropolitana"],
    },
    { c: 6, n: "O'Higgins", lugares: ["rancagua", "san fernando", "rengo", "pichilemu", "ohiggins"] },
    { c: 7, n: "Maule", lugares: ["talca", "curico", "linares", "constitucion", "cauquenes", "hualane", "maule"] },
    { c: 16, n: "Ñuble", lugares: ["chillan", "san carlos", "quillon", "bulnes", "nuble"] },
    {
      c: 8,
      n: "Biobío",
      lugares: ["concepcion", "talcahuano", "los angeles", "laja", "coronel", "lota", "yumbel", "arauco", "biobio"],
    },
    {
      c: 9,
      n: "La Araucanía",
      lugares: ["temuco", "victoria", "angol", "villarrica", "pucon", "padre las casas", "freire", "lautaro", "malleco", "araucania"],
    },
    { c: 14, n: "Los Ríos", lugares: ["valdivia", "la union", "panguipulli", "rio bueno", "los rios"] },
    {
      c: 10,
      n: "Los Lagos",
      lugares: ["puerto montt", "osorno", "castro", "ancud", "puerto varas", "chiloe", "rio negro", "los lagos"],
    },
    { c: 11, n: "Aysén", lugares: ["coyhaique", "puerto aysen", "aysen"] },
    { c: 12, n: "Magallanes", lugares: ["punta arenas", "puerto natales", "porvenir", "magallanes"] },
  ],

  // Qué hace la pyme. claves = expresiones regulares (sin tildes) que el asistente
  // reconoce en lo que dices; "camion(es)?\\b" evita confundir camión con camioneta.
  modos: {
    fletes: {
      n: "Fletes y mudanzas",
      d: "Camioneta o furgón",
      claves: ["flete", "camioneta", "furgon", "mudanza", "tiendas", "reparto a tiendas"],
    },
    ultima: {
      n: "Última milla",
      d: "Reparto en moto, bici o auto",
      claves: ["delivery", "repartidor", "reparto\\b", "motos?\\b", "bicicleta", "ultima milla", "courier", "app\\b"],
    },
    mayor: {
      n: "Carga mayor",
      d: "Camión, refrigerada o peligrosa",
      claves: ["camion(es)?\\b", "tracto", "refrigerad", "peligros", "carga pesada", "rampla"],
    },
    internacional: {
      n: "Internacional",
      d: "Cruzas la frontera",
      claves: ["argentina", "bolivia", "peru", "internacional", "frontera", "mendoza"],
    },
    drones: {
      n: "Drones",
      d: "Vuelos con carga o servicios",
      claves: ["dron", "drones", "rpa"],
    },
    estado: {
      n: "Venderle al Estado",
      d: "Licitaciones en Mercado Público",
      claves: ["licitacion", "estado", "municipio", "mercado publico", "municipalidad"],
    },
  },

  // Papeles para operar, por modo. Cada línea con su norma y, si la hay, su fuente.
  permisos: {
    fletes: [
      {
        t: "Inicio de actividades con el giro 492300",
        d: "Transporte de carga por carretera, en el SII.",
        norma: "SII, giro 492300",
        url: SII_TEMUCO,
        multa: "Caso Temuco: $2,4 millones y 6 días de clausura",
      },
      {
        t: "Guía de despacho o factura en cada traslado",
        d: "El 96% de las infracciones en controles de 2025 fue por viajar sin guía.",
        norma: "Código Tributario, art. 97 N°17",
        url: SII_CONTROLES,
        multa: "Multa y clausura",
      },
      { t: "Permiso de circulación al día", d: "Se paga en tu municipalidad.", norma: "Ley de Rentas Municipales" },
      {
        t: "Revisión técnica vigente",
        d: "Semestral si el vehículo pesa más de 1.750 kg.",
        norma: "Ley de Tránsito",
      },
      { t: "Licencia clase B", d: "Hasta 3.500 kg de peso bruto.", norma: "Ley de Tránsito" },
      {
        t: "Remolque inscrito en el Registro Civil",
        d: "Solo si tu remolque pesa 3.860 kg o más.",
        norma: "Ley 19.872",
        multa: "1 a 8 UTM",
      },
    ],
    ultima: [
      {
        t: "Lo que te debe dar la plataforma",
        d: "Seguro de bienes de mínimo 50 UF al año, casco, rodilleras, coderas y capacitación.",
        norma: "Ley 21.431, art. 152 quinquies F del Código del Trabajo",
      },
      {
        t: "Cotizar para quedar cubierto por accidentes del trabajo",
        d: "Si eres independiente, te cubres al cotizar en la Operación Renta: quedas descubierto hasta el 1 de julio.",
        norma: "Ley 16.744",
        multa: "Respondes con tu patrimonio ante un accidente",
      },
      { t: "Licencia clase C para moto", d: "Además del permiso de circulación y la revisión técnica.", norma: "Ley de Tránsito" },
    ],
    mayor: [
      {
        t: "Inicio de actividades y guía de despacho",
        d: "Los mismos papeles del flete aplican a la carga mayor.",
        norma: "Código Tributario, art. 97 N°17",
        url: SII_CONTROLES,
      },
      { t: "Jornada de choferes de máximo 180 horas al mes", d: "", norma: "Ley 21.755" },
      {
        t: "Carga peligrosa",
        d: "Vehículo de máximo 15 años, rótulos NCh 2190 y licencia A5.",
        norma: "DS 298",
      },
      {
        t: "Carga refrigerada",
        d: "Autorización de la SEREMI de Salud, válida por 3 años.",
        norma: "DS 977, art. 68",
      },
    ],
    internacional: [
      {
        t: "Permisos originario y complementario de SUBTRANS",
        d: "Para transporte internacional terrestre.",
        norma: "ATIT, DS 257/1991",
      },
      {
        t: "RC del transportador carretero en viaje internacional",
        d: "Obligatoria. Los montos mínimos no están confirmados: consúltalos con tu corredor.",
        norma: "POL 1 2014 0039",
        multa: "Infracción gravísima",
      },
    ],
    drones: [
      { t: "Certificado de operador (AOC)", d: "", norma: "DAN 119 y DAN 137" },
      { t: "Registro de cada dron", d: "", norma: "DGAC" },
      { t: "Credencial de piloto", d: "Dura 36 meses.", norma: "DGAC" },
      {
        t: "Autorización por zona en SIGO",
        d: "Soltar objetos requiere autorización aparte. Cerca de fronteras, también DIFROL.",
        norma: "DGAC",
      },
      {
        t: "RC a terceros aprobada por la JAC",
        d: "Mínimo 2,5 UF por kg. El trámite es gratis y toma unos 3 días.",
        norma: "Código Aeronáutico, arts. 155 y 158",
        multa: "5 a 500 ingresos mínimos y cancelación de licencias (art. 185)",
      },
    ],
    estado: [
      {
        t: "Inscripción en el Registro de Proveedores",
        d: "Es obligatoria y te da una calificación pública.",
        norma: "Ley 19.886",
      },
      {
        t: "Garantía de fiel cumplimiento",
        d: "5% del contrato en licitaciones sobre 1.000 UTM. La de seriedad, solo sobre 5.000 UTM.",
        norma: "Ley 19.886 y su reglamento",
        multa: "Puedes perder la adjudicación (caso Angol, 2024)",
      },
    ],
  },

  // Seguros. ob = obligatorio por modo; rec = recomendable por modo.
  // ramos = códigos CMF con que se elige al corredor (ver scripts/build_data.py).
  seguros: {
    soap: {
      n: "SOAP",
      d: "Seguro obligatorio de accidentes personales del vehículo. Lo vende cualquier aseguradora: no necesitas especialista.",
      sinCorredor: true,
    },
    carga: {
      n: "Seguro de carga",
      d: "El Código de Comercio presume la culpa del transportista si la carga se daña o se pierde. También cubre robo.",
      ramos: "Transporte terrestre (ramo 17)",
    },
    rc: {
      n: "Responsabilidad civil",
      d: "Cubre daños a terceros. En 2021 la Corte Suprema condenó a un conductor y su empresa a pagar $143 millones.",
      ramos: "RC industria y comercio (ramo 15)",
    },
    flota: {
      n: "Seguro de flota",
      d: "Daños a tus vehículos y su responsabilidad civil.",
      ramos: "Daños y RC de vehículos (ramos 10 y 16)",
    },
    accidentes: {
      n: "Accidentes personales",
      d: "Para ti o tus repartidores independientes, que quedan sin seguro laboral aunque la plataforma pague el de bienes.",
      ramos: "Accidentes personales (ramos 31, 110 y 210)",
    },
    dron: {
      n: "RC y casco del dron",
      d: "La RC ante la JAC es obligatoria. No existe en Chile un seguro de carga para drones.",
      ramos: "Casco aéreo (ramo 12), una aproximación",
      debil: true,
    },
    garantia: {
      n: "Póliza de garantía",
      d: "Reemplaza la boleta bancaria en la garantía de fiel cumplimiento, sin inmovilizar tu capital.",
      ramos: "Garantía (ramo 24)",
    },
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
      despoblada: {
        luz: "verde",
        t: "Puedes operar",
        d: "Faenas en zonas no pobladas, con AOC, dron registrado, credencial y RC aprobada por la JAC. Ahí vuela el 80–85% de las operaciones autorizadas.",
      },
      rural: {
        luz: "amarillo",
        t: "Solo como operación experimental",
        d: "Delivery rural autorizado caso a caso. Precedente: Walmart Chile con Osiris en Laja, septiembre de 2026.",
      },
      urbana: {
        luz: "rojo",
        t: "Hoy no hay vía legal",
        d: "El delivery urbano con drones no está permitido. No hay fecha para que cambie.",
      },
    },
    rcMinimaUfPorKg: 2.5,
    responsabilidadUfPorKg: 5,
  },

  caso: {
    texto:
      "Tengo una camioneta en Temuco, hago fletes para tiendas y quiero probar drones para llevar repuestos a un fundo.",
  },
};
