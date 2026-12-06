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
  const RUBROS = [
    ...N.rubros,
    { id: "otro", n: "Otro rubro", d: "Seguros generales para cualquier negocio", claves: [], seguros: ["rc", "incendio", "accidentes"] },
  ];
  const rubroPorId = Object.fromEntries(RUBROS.map((r) => [r.id, r]));
  const SEGUROS_TRANSPORTE = ["carga", "rc", "flota", "accidentes", "dron", "garantia"];
  const UMBRAL = 50;
  const PUNTOS_DISPONIBLES = 80; // 30 + 25 + 15 + 10; faltan acceso (15) y conducta (5)
  const VERIF = {
    texto_leido: { t: "Norma leída", c: "leida" },
    secundaria: { t: "Fuente secundaria", c: "secundaria" },
    no_confirmado: { t: "No confirmado", c: "noconf" },
  };

  const ICONOS = {
    transporte: "M3 7h11v9H3zM14 10h4l3 3v3h-7zM7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
    construccion: "M3 17h18M5 17v-3a7 7 0 0 1 14 0v3M10 7.3V11M14 7.3V11",
    comercio: "M4 9l1.5-4h13L20 9M4 9h16v11H4zM10 20v-5h4v5",
    gastronomia: "M6 3v6a2 2 0 0 0 4 0V3M8 11v10M17 21V3c-2.5 1.5-3.5 4-3.5 8H17",
    agro: "M12 21V11M12 11C12 7 9 5 5 5c0 4 3 6 7 6zM12 14c0-3 2.5-5 6.5-5 0 3-2.5 5-6.5 5z",
    pesca: "M2 12c3-4 7-5.5 11-4.5 3 .8 5 4.5 5 4.5s-2 3.7-5 4.5c-4 1-8-.5-11-4.5zM18 12l4-3v6zM8 11v.01",
    manufactura: "M3 21V10l5 3v-3l5 3V5h5v16zM3 21h18M15 9h1",
    turismo: "M2 20l7-10 4 5 3-4 6 9zM17 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
    servicios: "M4 5h16v10H4zM2 19h20M9 19v-1M15 19v-1",
    salud: "M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z",
    otro: "M12 3v18M3 12h18",
  };

  const estado = { rubro: null, modos: new Set(), region: null, zona: "rural", peso: 5, mapaRubro: "transporte" };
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

  function svg(d) {
    const ns = "http://www.w3.org/2000/svg";
    const s = document.createElementNS(ns, "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("aria-hidden", "true");
    const p = document.createElementNS(ns, "path");
    p.setAttribute("d", d);
    s.append(p);
    return s;
  }

  const fmt = new Intl.NumberFormat("es-CL");
  const millones = (milesDePesos) => {
    const mm = milesDePesos / 1000;
    return mm >= 1000 ? `$${fmt.format(Math.round(mm / 100) / 10)} mil millones` : `$${fmt.format(Math.round(mm))} millones`;
  };
  const pct = (x) => `${fmt.format(Math.round(x * 100))}%`;
  const fechaCorta = (iso) => {
    if (!iso) return "sin fecha";
    const d = new Date(`${iso}T12:00:00`);
    return d.toLocaleDateString("es-CL", { day: "numeric", month: "short", year: "numeric" });
  };
  const titulo = (s) =>
    s
      .toLowerCase()
      .replace(/(^|[\s(&.-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase())
      .replace(/\b(De|Y|Del|La|Las|Los|E)\b/g, (w) => w.toLowerCase())
      .replace(/\b(Spa|Ltda|S\.a)\b/gi, (w) => w.toUpperCase());
  const capitalizar = (s) => (s === s.toUpperCase() ? s.charAt(0) + s.slice(1).toLowerCase() : s);
  const minuscula = (s) => s.charAt(0).toLowerCase() + s.slice(1);

  function vecinas(c) {
    const i = orden.indexOf(c);
    const v = new Set([orden[i - 1], orden[i + 1]].filter(Boolean));
    if (c === 5) v.add(6); // Valparaíso y O'Higgins se tocan por la costa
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

  const especialistasEn = (seguro, region) => (D.corredores.conteos[seguro] || {})[region] || 0;

  function porQue(k, seguro) {
    const ramo = N.seguros[seguro].ramos.split(" (")[0].toLowerCase();
    const partes = [`En 2025 intermedió ${millones(k.p)} en ${ramo}, el ${pct(k.f)} de su cartera.`];
    if (k.a) partes.push(`Está en el registro de la CMF desde ${k.a}.`);
    if (k.cerc === 15) partes.push("Tiene su casa matriz en tu región.");
    else if (k.cerc === 7) partes.push("Su casa matriz está en una región vecina.");
    return partes.join(" ");
  }

  // ---------- interpretar el relato ----------
  const coincide = (t, claves) => claves.filter((c) => new RegExp(`\\b${normalizar(c)}`).test(t)).length;

  function interpretar(texto) {
    const t = ` ${normalizar(texto)} `;
    let rubro = null;
    let mejor = 0;
    for (const r of RUBROS) {
      const n = coincide(t, r.claves);
      if (n > mejor) [rubro, mejor] = [r.id, n];
    }
    const modos = new Set(Object.entries(N.modos).filter(([, m]) => coincide(t, m.claves)).map(([id]) => id));
    let region = null;
    let largo = 0;
    for (const r of REGIONES) {
      for (const l of r.lugares) {
        if (l.length > largo && new RegExp(`\\b${l}\\b`).test(t)) [region, largo] = [r.c, l.length];
      }
    }
    return { rubro, modos, region };
  }

  // ---------- formulario ----------
  const form = $("#consulta");
  const relato = $("#relato");
  const selRegion = $("#region");
  const grilla = $("#rubros");
  const chips = $("#modos");
  const error = $("#error");

  for (const r of REGIONES) selRegion.append(el("option", { value: r.c, text: r.n }));

  for (const r of RUBROS) {
    const b = el(
      "button",
      { type: "button", class: "area", "data-rubro": r.id, "aria-pressed": "false", title: r.d, onclick: () => elegirRubro(r.id, true) },
      svg(ICONOS[r.id]),
      el("span", { class: "area-n", text: r.n }),
      r.guia ? el("span", { class: "area-guia", text: "Guía completa" }) : null,
    );
    grilla.append(b);
  }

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

  function elegirRubro(id, animar = false) {
    estado.rubro = id;
    for (const b of grilla.children) {
      const on = b.dataset.rubro === id;
      b.setAttribute("aria-pressed", String(on));
      if (on && animar && motion && !sinMovimiento) motion.animate(b, { scale: [0.94, 1.03, 1] }, { duration: 0.3 });
    }
    if (id !== "otro" && id !== estado.mapaRubro) {
      estado.mapaRubro = id;
      $("#mapa-rubro").value = id;
      construirMapa();
    }
    const bloque = $("#modos-bloque");
    const mostrar = id === "transporte";
    if (bloque.hidden === mostrar) {
      bloque.hidden = !mostrar;
      if (mostrar && motion && !sinMovimiento) motion.animate(bloque, { opacity: [0, 1], y: [-6, 0] }, { duration: 0.25 });
    }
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
    if (desdeMapa && !$("#resultado").hidden && listo()) mostrarRuta();
  }

  let espera;
  relato.addEventListener("input", () => {
    clearTimeout(espera);
    espera = setTimeout(() => aplicarRelato(relato.value), 250);
  });

  function aplicarRelato(texto) {
    const { rubro, modos, region } = interpretar(texto);
    if (rubro && rubro !== estado.rubro) elegirRubro(rubro, true);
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

  const listo = () => estado.rubro && estado.region && (estado.rubro !== "transporte" || estado.modos.size);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const faltan = [];
    if (!estado.rubro) faltan.push("a qué te dedicas (elige un área)");
    else if (estado.rubro === "transporte" && !estado.modos.size) faltan.push("qué tipo de transporte haces");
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
        relato.value = base + [...ev.results].map((r) => r[0].transcript).join(" ");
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
    const { region } = estado;
    const rubro = rubroPorId[estado.rubro];
    const esTransporte = rubro.id === "transporte";
    const modos = Object.keys(N.modos).filter((m) => estado.modos.has(m));
    const paradas = $("#paradas");
    paradas.replaceChildren();

    const que = esTransporte ? listaHumana(modos.map((m) => minuscula(N.modos[m].n))) : minuscula(rubro.n);
    $("#res-titulo").textContent = `Tu ruta: ${que} en ${nombreRegion[region]}`;

    const pasos = [paradaPapeles(rubro, modos), paradaSeguros(rubro, modos, region)];
    if (esTransporte && modos.includes("drones")) pasos.push(paradaDrones());
    pasos.push(paradaLicitaciones(rubro, region));
    pasos.forEach((p, i) => {
      p.querySelector(".parada-marca").textContent = i + 1;
      paradas.append(p);
    });

    const nPapeles = paradas.querySelectorAll(".papel:not(.porconf)").length;
    const nSeguros = paradas.querySelectorAll(".seguro").length;
    $("#res-resumen").textContent = `${nPapeles} papeles para operar y ${nSeguros} seguros, cada uno con el corredor que más sabe de él.`;

    // El momento que prueba que el mecanismo es general: mismo lugar, otro rubro.
    const otro = $("#res-otro");
    otro.replaceChildren();
    const destino = esTransporte ? "construccion" : "transporte";
    otro.append(
      el("button", {
        type: "button",
        class: "btn-cambio",
        text: esTransporte ? `Ver el mismo mecanismo en Construcción, en ${nombreRegion[region]}` : "Volver a transporte, el rubro con guía completa",
        onclick: () => {
          elegirRubro(destino);
          if (destino === "transporte" && !estado.modos.size) estado.modos.add("fletes");
          pintarChips();
          mostrarRuta({ animar: true });
        },
      }),
    );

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

  function insignia(v) {
    const x = VERIF[v];
    return el("span", { class: `verif ${x.c}`, title: "Nivel de verificación del dato", text: x.t });
  }

  function itemPapel(p, id, actualizar) {
    const noConf = p.v === "no_confirmado";
    const li = el("li", { class: `papel${noConf ? " porconf" : ""}` });
    const meta = el(
      "p",
      { class: "papel-meta" },
      insignia(p.v),
      el("span", { class: "norma" }, p.url ? el("a", { href: p.url, target: "_blank", rel: "noopener", text: p.norma }) : p.norma),
      p.comuna ? el("span", { class: "norma", text: "Varía según tu comuna" }) : null,
      p.multa && !noConf ? el("span", { class: "sancion", text: `Si no lo tienes: ${p.multa}` }) : null,
    );
    if (noConf) {
      li.append(el("span", { class: "papel-ico", "aria-hidden": "true", text: "?" }), el("p", { class: "papel-t", text: p.t }));
    } else {
      li.append(
        el("input", {
          type: "checkbox",
          id,
          onchange: (e) => {
            li.classList.toggle("tengo", e.target.checked);
            actualizar();
          },
        }),
        el("label", { for: id, text: p.t }),
      );
    }
    if (p.d) li.append(el("p", { class: "papel-d", text: p.d }));
    li.append(meta);
    return li;
  }

  function paradaPapeles(rubro, modos) {
    const contador = el("span", { class: "faltan" });
    const lista = el("div");
    let total = 0;
    const vistos = new Set();
    const actualizar = () => {
      const faltan = lista.querySelectorAll(".papel input:not(:checked)").length;
      contador.textContent = faltan ? `Te faltan ${faltan}` : "Tienes todo";
      contador.classList.toggle("listo", !faltan);
    };
    const grupo = (tituloGrupo, items) => {
      const nuevos = items.filter((p) => !vistos.has(p.t));
      if (!nuevos.length) return;
      if (tituloGrupo) lista.append(el("p", { class: "modo-titulo", text: tituloGrupo }));
      const ul = el("ul", { class: "papeles" });
      for (const p of nuevos) {
        vistos.add(p.t);
        ul.append(itemPapel(p, `papel-${total++}`, actualizar));
      }
      lista.append(ul);
    };

    const especificos = rubro.guia ? modos.flatMap((m) => N.permisos[m] || []) : N.extras[rubro.id] || [];
    const reemplazados = new Set(especificos.map((p) => p.reemplaza).filter(Boolean));
    grupo("Para cualquier emprendimiento", N.comunes.filter((p) => !reemplazados.has(p.t)));
    if (rubro.guia) {
      for (const m of modos) grupo(N.modos[m].n, N.permisos[m] || []);
    } else {
      grupo(rubro.n, especificos);
      lista.append(
        el(
          "p",
          { class: "vacio" },
          el("strong", { text: "Guía detallada en preparación. " }),
          `Todavía no tenemos verificados los permisos propios de ${minuscula(rubro.n)}. No te mostramos nada que no hayamos confirmado en su fuente.`,
        ),
      );
    }
    actualizar();
    return parada("Papeles para operar", el("p", {}, "Marca lo que ya tienes. ", contador), lista);
  }

  function paradaSeguros(rubro, modos, region) {
    const items = [];
    if (rubro.guia) {
      const ob = new Set();
      const rec = new Set();
      for (const m of modos) {
        N.segurosPorModo[m].ob.forEach((x) => ob.add(x));
        N.segurosPorModo[m].rec.forEach((x) => rec.add(x));
      }
      for (const x of ob) rec.delete(x);
      ob.forEach((x) => items.push([x, "ob"]));
      rec.forEach((x) => items.push([x, "rec"]));
    } else {
      rubro.seguros.forEach((x) => items.push([x, "tipico"]));
    }
    const grid = el("div", { class: "seguros" }, items.map(([id, tipo]) => tarjetaSeguro(id, tipo, region)));
    const nota = rubro.guia
      ? `Corredoras ordenadas por puntaje para ${nombreRegion[region]}.`
      : `Seguros típicos del rubro, sugeridos por el equipo: no son exigencias legales. Corredoras ordenadas por puntaje para ${nombreRegion[region]}.`;
    return parada(
      "Seguros y quién sabe de cada uno",
      el("p", { text: nota }),
      grid,
      el("p", { class: "fuente nota-fuente", text: `Fuente: ${D.fuentes.corredores}.` }),
    );
  }

  function componentes(k) {
    const filas = [
      ["Experiencia", k.k.experiencia, 30],
      ["Foco", k.k.foco, 25],
      ["Cercanía", k.cerc, 15],
      ["Trayectoria", k.k.trayectoria, 10],
    ];
    return el(
      "ul",
      { class: "comp", "aria-label": "Componentes del puntaje" },
      filas.map(([n, v, max]) => el("li", {}, el("span", { text: n }), el("b", { text: `${fmt.format(Math.round(v))}/${max}` }))),
    );
  }

  function tarjetaSeguro(id, tipo, region) {
    const s = N.seguros[id];
    const desc = estado.rubro === "transporte" && s.dt ? s.dt : s.d;
    const etiquetas = { ob: "Obligatorio", rec: "Recomendable", tipico: "Típico del rubro" };
    const card = el(
      "article",
      { class: "seguro" },
      el("div", { class: "seguro-cab" }, el("h4", { text: s.n }), el("span", { class: `tipo ${tipo}`, text: etiquetas[tipo] })),
      el("p", { class: "seguro-d", text: desc }),
    );
    if (s.sinCorredor) {
      card.append(el("p", { class: "fuente", text: "Lo vende cualquier aseguradora: no necesitas especialista." }));
      return card;
    }
    const lista = ranking(id, region);
    const buenos = lista.filter((k) => k.puntaje >= UMBRAL);
    const top = buenos[0] || lista[0];
    const bloque = el("div", { class: "corredor" });
    card.append(bloque);
    if (!top) {
      bloque.append(el("p", { class: "sin-local", text: "No hay corredoras con datos suficientes en este ramo." }));
      return card;
    }
    if (!especialistasEn(id, region)) {
      bloque.append(el("p", { class: "sin-local", text: `En ${nombreRegion[region]} no hay especialistas en este seguro. Te mostramos la mejor del país.` }));
    }
    const relleno = el("span");
    relleno.style.width = `${top.puntaje}%`;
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
      componentes(top),
      el("p", { class: "porque", text: porQue(top, id) }),
    );
    if (top.puntaje < UMBRAL) {
      bloque.append(el("p", { class: "sin-local", text: `Nadie llega a ${UMBRAL} puntos en este ramo: tómalo como referencia.` }));
    }
    if (s.debil) bloque.append(el("p", { class: "fuente", text: `Se mide con ${s.ramos.toLowerCase()}: no hay un ramo propio para drones.` }));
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
    return card;
  }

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
    const calcular = () => {
      const uf = (x) => `${fmt.format(Math.round(x * 10) / 10)} UF`;
      rcMin.textContent = uf(estado.peso * N.drones.rcMinimaUfPorKg);
      resp.textContent = uf(estado.peso * N.drones.responsabilidadUfPorKg);
    };
    peso.addEventListener("input", () => {
      estado.peso = Math.max(0, Number(peso.value) || 0);
      calcular();
    });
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
          el("p", { class: "fuente", text: "Código Aeronáutico, arts. 155 y 158 (texto leído en LeyChile). Mínimo de 2,5 UF por kg fijado por la JAC." }),
        ),
      ),
    );
  }

  function paradaLicitaciones(rubro, region) {
    const grupo = (D.licitaciones[rubro.id] || {})[region] || { total: 0, top: [] };
    const muestra = grupo.top.slice(0, 5);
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
      : el("p", { class: "vacio", text: `No encontramos licitaciones de ${minuscula(rubro.n)} en ${nombreRegion[region]} en nuestra muestra. Revisa las regiones vecinas en el mapa.` });
    return parada(
      `Licitaciones de ${minuscula(rubro.n)} en tu región`,
      el("p", { text: `${fmt.format(grupo.total)} en nuestra muestra de 9.120 licitaciones de Mercado Público.` }),
      cuerpo,
      el("p", { class: "fuente nota-fuente", text: `Fuente: ${D.fuentes.licitaciones}. El riesgo es el puntaje de señales de alerta de LicitaCheck. Garantías según el DS 661/2024, art. 52.` }),
    );
  }

  function garantia(tipo) {
    const t = normalizar(tipo);
    if (!t) return "El tipo de licitación no viene en los datos: revisa las bases para saber qué garantía piden.";
    if (/5000|5\.000|\(lr\)|\(i2\)/.test(t)) return "Sobre 5.000 UTM: te pedirían garantía de fiel cumplimiento del 5%.";
    if (/1000|1\.000|\(lp\)|mop/.test(t) && !/inferior a 1\.?000|entre 100 y 1000|\(le\)/.test(t))
      return "Sobre 1.000 UTM: te pedirían garantía de fiel cumplimiento del 5%. Una póliza de garantía evita inmovilizar tu capital.";
    return "Bajo 1.000 UTM: normalmente no se exige garantía de fiel cumplimiento.";
  }

  // ---------- el único momento orquestado: se dibuja la ruta ----------
  function animarRuta(sec) {
    if (!motion || sinMovimiento) return;
    const { animate, stagger } = motion;
    animate(sec.querySelector(".res-cab"), { opacity: [0, 1], y: [8, 0] }, { duration: 0.35 });
    animate(sec.querySelector(".ruta-linea"), { scaleY: [0, 1] }, { duration: 1.1, ease: [0.4, 0, 0.2, 1] });
    animate(sec.querySelectorAll(".parada-marca"), { scale: [0.4, 1], opacity: [0, 1] }, { delay: stagger(0.22, { startDelay: 0.15 }), type: "spring", bounce: 0.4, duration: 0.5 });
    animate(sec.querySelectorAll(".parada > :not(.parada-marca)"), { opacity: [0, 1] }, { delay: stagger(0.06, { startDelay: 0.25 }), duration: 0.4 });
    animate(sec.querySelectorAll(".barra-p span"), { scaleX: [0, 1] }, { delay: stagger(0.08, { startDelay: 0.6 }), duration: 0.7, ease: "easeOut" });
  }

  // ---------- mapa territorial ----------
  const nivel = (n) => (n === 0 ? "n0" : n <= 2 ? "n1" : n <= 9 ? "n2" : "n3");
  const columnasMapa = (id) => (id === "transporte" ? SEGUROS_TRANSPORTE : rubroPorId[id].seguros);

  function construirSelectorMapa() {
    const sel = $("#mapa-rubro");
    for (const r of RUBROS.filter((x) => x.id !== "otro")) sel.append(el("option", { value: r.id, text: r.n }));
    sel.addEventListener("change", () => {
      estado.mapaRubro = sel.value;
      construirMapa();
    });
  }

  function construirMapa() {
    const id = estado.mapaRubro;
    const cols = columnasMapa(id);
    const lics = D.licitaciones[id] || {};
    const thead = $("#mapa thead");
    const tbody = $("#mapa tbody");
    thead.replaceChildren(
      el(
        "tr",
        {},
        el("th", { scope: "col", text: "Región, de norte a sur" }),
        cols.map((s) => el("th", { scope: "col", text: N.seguros[s].n })),
        el("th", { scope: "col", text: "Licitaciones" }),
      ),
    );
    tbody.replaceChildren();
    for (const r of REGIONES) {
      tbody.append(
        el(
          "tr",
          {
            "data-region": r.c,
            tabindex: "0",
            onclick: () => elegirDesdeMapa(r.c),
            onkeydown: (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), elegirDesdeMapa(r.c)),
          },
          el("th", { scope: "row", text: r.n }),
          cols.map((s) => {
            const n = especialistasEn(s, r.c);
            return el("td", { class: nivel(n), title: `${N.seguros[s].n} en ${r.n}: ${n === 0 ? "sin especialistas" : `${n} corredoras`}`, text: String(n) });
          }),
          el("td", { class: "lic-n", title: "Licitaciones del rubro en la muestra", text: String((lics[r.c] || {}).total || 0) }),
        ),
      );
    }
    pintarMapa();

    // Frase de entrada calculada con los datos, no escrita a mano.
    const vacias = cols.map((s) => [s, REGIONES.filter((r) => !especialistasEn(s, r.c)).length]).sort((a, b) => b[1] - a[1]);
    const [peor, nPeor] = vacias[0];
    const principal = cols[0];
    const total = Object.values(D.corredores.conteos[principal] || {}).reduce((a, b) => a + b, 0);
    const enRM = especialistasEn(principal, 13);
    const rubroN = minuscula(rubroPorId[id].n);
    const frases = [];
    if (nPeor) frases.push(`En ${rubroN}, ${nPeor} de 16 regiones no tienen ni una corredora especialista en ${minuscula(N.seguros[peor].n)}.`);
    if (total) frases.push(`${enRM} de las ${total} especialistas en ${minuscula(N.seguros[principal].n)} tienen su casa matriz en la Región Metropolitana.`);
    $("#terr-lede").textContent = frases.join(" ") || `En ${rubroN} hay especialistas en todas las regiones.`;
  }

  function elegirDesdeMapa(c) {
    fijarRegion(c, { desdeMapa: true });
    if ($("#resultado").hidden) $("#consulta").scrollIntoView({ behavior: sinMovimiento ? "auto" : "smooth" });
  }

  function pintarMapa() {
    for (const tr of document.querySelectorAll("#mapa tbody tr")) {
      tr.classList.toggle("activa", Number(tr.dataset.region) === estado.region);
    }
  }

  // ---------- arranque ----------
  construirSelectorMapa();
  construirMapa();
  $("#terr-fuente").textContent = `Fuente: ${D.fuentes.corredores}. Licitaciones: ${D.fuentes.licitaciones}.`;
  const gen = new Date(D.generado);
  $("#fuentes").textContent = `Fuentes: ${D.fuentes.corredores}; ${D.fuentes.licitaciones}; normativa revisada por el equipo el ${fechaCorta(N.revisado)}. Datos procesados el ${gen.toLocaleString("es-CL")}.`;

  import("https://cdn.jsdelivr.net/npm/motion@12/+esm")
    .then((m) => {
      motion = m;
    })
    .catch(() => {
      /* sin red: el sitio funciona igual, sin animación */
    });
})();
