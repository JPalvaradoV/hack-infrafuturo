// Guía de Ruta: lógica del asistente. Sin dependencias; Motion se carga aparte
// y, si no llega (sin red), todo funciona igual pero sin animación.
(() => {
  "use strict";

  const N = window.NORMATIVA;
  const D = window.DATOS;
  const $ = (sel, root = document) => root.querySelector(sel);

  const REGIONES = N.regiones;
  const nombreRegion = Object.fromEntries(REGIONES.map((r) => [r.c, r.n]));
  const orden = REGIONES.map((r) => r.c);
  const SEGUROS_COLS = ["carga", "rc", "flota", "accidentes", "dron", "garantia"];
  const COLS_CORTAS = {
    carga: "Carga",
    rc: "Resp. civil",
    flota: "Flota",
    accidentes: "Accidentes",
    dron: "Drones",
    garantia: "Garantía",
  };
  const UMBRAL = 50;
  const PUNTOS_DISPONIBLES = 80; // 30 + 25 + 15 + 10; faltan acceso (15) y conducta (5)

  const estado = { modos: new Set(), region: null, zona: "rural", peso: 5 };
  let motion = null;
  const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- utilidades ----------
  const normalizar = (t) =>
    t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ñ/g, "n");

  function el(tag, attrs = {}, ...hijos) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? "" : v);
    }
    for (const h of hijos.flat()) if (h != null && h !== false) n.append(h);
    return n;
  }

  const fmt = new Intl.NumberFormat("es-CL");
  const millones = (milesDePesos) => {
    const mm = milesDePesos / 1000;
    return mm >= 1000
      ? `$${fmt.format(Math.round(mm / 100) / 10)} mil millones`
      : `$${fmt.format(Math.round(mm))} millones`;
  };
  const pct = (x) => `${fmt.format(Math.round(x * 100))}%`;
  const fechaCorta = (iso) => {
    if (!iso) return "sin fecha";
    const d = new Date(`${iso}T12:00:00`);
    return d.toLocaleDateString("es-CL", { day: "numeric", month: "short", year: "numeric" });
  };

  function vecinas(c) {
    const i = orden.indexOf(c);
    const v = new Set([orden[i - 1], orden[i + 1]].filter(Boolean));
    // Valparaíso y O'Higgins se tocan por la costa, saltándose la RM.
    if (c === 5) v.add(6);
    if (c === 6) v.add(5);
    return v;
  }

  // ---------- puntaje de corredores ----------
  function ranking(seguro, region) {
    const lista = D.corredores.seguros[seguro] || [];
    const vec = vecinas(region);
    return lista
      .map((k) => {
        const cerc = k.r === region ? 15 : vec.has(k.r) ? 7 : 0;
        return { ...k, cerc, puntaje: Math.round(((k.b + cerc) / PUNTOS_DISPONIBLES) * 100) };
      })
      .sort((a, b) => b.puntaje - a.puntaje || b.p - a.p);
  }

  function porQue(k, seguro) {
    const s = N.seguros[seguro];
    const partes = [
      `En 2025 intermedió ${millones(k.p)} en ${s.ramos.split(" (")[0].toLowerCase()}, el ${pct(k.f)} de su cartera.`,
    ];
    if (k.a) partes.push(`Está en el registro de la CMF desde ${k.a}.`);
    if (k.cerc === 15) partes.push("Tiene su casa matriz en tu región.");
    else if (k.cerc === 7) partes.push("Su casa matriz está en una región vecina.");
    return partes.join(" ");
  }

  // ---------- interpretar lo que la persona cuenta ----------
  function interpretar(texto) {
    const t = ` ${normalizar(texto)} `;
    const modos = new Set();
    for (const [id, m] of Object.entries(N.modos)) {
      if (m.claves.some((c) => new RegExp(`\\b${normalizar(c)}`).test(t))) modos.add(id);
    }
    let region = null;
    let largo = 0;
    for (const r of REGIONES) {
      for (const l of r.lugares) {
        if (l.length > largo && new RegExp(`\\b${l}\\b`).test(t)) {
          region = r.c;
          largo = l.length;
        }
      }
    }
    return { modos, region };
  }

  // ---------- formulario ----------
  const form = $("#consulta");
  const relato = $("#relato");
  const selRegion = $("#region");
  const chips = $("#modos");
  const error = $("#error");

  for (const r of REGIONES) selRegion.append(el("option", { value: r.c, text: r.n }));
  for (const [id, m] of Object.entries(N.modos)) {
    chips.append(
      el("button", {
        type: "button",
        class: "chip",
        "data-modo": id,
        "aria-pressed": "false",
        title: m.d,
        text: m.n,
        onclick: () => {
          estado.modos.has(id) ? estado.modos.delete(id) : estado.modos.add(id);
          pintarChips();
        },
      }),
    );
  }

  function pintarChips(nuevos = new Set()) {
    for (const b of chips.children) {
      const on = estado.modos.has(b.dataset.modo);
      b.setAttribute("aria-pressed", String(on));
      if (on && nuevos.has(b.dataset.modo) && motion && !sinMovimiento) {
        motion.animate(b, { scale: [0.85, 1.06, 1] }, { duration: 0.35 });
      }
    }
  }

  function fijarRegion(c, { desdeMapa = false } = {}) {
    estado.region = c;
    selRegion.value = c ?? "";
    pintarMapa();
    if (desdeMapa && !$("#resultado").hidden && estado.modos.size) mostrarRuta();
  }

  let espera;
  relato.addEventListener("input", () => {
    clearTimeout(espera);
    espera = setTimeout(() => aplicarRelato(relato.value), 250);
  });

  function aplicarRelato(texto) {
    const { modos, region } = interpretar(texto);
    const nuevos = new Set([...modos].filter((m) => !estado.modos.has(m)));
    for (const m of modos) estado.modos.add(m);
    pintarChips(nuevos);
    if (region && region !== estado.region) fijarRegion(region);
  }

  selRegion.addEventListener("change", () => fijarRegion(selRegion.value ? Number(selRegion.value) : null));

  $("#probar").addEventListener("click", () => {
    relato.value = N.caso.texto;
    estado.modos.clear();
    aplicarRelato(relato.value);
    relato.focus();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const faltan = [];
    if (!estado.modos.size) faltan.push("qué haces (toca al menos una actividad)");
    if (!estado.region) faltan.push("dónde operas (elige tu región)");
    if (faltan.length) {
      error.textContent = `Para armar tu ruta nos falta saber ${faltan.join(" y ")}.`;
      error.hidden = false;
      return;
    }
    error.hidden = true;
    mostrarRuta({ animar: true });
  });

  // ---------- dictado por voz (Web Speech API, sin llaves) ----------
  const Reconocedor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (Reconocedor) {
    const mic = $("#dictar");
    const etiqueta = mic.querySelector("span");
    mic.hidden = false;
    let rec = null;
    mic.addEventListener("click", () => {
      if (rec) return rec.stop();
      rec = new Reconocedor();
      rec.lang = "es-CL";
      rec.interimResults = true;
      const base = relato.value ? `${relato.value.trim()} ` : "";
      rec.onresult = (ev) => {
        const dicho = [...ev.results].map((r) => r[0].transcript).join(" ");
        relato.value = base + dicho;
        aplicarRelato(relato.value);
      };
      rec.onend = () => {
        rec = null;
        mic.setAttribute("aria-pressed", "false");
        etiqueta.textContent = "Dictar";
      };
      rec.onerror = rec.onend;
      rec.start();
      mic.setAttribute("aria-pressed", "true");
      etiqueta.textContent = "Escuchando…";
    });
  }

  // ---------- la ruta ----------
  function mostrarRuta({ animar = false } = {}) {
    const region = estado.region;
    const modos = Object.keys(N.modos).filter((m) => estado.modos.has(m));
    const paradas = $("#paradas");
    paradas.replaceChildren();

    const nombresModos = modos.map((m) => N.modos[m].n.toLowerCase());
    $("#res-titulo").textContent = `Tu ruta: ${listaHumana(nombresModos)} en ${nombreRegion[region]}`;

    const pasos = [paradaPapeles(modos), paradaSeguros(modos, region)];
    if (modos.includes("drones")) pasos.push(paradaDrones());
    pasos.push(paradaLicitaciones(region));
    pasos.forEach((p, i) => {
      p.querySelector(".parada-marca").textContent = i + 1;
      paradas.append(p);
    });

    const nPapeles = paradas.querySelectorAll(".papel").length;
    const nSeguros = paradas.querySelectorAll(".seguro").length;
    $("#res-resumen").textContent =
      `${nPapeles} papeles para operar y ${nSeguros} seguros, cada uno con el corredor que más sabe de él.`;

    const sec = $("#resultado");
    sec.hidden = false;
    if (animar) {
      sec.scrollIntoView({ behavior: sinMovimiento ? "auto" : "smooth", block: "start" });
      animarRuta(sec);
    }
  }

  function listaHumana(xs) {
    if (xs.length <= 1) return xs.join("");
    return `${xs.slice(0, -1).join(", ")} y ${xs.at(-1)}`;
  }

  function parada(titulo, bajada, ...contenido) {
    return el(
      "li",
      { class: "parada" },
      el("span", { class: "parada-marca", "aria-hidden": "true" }),
      el("div", { class: "parada-cab" }, el("h3", { text: titulo }), bajada),
      ...contenido,
    );
  }

  function paradaPapeles(modos) {
    const contador = el("span", { class: "faltan" });
    const lista = el("div");
    const vistos = new Set();
    let total = 0;
    for (const m of modos) {
      const items = (N.permisos[m] || []).filter((p) => !vistos.has(p.t));
      if (!items.length) continue;
      if (modos.length > 1) lista.append(el("p", { class: "modo-titulo", text: N.modos[m].n }));
      const ul = el("ul", { class: "papeles" });
      for (const p of items) {
        vistos.add(p.t);
        const id = `papel-${total++}`;
        const li = el(
          "li",
          { class: "papel" },
          el("input", {
            type: "checkbox",
            id,
            onchange: (e) => {
              li.classList.toggle("tengo", e.target.checked);
              actualizar();
            },
          }),
          el("label", { for: id, text: p.t }),
          p.d ? el("p", { class: "papel-d", text: p.d }) : null,
          el(
            "p",
            { class: "papel-meta" },
            el("span", { class: "norma" }, p.url ? el("a", { href: p.url, target: "_blank", rel: "noopener", text: p.norma }) : p.norma),
            p.multa ? el("span", { class: "sancion", text: `Si no lo tienes: ${p.multa}` }) : null,
          ),
        );
        ul.append(li);
      }
      lista.append(ul);
    }
    function actualizar() {
      const faltan = lista.querySelectorAll(".papel input:not(:checked)").length;
      contador.textContent = faltan ? `Te faltan ${faltan}` : "Tienes todo";
      contador.classList.toggle("listo", !faltan);
    }
    actualizar();
    return parada(
      "Papeles para operar",
      el("p", {}, "Marca lo que ya tienes. ", contador),
      lista,
    );
  }

  function paradaSeguros(modos, region) {
    const ob = new Set();
    const rec = new Set();
    for (const m of modos) {
      const s = N.segurosPorModo[m];
      s.ob.forEach((x) => ob.add(x));
      s.rec.forEach((x) => rec.add(x));
    }
    for (const x of ob) rec.delete(x);
    const grid = el("div", { class: "seguros" });
    for (const [id, tipo] of [...[...ob].map((x) => [x, "ob"]), ...[...rec].map((x) => [x, "rec"])]) {
      grid.append(tarjetaSeguro(id, tipo, region));
    }
    return parada(
      "Seguros y quién sabe de cada uno",
      el("p", { text: `Corredoras ordenadas por puntaje para ${nombreRegion[region]}.` }),
      grid,
      el("p", { class: "fuente", style: "margin-top:.8rem", text: `Fuente: ${D.fuentes.corredores}.` }),
    );
  }

  function tarjetaSeguro(id, tipo, region) {
    const s = N.seguros[id];
    const card = el(
      "article",
      { class: "seguro" },
      el(
        "div",
        { class: "seguro-cab" },
        el("h4", { text: s.n }),
        el("span", { class: `tipo ${tipo}`, text: tipo === "ob" ? "Obligatorio" : "Recomendable" }),
      ),
      el("p", { class: "seguro-d", text: s.d }),
    );
    if (s.sinCorredor) return card;

    const lista = ranking(id, region);
    const buenos = lista.filter((k) => k.puntaje >= UMBRAL);
    const top = buenos[0] || lista[0];
    const bloque = el("div", { class: "corredor" });
    if (!top) {
      bloque.append(el("p", { class: "sin-local", text: "No hay corredoras con datos suficientes en este ramo." }));
      card.append(bloque);
      return card;
    }
    const locales = lista.filter((k) => k.r === region).length;
    if (!locales) {
      bloque.append(
        el("p", {
          class: "sin-local",
          text: `En ${nombreRegion[region]} no hay especialistas en este seguro. Te mostramos la mejor del país.`,
        }),
      );
    }
    const relleno = el("span");
    bloque.append(
      el("p", { class: "fuente", text: "Te recomendamos" }),
      el("p", { class: "corredor-n", text: titulo(top.n) }),
      el("p", { class: "corredor-lugar", text: `${top.c}, ${nombreRegion[top.r] || "región sin dato"}` }),
      el(
        "div",
        { class: "puntaje", role: "img", "aria-label": `Puntaje ${top.puntaje} de 100` },
        el("div", { class: "barra-p" }, relleno),
        el("b", { text: `${top.puntaje}` }),
      ),
      el("p", { class: "porque", text: porQue(top, id) }),
    );
    relleno.style.width = `${top.puntaje}%`;
    if (top.puntaje < UMBRAL) {
      bloque.append(el("p", { class: "sin-local", text: `Nadie llega a ${UMBRAL} puntos en este ramo: tómalo como referencia.` }));
    }
    if (s.debil) {
      bloque.append(el("p", { class: "fuente", text: `Se mide con ${s.ramos.toLowerCase()}: no hay un ramo propio para drones.` }));
    }
    const resto = (buenos.length > 1 ? buenos : lista).filter((k) => k !== top).slice(0, 4);
    if (resto.length) {
      bloque.append(
        el(
          "details",
          { class: "otros" },
          el("summary", { text: `Ver otras ${resto.length}` }),
          el("ol", {}, resto.map((k) => el("li", { text: `${titulo(k.n)} (${k.c}): ${k.puntaje} puntos` }))),
        ),
      );
    }
    card.append(bloque);
    return card;
  }

  const titulo = (s) =>
    s.toLowerCase().replace(/(^|[\s(&.-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase())
      .replace(/\b(De|Y|Del|La|Las|Los|E)\b/g, (w) => w.toLowerCase())
      .replace(/\b(Spa|Ltda|S\.a)\b/gi, (w) => w.toUpperCase());

  function paradaDrones() {
    const Z = N.drones.zonas;
    const luces = { rojo: el("span", { class: "luz rojo" }), amarillo: el("span", { class: "luz amarillo" }), verde: el("span", { class: "luz verde" }) };
    const semaforo = el("div", { class: "semaforo", role: "img" }, luces.rojo, luces.amarillo, luces.verde);
    const veredicto = el("div", { class: "veredicto", "aria-live": "polite" });
    const botones = el("div", { class: "segmentos", role: "group", "aria-label": "Dónde vuelas" });
    const etiquetas = { despoblada: "Zona no poblada", rural: "Rural", urbana: "Ciudad" };
    for (const z of Object.keys(Z)) {
      botones.append(
        el("button", {
          type: "button",
          "data-zona": z,
          text: etiquetas[z],
          onclick: () => {
            estado.zona = z;
            pintar(true);
          },
        }),
      );
    }
    const peso = el("input", { type: "number", id: "peso-dron", min: "0.1", step: "0.1", value: String(estado.peso), inputmode: "decimal" });
    const rcMin = el("b");
    const resp = el("b");
    peso.addEventListener("input", () => {
      estado.peso = Math.max(0, Number(peso.value) || 0);
      calcular();
    });
    function calcular() {
      const uf = (x) => `${fmt.format(Math.round(x * 10) / 10)} UF`;
      rcMin.textContent = uf(estado.peso * N.drones.rcMinimaUfPorKg);
      resp.textContent = uf(estado.peso * N.drones.responsabilidadUfPorKg);
    }
    function pintar(animar) {
      const z = Z[estado.zona];
      for (const [k, l] of Object.entries(luces)) l.classList.toggle("on", k === z.luz);
      semaforo.setAttribute("aria-label", `Semáforo en ${z.luz}`);
      for (const b of botones.children) b.setAttribute("aria-pressed", String(b.dataset.zona === estado.zona));
      veredicto.replaceChildren(el("b", { text: z.t }), el("p", { text: z.d }));
      if (animar && motion && !sinMovimiento) {
        motion.animate(luces[z.luz], { scale: [0.7, 1.12, 1] }, { duration: 0.4 });
        motion.animate(veredicto, { opacity: [0, 1], x: [-6, 0] }, { duration: 0.25 });
      }
    }
    pintar(false);
    calcular();
    return parada(
      "Drones: dónde puedes volar",
      el("p", { text: "Elige dónde quieres operar." }),
      el(
        "div",
        { class: "dron" },
        semaforo,
        el(
          "div",
          { class: "dron-cuerpo" },
          botones,
          veredicto,
          el(
            "div",
            { class: "calc" },
            el("label", { for: "peso-dron" }, "Peso del dron (kg)", peso),
            el(
              "div",
              { class: "calc-r" },
              el("div", {}, rcMin, el("span", { text: "RC mínima ante la JAC" })),
              el("div", {}, resp, el("span", { text: "Tope de lo que respondes, aunque no tengas culpa" })),
            ),
          ),
          el("p", { class: "fuente", text: "Código Aeronáutico, arts. 155 y 158. Mínimo de 2,5 UF por kg fijado por la JAC." }),
        ),
      ),
    );
  }

  function paradaLicitaciones(region) {
    const todas = D.licitaciones.filter((l) => l.r === region);
    const muestra = todas.slice(0, 5);
    const cuerpo = muestra.length
      ? el(
          "ul",
          { class: "licitaciones" },
          muestra.map((l) =>
            el(
              "li",
              { class: "lic" },
              el("a", {
                href: `https://www.mercadopublico.cl/Procurement/Modules/RFB/DetailsAcquisition.aspx?idlicitacion=${encodeURIComponent(l.id)}`,
                target: "_blank",
                rel: "noopener",
                text: capitalizar(l.n),
              }),
              el("span", { class: `riesgo ${l.riesgo}`, title: `Puntaje de riesgo ${l.s} de 100`, text: `Riesgo ${l.riesgo.toLowerCase()}` }),
              el("p", { class: "lic-o", text: `${titulo(l.o)}. Cerró el ${fechaCorta(l.cierre)}.` }),
              el("p", { class: "lic-g", text: garantia(l.t) }),
            ),
          ),
        )
      : el("p", { class: "vacio", text: `No encontramos licitaciones de logística en ${nombreRegion[region]} en nuestra muestra. Revisa las de regiones vecinas en el mapa.` });
    return parada(
      "Licitaciones de logística en tu región",
      el("p", { text: `${todas.length} en nuestra muestra de 9.120 licitaciones de Mercado Público.` }),
      cuerpo,
      el("p", { class: "fuente", style: "margin-top:.8rem", text: `Fuente: ${D.fuentes.licitaciones}. El riesgo es el puntaje de señales de alerta de LicitaCheck.` }),
    );
  }

  function garantia(tipo) {
    const t = normalizar(tipo);
    if (!t) return "El tipo de licitación no viene en los datos: revisa las bases para saber qué garantía piden.";
    if (/5000|5\.000|\(lr\)|\(i2\)/.test(t)) return "Sobre 5.000 UTM: te pedirían garantía de seriedad y de fiel cumplimiento (5%).";
    if (/1000|1\.000|\(lp\)|mop/.test(t) && !/inferior a 1\.?000|entre 100 y 1000|\(le\)/.test(t))
      return "Sobre 1.000 UTM: te pedirían garantía de fiel cumplimiento del 5%. Una póliza de garantía evita inmovilizar tu capital.";
    return "Bajo 1.000 UTM: normalmente no se exige garantía de fiel cumplimiento.";
  }
  const capitalizar = (s) => (s === s.toUpperCase() ? s.charAt(0) + s.slice(1).toLowerCase() : s);

  // ---------- el único momento orquestado: se dibuja la ruta ----------
  function animarRuta(sec) {
    if (!motion || sinMovimiento) return;
    const { animate, stagger } = motion;
    const marcas = sec.querySelectorAll(".parada-marca");
    const cuerpos = sec.querySelectorAll(".parada > :not(.parada-marca)");
    animate(sec.querySelector(".res-cab"), { opacity: [0, 1], y: [8, 0] }, { duration: 0.35 });
    animate(sec.querySelector(".ruta-linea"), { scaleY: [0, 1] }, { duration: 1.1, ease: [0.4, 0, 0.2, 1] });
    animate(marcas, { scale: [0.4, 1], opacity: [0, 1] }, { delay: stagger(0.22, { startDelay: 0.15 }), type: "spring", bounce: 0.4, duration: 0.5 });
    animate(cuerpos, { opacity: [0, 1] }, { delay: stagger(0.06, { startDelay: 0.25 }), duration: 0.4 });
    animate(sec.querySelectorAll(".barra-p span"), { scaleX: [0, 1] }, { delay: stagger(0.08, { startDelay: 0.6 }), duration: 0.7, ease: "easeOut" });
  }

  // ---------- mapa territorial ----------
  function nivel(n) {
    return n === 0 ? "n0" : n <= 2 ? "n1" : n <= 9 ? "n2" : "n3";
  }

  function construirMapa() {
    const conteo = {};
    for (const s of SEGUROS_COLS) {
      conteo[s] = {};
      for (const k of D.corredores.seguros[s]) conteo[s][k.r] = (conteo[s][k.r] || 0) + 1;
    }
    const lics = {};
    for (const l of D.licitaciones) lics[l.r] = (lics[l.r] || 0) + 1;

    $("#mapa thead").append(
      el("tr", {}, el("th", { scope: "col", text: "Región, de norte a sur" }), SEGUROS_COLS.map((s) => el("th", { scope: "col", text: COLS_CORTAS[s] })), el("th", { scope: "col", text: "Licitaciones" })),
    );
    const tbody = $("#mapa tbody");
    for (const r of REGIONES) {
      const tr = el(
        "tr",
        { "data-region": r.c, tabindex: "0", onclick: () => elegirDesdeMapa(r.c), onkeydown: (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), elegirDesdeMapa(r.c)) },
        el("th", { scope: "row", text: r.n }),
        SEGUROS_COLS.map((s) => {
          const n = conteo[s][r.c] || 0;
          return el("td", { class: nivel(n), title: `${N.seguros[s].n} en ${r.n}: ${n === 0 ? "sin especialistas" : `${n} corredoras`}`, text: n === 0 ? "0" : String(n) });
        }),
        el("td", { class: "lic-n", title: "Licitaciones de logística en la muestra", text: String(lics[r.c] || 0) }),
      );
      tbody.append(tr);
    }

    // Frase de entrada calculada con los datos, no escrita a mano.
    const dron = D.corredores.seguros.dron;
    const sinDron = REGIONES.filter((r) => !conteo.dron[r.c]).length;
    const enRM = dron.filter((k) => k.r === 13).length;
    const carga = D.corredores.seguros.carga;
    const cargaRM = carga.filter((k) => k.r === 13).length;
    $("#terr-lede").textContent =
      `El transporte pesa más en regiones, pero los especialistas están en Santiago: ${enRM} de las ${dron.length} corredoras que trabajan seguros aéreos y ${cargaRM} de las ${carga.length} de carga tienen su casa matriz en la RM. ${sinDron} de 16 regiones no tienen ni una especialista en drones.`;
    $("#terr-fuente").textContent = `Fuente: ${D.fuentes.corredores}. Licitaciones: ${D.fuentes.licitaciones}.`;
  }

  function elegirDesdeMapa(c) {
    fijarRegion(c, { desdeMapa: true });
    if ($("#resultado").hidden) {
      $("#consulta").scrollIntoView({ behavior: sinMovimiento ? "auto" : "smooth" });
    }
  }

  function pintarMapa() {
    for (const tr of document.querySelectorAll("#mapa tbody tr")) {
      tr.classList.toggle("activa", Number(tr.dataset.region) === estado.region);
    }
  }

  // ---------- arranque ----------
  construirMapa();
  const gen = new Date(D.generado);
  $("#fuentes").textContent =
    `Fuentes: ${D.fuentes.corredores}; ${D.fuentes.licitaciones}; normativa revisada por el equipo el ${fechaCorta(N.revisado)}. Datos procesados el ${gen.toLocaleString("es-CL")}.`;

  import("https://cdn.jsdelivr.net/npm/motion@12/+esm")
    .then((m) => {
      motion = m;
    })
    .catch(() => {
      /* sin red: el sitio funciona igual, sin animación */
    });
})();
