// Genera el pitch deck de la Hack Infra Futuro 2026 (11 láminas, 3 minutos).
// Uso: node build_deck.js <ruta-a-node_modules-con-pptxgenjs>  (opcional)
// Las fotos se toman de ./img/l01.jpg ... l11.jpg si existen; si faltan,
// la lámina se arma sin foto (fondo de color), sin cajas vacías.
const path = require("path");
const fs = require("fs");
const modDir = process.argv[2];
const pptxgen = require(modDir ? path.join(modDir, "pptxgenjs") : "pptxgenjs");

const NAVY = "14213D";
const CREMA = "F7F5EF";
const NARANJA = "E8833A";
const GRIS = "8A90A0";
const TINTA = "1B1F2A";
const HEAD = "Space Grotesk";
const BODY = "Inter";

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.title = "Quién sabe de tu seguro — Hack Infra Futuro 2026";
pres.author = "JP y Martín";
pres.theme = { headFontFace: HEAD, bodyFontFace: BODY };

const W = 13.33;
const H = 7.5;
const M = 0.7;

function foto(n) {
  const p = path.join(__dirname, "img", `l${String(n).padStart(2, "0")}.jpg`);
  return fs.existsSync(p) ? p : null;
}

function base(fondo) {
  const s = pres.addSlide();
  s.background = { color: fondo };
  return s;
}

function titulo(s, texto, color, opts = {}) {
  s.addText(texto, {
    x: M, y: opts.y ?? 0.6, w: opts.w ?? W - 2 * M, h: opts.h ?? 0.9,
    fontFace: HEAD, fontSize: opts.size ?? 40, bold: true, color,
    margin: 0, isTextBox: true, valign: "top",
  });
}

function apoyo(s, texto, color, opts = {}) {
  s.addText(texto, {
    x: M, y: opts.y ?? 1.55, w: opts.w ?? W - 2 * M, h: opts.h ?? 0.6,
    fontFace: BODY, fontSize: opts.size ?? 18, color, margin: 0,
    isTextBox: true, valign: "top",
  });
}

function fuente(s, texto, color) {
  s.addText(texto, {
    x: M, y: H - 0.5, w: W - 2 * M, h: 0.3, fontFace: BODY, fontSize: 10,
    color, margin: 0, isTextBox: true,
  });
}

// Fotografía a sangre con velo navy para que el texto se lea.
function fotoFondo(s, n, velo = 35) {
  const f = foto(n);
  if (!f) return false;
  s.addImage({ path: f, x: 0, y: 0, w: W, h: H, sizing: { type: "cover", w: W, h: H } });
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: W, h: H, fill: { color: NAVY, transparency: velo }, line: { type: "none" },
  });
  return true;
}

// Red de puntos naranjos: motivo de "comunas conectadas" cuando no hay foto.
function red(s, x0, y0, w, h, semilla = 7) {
  let r = semilla;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  const pts = [];
  for (let i = 0; i < 26; i++) {
    const t = i / 25;
    const cx = x0 + w * (0.35 + 0.3 * Math.sin(t * 5) * 0.5 + rnd() * 0.3);
    pts.push([cx, y0 + t * h]);
  }
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    s.addShape(pres.shapes.LINE, {
      x: Math.min(a[0], b[0]), y: a[1], w: Math.abs(b[0] - a[0]) || 0.01, h: b[1] - a[1],
      flipH: b[0] < a[0], line: { color: NARANJA, width: 0.75, transparency: 55 },
    });
  }
  pts.forEach(([x, y], i) => {
    const d = i % 4 === 0 ? 0.16 : 0.09;
    s.addShape(pres.shapes.OVAL, {
      x: x - d / 2, y: y - d / 2, w: d, h: d, fill: { color: NARANJA }, line: { type: "none" },
    });
  });
}

const FRASE = "Hoy una pyme no sabe qué corredor sabe de su seguro. Nosotros lo calculamos, comuna por comuna.";

// ---------- 1. Portada ----------
{
  const s = base(NAVY);
  if (!fotoFondo(s, 1, 30)) red(s, 9.2, 0.5, 2.6, 6.5, 11);
  s.addText("¿Quién sabe de tu seguro?", {
    x: M, y: 2.2, w: 8, h: 1.8, fontFace: HEAD, fontSize: 54, bold: true, color: "FFFFFF",
    margin: 0, isTextBox: true, valign: "top",
  });
  apoyo(s, FRASE, CREMA, { y: 4.2, w: 7.6, h: 1, size: 20 });
  s.addText("Hack Infra Futuro 2026 · Sociedad, Ciudades y Territorio", {
    x: M, y: H - 0.8, w: 8, h: 0.4, fontFace: BODY, fontSize: 12, color: NARANJA,
    margin: 0, isTextBox: true,
  });
  s.addNotes(
    "[0:00–0:05 · 5 s] (Silencio de un segundo. Mirar al jurado.)\n" +
      `"${FRASE}"`,
  );
}

// ---------- 2. Hook ----------
{
  const s = base(NAVY);
  const hay = fotoFondo(s, 2, 40);
  s.addText("$2,4 millones", {
    x: M, y: 1.6, w: hay ? 7.5 : 11.5, h: 1.8, fontFace: HEAD, fontSize: 96, bold: true,
    color: NARANJA, margin: 0, isTextBox: true,
  });
  titulo(s, "Una multa en la ruta", "FFFFFF", { y: 0.7, size: 32 });
  apoyo(s, "Nadie le dijo qué papel necesitaba, ni qué seguro lo protegía.", CREMA, {
    y: 3.7, w: hay ? 7 : 10, h: 1, size: 24,
  });
  apoyo(s, "Victoria → Temuco · sin guía de despacho · 6 días de clausura", GRIS, {
    y: 5.0, w: 10, h: 0.5, size: 16,
  });
  s.addNotes(
    "[0:05–0:25 · 20 s]\n" +
      "Este es un fletero de La Araucanía. Lleva carga de Victoria a Temuco. Un día lo paran en la ruta: no lleva guía de despacho.\n" +
      "(Pausa.) Dos millones cuatrocientos mil pesos de multa. Y seis días con el negocio cerrado.\n" +
      "Nadie le dijo qué papel necesitaba. Ni qué seguro lo protegía.",
  );
}

// ---------- 3. Problema ----------
{
  const s = base(CREMA);
  titulo(s, "Nadie sabe quién sabe", NAVY);
  apoyo(s, "El registro existe. Lo que no existe es el filtro por ramo.", TINTA);
  const cifras = [
    ["66 de 100", "trabajadores de La Araucanía son informales"],
    ["1.092", "corredoras en el registro de la CMF, sin separar por ramo"],
    ["Art. 58", "del DFL 251: la CMF puede subdividir por ramo y no lo hace"],
  ];
  const cw = (W - 2 * M - 2 * 0.5) / 3;
  cifras.forEach(([n, t], i) => {
    const x = M + i * (cw + 0.5);
    s.addText(n, {
      x, y: 2.8, w: cw, h: 1.3, fontFace: HEAD, fontSize: 50, bold: true, color: NARANJA,
      margin: 0, isTextBox: true,
    });
    s.addText(t, {
      x, y: 4.2, w: cw - 0.2, h: 1.2, fontFace: BODY, fontSize: 18, color: TINTA,
      margin: 0, isTextBox: true, valign: "top",
    });
  });
  fuente(s, "Fuentes: informalidad regional, INE (citar trimestre); registro de corredores, CMF; DFL 251 de 1931, art. 58.", GRIS);
  s.addNotes(
    "[0:25–0:50 · 25 s]\n" +
      "Y no es un caso raro. En La Araucanía, 66 de cada 100 trabajadores son informales: muchas veces no por elegir, sino por no saber.\n" +
      "Cuando una pyme busca un corredor, encuentra un registro de 1.092 corredoras. Todas iguales. Sin decir quién sabe de transporte, quién de construcción.\n" +
      "Y lo más curioso: el artículo 58 del DFL 251 le permite a la CMF separar ese registro por ramos. No lo hace.\n" +
      "(Antes de presentar: confirmar la fuente y el trimestre del 66%.)",
  );
}

// ---------- 4. Solución ----------
{
  const s = base(NAVY);
  titulo(s, "Tres respuestas, una búsqueda", "FFFFFF");
  apoyo(s, "La pyme cuenta qué hace y dónde. Nosotros respondemos.", CREMA);
  const cards = [
    ["Permisos", "Los que necesita para operar, con su norma y su fuente."],
    ["Seguros", "Separados en vitales y convenientes."],
    ["Corredoras", "Las que saben de ese seguro, cerca de ella."],
  ];
  const cw = (W - 2 * M - 2 * 0.4) / 3;
  cards.forEach(([t, d], i) => {
    const x = M + i * (cw + 0.4);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x, y: 2.7, w: cw, h: 3.4, rectRadius: 0.15, fill: { color: "1E2E52" }, line: { type: "none" },
    });
    s.addText(String(i + 1), {
      x: x + 0.4, y: 3.0, w: 1, h: 0.9, fontFace: HEAD, fontSize: 48, bold: true,
      color: NARANJA, margin: 0, isTextBox: true,
    });
    s.addText(t, {
      x: x + 0.4, y: 4.0, w: cw - 0.8, h: 0.7, fontFace: HEAD, fontSize: 28, bold: true,
      color: "FFFFFF", margin: 0, isTextBox: true,
    });
    s.addText(d, {
      x: x + 0.4, y: 4.75, w: cw - 0.8, h: 1.1, fontFace: BODY, fontSize: 16, color: CREMA,
      margin: 0, isTextBox: true, valign: "top",
    });
  });
  s.addNotes(
    "[0:50–1:10 · 20 s]\n" +
      "Por eso construimos esto. La pyme nos cuenta qué hace y dónde.\n" +
      "Uno: le decimos qué permisos necesita, cada uno con su norma y su fuente.\n" +
      "Dos: qué seguros le sirven, separando los vitales de los convenientes.\n" +
      "Tres: qué corredoras saben de esos seguros, cerca de ella.",
  );
}

// ---------- 5. Demo ----------
{
  const s = base(NARANJA);
  s.addText("Veámoslo en vivo", {
    x: M, y: 2.3, w: W - 2 * M, h: 1.6, fontFace: HEAD, fontSize: 66, bold: true,
    color: NAVY, margin: 0, isTextBox: true,
  });
  const pasos = ["Transporte en La Araucanía", "Permisos", "Seguros", "17 corredoras", "Dónde faltan", "Construcción"];
  s.addText(pasos.join("   →   "), {
    x: M, y: 4.2, w: W - 2 * M, h: 0.6, fontFace: BODY, fontSize: 18, color: NAVY,
    margin: 0, isTextBox: true,
  });
  s.addNotes(
    "[1:10–2:00 · 50 s] (Cambiar a la demo.)\n" +
      "1. Escribo: \"Tengo un camión y llevo carga en La Araucanía.\" (10 s)\n" +
      "2. Permisos: muestro la guía de despacho, la que le faltó al fletero, con su norma. (10 s)\n" +
      "3. Seguros: vitales arriba, convenientes abajo. (8 s)\n" +
      "4. Corredoras: 17 con ramo Transporte Terrestre, ordenadas por lo que de verdad intermedian. (10 s)\n" +
      "5. Mapa: dónde faltan especialistas, comuna por comuna. (7 s)\n" +
      "6. Un clic a Construcción: todo cambia. (5 s)\n" +
      "Plan B si falla la red: la demo corre desde cache/, no depende de APIs en vivo.",
  );
}

// ---------- 6. El dato ----------
{
  const s = base(CREMA);
  titulo(s, "El puntaje no es opinión", NAVY);
  apoyo(s, "Sale de lo que cada corredora intermedia de verdad en cada ramo.", TINTA, { h: 0.6 });
  s.addText("18.362", {
    x: M, y: 2.6, w: 6.2, h: 1.9, fontFace: HEAD, fontSize: 110, bold: true, color: NARANJA,
    margin: 0, isTextBox: true,
  });
  s.addText("registros de prima por corredora y ramo", {
    x: M, y: 4.5, w: 5.8, h: 0.8, fontFace: BODY, fontSize: 20, color: TINTA, margin: 0, isTextBox: true,
  });
  s.addText("1.092", {
    x: 7.4, y: 2.6, w: 5.2, h: 1.9, fontFace: HEAD, fontSize: 110, bold: true, color: NAVY,
    margin: 0, isTextBox: true,
  });
  s.addText("corredoras, medidas ramo por ramo", {
    x: 7.4, y: 4.5, w: 5.2, h: 0.8, fontFace: BODY, fontSize: 20, color: TINTA, margin: 0, isTextBox: true,
  });
  fuente(s, "Fuente: CMF, FECU de corredores de seguros, diciembre 2025 (prima intermediada por ramo).", GRIS);
  s.addNotes(
    "[2:00–2:15 · 15 s]\n" +
      "Lo que nos diferencia es el dato. El puntaje no es una opinión ni una reseña: sale de la FECU de la CMF.\n" +
      "18.362 registros de lo que cada una de las 1.092 corredoras intermedia en cada ramo. Quien coloca transporte, sabe de transporte.",
  );
}

// ---------- 7. Business Model Canvas ----------
{
  const s = base(CREMA);
  titulo(s, "Así funciona el negocio", NAVY, { y: 0.4, size: 32, h: 0.6 });
  const top = 1.15;
  const gw = W - 2 * M;
  const hTop = 3.9;
  const hBot = 1.75;
  const col = gw / 5;
  const box = (x, y, w, h, t, d, destacado) => {
    s.addShape(pres.shapes.RECTANGLE, {
      x, y, w, h, fill: { color: destacado ? NAVY : "FFFFFF" },
      line: { color: "D9D5CA", width: 0.75 },
    });
    s.addText(t, {
      x: x + 0.15, y: y + 0.12, w: w - 0.3, h: 0.4, fontFace: HEAD, fontSize: 15, bold: true,
      color: destacado ? NARANJA : NARANJA, margin: 0, isTextBox: true,
    });
    s.addText(d, {
      x: x + 0.15, y: y + 0.58, w: w - 0.3, h: h - 0.7, fontFace: BODY, fontSize: 14,
      color: destacado ? "FFFFFF" : TINTA, margin: 0, isTextBox: true, valign: "top",
    });
  };
  const x0 = M;
  box(x0, top, col, hTop, "Socios clave", "CMF, ChileAtiende, BCN, gremios de pymes y aseguradoras.");
  box(x0 + col, top, col, hTop / 2, "Actividades clave", "Curar normas y calcular el puntaje por ramo.");
  box(x0 + col, top + hTop / 2, col, hTop / 2, "Recursos clave", "FECU por ramo; 29 permisos y 16 seguros curados; 346 comunas.");
  box(x0 + 2 * col, top, col, hTop, "Propuesta de valor",
    "A la pyme: qué permisos, qué seguros y quién se los coloca cerca.\n\nA la corredora: las pymes que buscan lo que ella sabe colocar.", true);
  box(x0 + 3 * col, top, col, hTop / 2, "Relación", "Autoservicio gratis y contacto directo.");
  box(x0 + 3 * col, top + hTop / 2, col, hTop / 2, "Canales", "Web, voz, gremios regionales y municipios.");
  box(x0 + 4 * col, top, col, hTop, "Segmentos", "Pymes, por comuna.\n\nCorredoras, por ramo y región.");
  box(x0, top + hTop, gw / 2, hBot, "Costos", "Curar normas, hosting y ventas.");
  box(x0 + gw / 2, top + hTop, gw / 2, hBot, "Ingresos", "La corredora paga 3 UF al mes por región y ramo.");
  s.addNotes(
    "[2:15–2:23 · 8 s] (No leer el canvas: dejarlo de respaldo para preguntas.)\n" +
      "El modelo completo está aquí. Lo importante cabe en una frase:",
  );
}

// ---------- 8. Modelo de negocio (lámina de acento) ----------
{
  const s = base(NARANJA);
  s.addText("Gratis para la pyme", {
    x: M, y: 1.2, w: W - 2 * M, h: 1, fontFace: HEAD, fontSize: 40, bold: true, color: NAVY,
    margin: 0, isTextBox: true,
  });
  s.addText("3 UF/mes", {
    x: M, y: 2.2, w: W - 2 * M, h: 2, fontFace: HEAD, fontSize: 120, bold: true, color: "FFFFFF",
    margin: 0, isTextBox: true,
  });
  apoyo(s, "paga la corredora, por región y ramo.", NAVY, { y: 4.2, size: 24, h: 0.6 });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: M, y: 5.3, w: 7.2, h: 1.1, rectRadius: 0.12, fill: { color: NAVY }, line: { type: "none" },
  });
  s.addText("Pagar no sube el puntaje", {
    x: M + 0.35, y: 5.3, w: 6.6, h: 1.1, fontFace: HEAD, fontSize: 28, bold: true, color: "FFFFFF",
    margin: 0, isTextBox: true, valign: "middle",
  });
  s.addNotes(
    "[2:23–2:33 · 10 s]\n" +
      "Gratis para la pyme. La corredora paga 3 UF al mes por región y ramo, para recibir a las pymes que buscan lo que ella sabe colocar.\n" +
      "Y algo que es por diseño: pagar no sube el puntaje. El puntaje sale de datos públicos.",
  );
}

// ---------- 9. Por qué ganamos ----------
{
  const s = base(NAVY);
  const hay = fotoFondo(s, 9, 35);
  titulo(s, "Nadie lo baja a la comuna", "FFFFFF");
  apoyo(s, "Maxxa, Simplee y LicitaLAB existen. Ninguno junta las tres piezas.", CREMA);
  ["Maxxa", "Simplee", "LicitaLAB"].forEach((n, i) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: M + i * 2.4, y: 2.8, w: 2.1, h: 0.7, rectRadius: 0.1,
      fill: { color: NAVY, transparency: hay ? 30 : 0 }, line: { color: GRIS, width: 1 },
    });
    s.addText(n, {
      x: M + i * 2.4, y: 2.8, w: 2.1, h: 0.7, fontFace: BODY, fontSize: 16, color: GRIS,
      align: "center", valign: "middle", margin: 0, isTextBox: true,
    });
  });
  const piezas = ["Permisos", "Seguros", "Especialistas", "Por comuna"];
  const pw = (W - 2 * M - 3 * 0.3) / 4;
  piezas.forEach((p, i) => {
    const x = M + i * (pw + 0.3);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x, y: 4.1, w: pw, h: 1.5, rectRadius: 0.12, fill: { color: "1E2E52" }, line: { type: "none" },
    });
    s.addText(p, {
      x: x + 0.3, y: 4.1, w: pw - 0.6, h: 1.5, fontFace: HEAD, fontSize: 24, bold: true,
      color: i === 3 ? NARANJA : "FFFFFF", valign: "middle", margin: 0, isTextBox: true,
    });
  });
  s.addText("Nosotros, en una sola búsqueda", {
    x: M, y: 5.8, w: 8, h: 0.4, fontFace: BODY, fontSize: 14, color: NARANJA, margin: 0, isTextBox: true,
  });
  s.addNotes(
    "[2:33–2:42 · 9 s]\n" +
      "Hay buenas herramientas: Maxxa, Simplee, LicitaLAB. Pero nadie junta permisos, seguros y especialistas, y nadie lo baja a la comuna.",
  );
}

// ---------- 10. Tracción y roadmap ----------
{
  const s = base(CREMA);
  titulo(s, "Funciona hoy, de punta a punta", NAVY);
  apoyo(s, "Lo que sigue: la corredora ve la demanda, y un corredor real valida.", TINTA);
  const cifras = [["10", "rubros"], ["31", "actividades"], ["346", "comunas"]];
  cifras.forEach(([n, t], i) => {
    const x = M + i * 2.6;
    s.addText(n, {
      x, y: 2.8, w: 2.4, h: 1.3, fontFace: HEAD, fontSize: 72, bold: true, color: NARANJA,
      margin: 0, isTextBox: true,
    });
    s.addText(t, { x, y: 4.1, w: 2.4, h: 0.5, fontFace: BODY, fontSize: 18, color: TINTA, margin: 0, isTextBox: true });
  });
  const pasos = [
    ["Siguiente", "La corredora ve la demanda, pyme por pyme."],
    ["Validación", "Un corredor real revisa los seguros."],
    ["Piloto", "La Araucanía."],
  ];
  pasos.forEach(([t, d], i) => {
    const y = 2.8 + i * 1.05;
    s.addShape(pres.shapes.OVAL, { x: 8.75, y: y + 0.08, w: 0.28, h: 0.28, fill: { color: i === 2 ? NARANJA : NAVY }, line: { type: "none" } });
    s.addText(t, { x: 9.25, y, w: 3.4, h: 0.4, fontFace: HEAD, fontSize: 18, bold: true, color: NAVY, margin: 0, isTextBox: true });
    s.addText(d, { x: 9.25, y: y + 0.42, w: 3.4, h: 0.5, fontFace: BODY, fontSize: 14, color: TINTA, margin: 0, isTextBox: true });
  });
  s.addNotes(
    "[2:42–2:51 · 9 s]\n" +
      "Hoy funciona de punta a punta: 10 rubros, 31 actividades, todas las comunas de Chile.\n" +
      "Lo que sigue: que la corredora vea la demanda pyme por pyme, que un corredor real valide los seguros, y un piloto en La Araucanía.",
  );
}

// ---------- 11. Cierre ----------
{
  const s = base(NAVY);
  fotoFondo(s, 11, 35);
  s.addText("El fletero no necesitaba un abogado. Necesitaba saber a quién llamar.", {
    x: M, y: 1.0, w: 10.5, h: 2.4, fontFace: HEAD, fontSize: 44, bold: true, color: "FFFFFF",
    margin: 0, isTextBox: true, valign: "top",
  });
  apoyo(s, FRASE, NARANJA, { y: 3.6, w: 10.5, h: 0.9, size: 20 });
  s.addText("[pedido concreto]", {
    x: M, y: 4.7, w: 10.5, h: 0.6, fontFace: BODY, fontSize: 20, bold: true, color: CREMA,
    margin: 0, isTextBox: true,
  });
  s.addText([
    { text: "JP", options: { bold: true, color: "FFFFFF" } },
    { text: "  datos y puntaje        ", options: { color: GRIS } },
    { text: "Martín", options: { bold: true, color: "FFFFFF" } },
    { text: "  producto y demo", options: { color: GRIS } },
  ], { x: M, y: H - 1.1, w: 10, h: 0.5, fontFace: BODY, fontSize: 16, margin: 0, isTextBox: true });
  s.addNotes(
    "[2:51–3:00 · 9 s]\n" +
      "Somos JP, datos y puntaje, y Martín, producto y demo.\n" +
      "(Pausa.) El fletero no necesitaba un abogado. Necesitaba saber a quién llamar.\n" +
      `"${FRASE}"\n` +
      "[pedido concreto: completar antes de presentar]",
  );
}

pres.writeFile({ fileName: path.join(__dirname, "pitch-hackinfra.pptx") }).then((f) => console.log("ok", f));
