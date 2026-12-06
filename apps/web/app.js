// Hansel: lógica del asistente. Sin dependencias; Motion se carga aparte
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
  // El maximo real de hoy: 30 + 25 + 15 + 10. Faltan acceso a aseguradoras (15)
  // y conducta (5), asi que NO se reescala a 100: afirmar que un corredor del que
  // no sabemos eso se comporta como el promedio seria completar con plausibilidad.
  const PUNTAJE_MAXIMO = 80;
  const UMBRAL = 40; // sobre 80, equivalente al 50 de antes sobre 100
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

  // Lo que la empresa tiene en cada lugar. "Registrada" es uno solo.
  const ROLES = {
    registro: { n: "Registrada", d: "El domicilio de tu empresa o su casa matriz" },
    local: { n: "Local", d: "Oficina, bodega, planta o sucursal" },
    opera: { n: "Opera", d: "Rutas, faenas, zonas de pesca o de vuelo" },
    vende: { n: "Vende", d: "Dónde están tus clientes" },
  };
  const ORDEN_ROLES = Object.keys(ROLES);

  // misma = todo en una región (region + comuna opcional); si no, lugares con su rol.
  const estado = {
    rubro: null,
    modos: new Set(),
    // Señales leídas del relato (solo descriptivas) y las que la persona apagó.
    ideas: new Set(),
    ideasOff: new Set(),
    // Los tipos de transporte que el relato nombró (siguen visibles aunque se apaguen).
    // Paso opcional de licitaciones: solo se muestran si la persona lo pide y responde.
    licit: { fase: "cerrada", vehiculos: new Set(), dronServicio: false, chileProv: "" },
    modosVistos: new Set(),
    // Los que puso el relato (se van si el texto deja de nombrarlos) y los que la persona apagó.
    modosAuto: new Set(),
    modosOff: new Set(),
    misma: true,
    region: null,
    comuna: null, // { cut } si está en la lista oficial; { texto } si no
    lugares: [], // { k, region, cut, roles: Set, origen: "relato" | "usuario", manual }
    zona: "rural",
    peso: 5,
    // Respuestas a N.condiciones: true, false o sin respuesta (ausente).
    condiciones: {},
    // Las que contestó la persona: el relato no las pisa.
    condManual: new Set(),
    // Lo que devolvió el modelo para el relato que está escrito AHORA, o null.
    // `texto` es la llave: si la persona sigue escribiendo, esto deja de
    // aplicar solo, sin que nadie tenga que acordarse de limpiarlo.
    delModelo: null,
    // Seguros que la pyme ya tiene: la búsqueda de corredor es solo por lo que falta.
    tengoSeg: new Set(),
    buscandoCorredor: false,
    // En qué etapa del formulario va la persona: 1 área, 2 negocio, 3 dónde, 4 ruta.
    paso: 1,
    // Permisos que la pyme ya tiene (por su nombre) y la etapa de la ruta en que va.
    tengoPapel: new Set(),
    rutaPaso: "papeles",
    mapaRubro: "transporte",
  };
  // Contactos públicos de cada corredora (ficha de la CMF). Si el archivo no
  // está, la web funciona igual y remite a la ficha de la CMF.
  const CONTACTOS = (window.CONTACTOS && window.CONTACTOS.contactos) || {};
  let motion = null;
  const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- utilidades ----------
  const normalizar = (t) =>
    t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ñ/g, "n");
  // Para lugares: igual, y el apóstrofo pasa a espacio (O'Higgins). Mantiene el largo.
  const clave = (t) => normalizar(t).replace(/['’]/g, " ");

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
  // No baja la primera letra de una sigla ("RC"), solo de una palabra normal.
  const minuscula = (s) => (/^[A-ZÁÉÍÓÚÑ]{2}/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));

  function vecinas(c) {
    const i = orden.indexOf(c);
    const v = new Set([orden[i - 1], orden[i + 1]].filter(Boolean));
    if (c === 5) v.add(6); // Valparaíso y O'Higgins se tocan por la costa
    if (c === 6) v.add(5);
    return v;
  }

  const enOrden = (regiones) => orden.filter((c) => regiones.has(c));
  const nombresDe = (regiones) => listaHumana(enOrden(regiones).map((c) => nombreRegion[c]));

  // ---------- comunas: lista oficial (CUT) ----------
  const COMUNAS = D.comunas.lista.map(([cut, n, r]) => ({ cut, n, r, k: clave(n) }));
  const comunaPorCut = Object.fromEntries(COMUNAS.map((c) => [c.cut, c]));
  const comunaPorClave = new Map(COMUNAS.map((c) => [c.k, c]));

  // Nombres que valen como región entera. Si chocan con una comuna de OTRA
  // región ("Los Lagos" es comuna de Los Ríos), gana la región.
  const regionPorClave = new Map();
  for (const r of REGIONES) {
    for (const a of [r.n, `region de ${r.n}`, ...r.lugares]) {
      const k = clave(a);
      const com = comunaPorClave.get(k);
      if (!com || com.r !== r.c) regionPorClave.set(k, r.c);
    }
  }
  // Comunas que son también palabras comunes: solo cuentan si vienen con mayúscula.
  const AMBIGUAS = new Set(
    "primavera navidad retiro corral colina nacimiento canela camarones olivar pinto cisnes independencia empedrado rinconada nogales algarrobo portezuelo cabildo florida molina palmilla placilla pica salamanca lampa"
      .split(" ")
      .concat(["la higuera", "antartica", "el monte", "la cruz", "la granja", "el bosque", "la reina", "la estrella", "calle larga", "el carmen", "lago verde", "rio verde", "san pablo"]),
  );
  const CONOCIDAS = new Set(REGIONES.flatMap((r) => r.lugares.map(clave)));
  const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const BUSCADORES = [
    ...[...regionPorClave].map(([k, region]) => ({ k, region, cut: null })),
    ...COMUNAS.filter((c) => !regionPorClave.has(c.k)).map((c) => ({
      k: c.k,
      region: c.r,
      cut: c.cut,
      // Una comuna que el asistente no conocía antes necesita una preposición
      // delante ("en Calbuco", "de Victoria"), para no leer lugares en cualquier palabra.
      contexto: !CONOCIDAS.has(c.k),
      mayuscula: AMBIGUAS.has(c.k),
    })),
  ].map((b) => ({ ...b, re: new RegExp(`(?<![a-z0-9])${escapar(b.k)}(?![a-z0-9])`, "g") }));

  // "Temuco", "Temuco, La Araucanía", "Región de Biobío" o "Biobío" -> lugar.
  function resolverLugar(texto, regionPreferida = null) {
    const k = clave(texto.trim()).replace(/\s+/g, " ");
    if (!k) return null;
    const [antes, despues] = k.split(/\s*,\s*/);
    if (despues) {
      const r = regionPorClave.get(despues) ?? regionPorClave.get(`region de ${despues}`);
      const com = comunaPorClave.get(antes);
      if (com && (!r || com.r === r)) return { region: com.r, cut: com.cut };
    }
    const com = comunaPorClave.get(k);
    if (com && (!regionPorClave.has(k) || regionPreferida === com.r)) return { region: com.r, cut: com.cut };
    if (regionPorClave.has(k)) return { region: regionPorClave.get(k), cut: null };
    if (com) return { region: com.r, cut: com.cut };
    return null;
  }

  const claveLugar = (region, cut) => (cut ? `c${cut}` : `r${region}`);
  const nuevoLugar = (region, cut, roles, origen) => ({ k: claveLugar(region, cut), region, cut: cut || null, roles: new Set(roles), origen, manual: false });
  const nombreLugar = (l) => (l.cut ? comunaPorCut[l.cut].n : nombreRegion[l.region]);
  const lugarCompleto = (l) => (l.cut ? `${comunaPorCut[l.cut].n}, ${nombreRegion[l.region]}` : nombreRegion[l.region]);

  // ---------- el perfil territorial ----------
  // Une el modo "todo en la misma región" y el detalle por lugar en una sola forma.
  function perfil() {
    if (estado.misma) {
      if (!estado.region) return null;
      const cut = estado.comuna?.cut && comunaPorCut[estado.comuna.cut]?.r === estado.region ? estado.comuna.cut : null;
      return armarPerfil([nuevoLugar(estado.region, cut, ORDEN_ROLES, "usuario")], true);
    }
    const ls = estado.lugares.filter((l) => l.roles.size);
    return ls.length ? armarPerfil(ls, false) : null;
  }

  function armarPerfil(ls, misma) {
    const con = (rol) => ls.filter((l) => l.roles.has(rol));
    const regionesDe = (...roles) => new Set(ls.filter((l) => roles.some((r) => l.roles.has(r))).map((l) => l.region));
    const regiones = new Set(ls.map((l) => l.region));
    const lic = regionesDe("opera", "vende");
    const locales = con("local");
    // Vende en un lugar donde no tiene local ni domicilio.
    const fijos = new Set([...locales, ...con("registro")].map((l) => l.k));
    return {
      misma,
      lugares: ls,
      registro: con("registro")[0] || null,
      locales,
      regiones,
      opera: regionesDe("opera"),
      cercania: paraCercania(ls),
      licitaciones: lic.size ? lic : regiones,
      vendeFuera: !misma && con("vende").some((l) => !fijos.has(l.k)),
    };
  }

  // ---------- puntaje de corredores ----------
  // Cercanía con varias regiones. Hoy packages/core compara con UNA región
  // (15 si es la misma, 7 si es vecina). Acá se compara con el conjunto de
  // regiones de registro y de operación y se queda con la mejor, recordando
  // contra cuál ganó para poder explicarlo. Propuesta para J3: que
  // puntaje_para(...) en core reciba ese conjunto en vez de una región.
  function paraCercania(ls) {
    const roles = new Map();
    for (const l of ls) {
      for (const r of ["registro", "opera"]) {
        if (l.roles.has(r)) roles.set(l.region, (roles.get(l.region) || new Set()).add(r));
      }
    }
    if (!roles.size) for (const l of ls) roles.set(l.region, new Set());
    // El domicilio primero: en un empate, la cercanía se explica contra él.
    return [...roles]
      .map(([region, r]) => ({ region, roles: r }))
      .sort((a, b) => b.roles.has("registro") - a.roles.has("registro") || orden.indexOf(a.region) - orden.indexOf(b.region));
  }

  function cercania(regionCorredor, regiones) {
    let mejor = { puntos: 0, region: null, roles: new Set() };
    for (const x of regiones) {
      const puntos = regionCorredor === x.region ? 15 : vecinas(x.region).has(regionCorredor) ? 7 : 0;
      if (puntos > mejor.puntos) mejor = { puntos, ...x };
    }
    return mejor;
  }

  function ranking(seguro, P) {
    const lista = D.corredores.seguros[seguro] || [];
    return lista
      .map((k) => {
        const cerca = cercania(k.r, P.cercania);
        // El puntaje es la suma de los componentes YA redondeados, no el redondeo
        // de la suma: si no, la tarjeta muestra 62 y sus componentes suman 63.
        const puntaje = Math.round(k.k.experiencia) + Math.round(k.k.foco) + Math.round(k.k.trayectoria) + cerca.puntos;
        return { ...k, cerca, puntaje };
      })
      // En un empate exacto decide la cercania y despues la prima: el criterio de
      // desempate anterior (solo prima) le daba la razon a la corredora grande de
      // otra region sin ninguna razon a favor de la pyme.
      .sort((a, b) => b.puntaje - a.puntaje || b.cerca.puntos - a.cerca.puntos || b.p - a.p);
  }

  const especialistasEn = (seguro, region) => (D.corredores.conteos[seguro] || {})[region] || 0;

  function dondeRoles(roles) {
    if (roles.has("registro") && roles.has("opera")) return "donde está registrada tu empresa y operas";
    if (roles.has("registro")) return "donde está registrada tu empresa";
    if (roles.has("opera")) return "donde operas";
    return "una de tus regiones";
  }

  function porQue(k, seguro, P) {
    const ramo = N.seguros[seguro].ramos.split(" (")[0].toLowerCase();
    const partes = [`En 2025 intermedió ${millones(k.p)} en ${ramo}, el ${pct(k.f)} de su cartera.`];
    if (k.a) partes.push(`Está en el registro de la CMF desde ${k.a}.`);
    const cerca = fraseCercania(k, P);
    if (cerca) partes.push(cerca);
    return partes.join(" ");
  }

  // Los cuatro componentes con datos, para comparar dos corredoras entre si.
  const COMPONENTES = [
    ["la experiencia en el ramo", (k) => k.k.experiencia],
    ["el foco de su cartera", (k) => k.k.foco],
    ["la cercanía", (k) => k.cerca.puntos],
    ["la trayectoria", (k) => k.k.trayectoria],
  ];

  // Donde se abrio la diferencia entre la recomendada y la mejor que esta cerca.
  // Se compara sobre los valores redondeados, los mismos que muestra la tarjeta.
  function diferencia(top, otro) {
    let mejor = null;
    for (const [nombre, valor] of COMPONENTES) {
      const a = Math.round(valor(top));
      const b = Math.round(valor(otro));
      if (!mejor || a - b > mejor.d) mejor = { nombre, d: a - b, a, b };
    }
    return mejor && mejor.d > 0 ? mejor : null;
  }

  // Contra qué lugar ganó la cercanía: "Tiene su casa matriz en Biobío, donde operas."
  function fraseCercania(k, P) {
    const { puntos, region, roles } = k.cerca;
    if (P.misma) {
      if (puntos === 15) return "Tiene su casa matriz en tu región.";
      if (puntos === 7) return "Su casa matriz está en una región vecina.";
      return "";
    }
    if (puntos === 15) return `Tiene su casa matriz en ${nombreRegion[region]}, ${dondeRoles(roles)}.`;
    if (puntos === 7) return `Su casa matriz está en ${nombreRegion[k.r]}, vecina de ${nombreRegion[region]}, ${dondeRoles(roles)}.`;
    return "";
  }

  // ---------- interpretar el relato ----------
  const coincide = (t, claves) => claves.filter((c) => new RegExp(`\\b${normalizar(c)}`).test(t)).length;

  // Pistas de rol: la más cercana antes del lugar decide.
  const PISTAS = [
    ["registro", /registrad[ao]s?|casa matriz|domicilio|oficina|con sede|inscrit[ao]/g],
    ["local", /(?<![a-z])local(es)?(?![a-z])|bodega|planta|sucursal|galpon/g],
    ["opera", /repart|opero|operamos|(?<![a-z])opera(?![a-z])|faena|pesco|pescamos|vuelo|volamos|trabaj[oa]\s+en|recorro|viaj|fletes?(?=\s+(de|desde|en|a|por|hasta)\s)/g],
    ["vende", /vend[oeai]|venta|clientes?/g],
  ];

  function rolDe(segmento) {
    let rol = null;
    let donde = -1;
    for (const [r, re] of PISTAS) {
      for (const m of segmento.matchAll(re)) if (m.index > donde) [rol, donde] = [r, m.index];
    }
    return rol;
  }

  function buscarLugares(original) {
    const t = clave(original);
    const encontrados = [];
    for (const b of BUSCADORES) {
      for (const m of t.matchAll(b.re)) {
        const i = m.index;
        if (b.contexto && !/(?:(?<![a-z])(?:en|de|desde|hasta|a|y|e|entre|por|hacia|para)|,)\s+$/.test(t.slice(0, i))) continue;
        if (b.mayuscula && !/\p{Lu}/u.test(original.charAt(i))) continue;
        encontrados.push({ i, f: i + b.k.length, region: b.region, cut: b.cut });
      }
    }
    // Gana el nombre más largo ("Puerto Montt" antes que "Montt"), sin solaparse.
    encontrados.sort((a, b) => b.f - b.i - (a.f - a.i) || a.i - b.i);
    const elegidos = [];
    for (const c of encontrados) if (!elegidos.some((e) => c.i < e.f && e.i < c.f)) elegidos.push(c);
    return { t, lugares: elegidos.sort((a, b) => a.i - b.i) };
  }

  // Lugares con su rol. "de Victoria a Temuco": las dos puntas son operación.
  // Sin pista de rol, el lugar se toma como operación.
  function lugaresDelTexto(texto) {
    const { t, lugares } = buscarLugares(texto);
    const salida = new Map();
    let previo = null;
    lugares.forEach((m, j) => {
      const desde = previo ? previo.f : 0;
      const corte = Math.max(desde, ...[".", ";", ":", "!", "?", "\n"].map((s) => t.lastIndexOf(s, m.i - 1) + 1));
      const segmento = t.slice(corte, m.i);
      const siguiente = lugares[j + 1] ? t.slice(m.f, lugares[j + 1].i) : null;
      let rol = rolDe(segmento);
      if (!rol && previo && corte === desde && /^\s*(?:,|y|e|o|a|hasta)?\s*$/.test(segmento)) rol = previo.rol;
      if (!rol && /(?<![a-z])(?:de|desde|entre)\s+$/.test(segmento) && siguiente != null && /^\s*(?:a|hasta|y)\s*$/.test(siguiente)) rol = "opera";
      rol ||= "opera";
      const k = claveLugar(m.region, m.cut);
      if (!salida.has(k)) salida.set(k, nuevoLugar(m.region, m.cut, [], "relato"));
      salida.get(k).roles.add(rol);
      previo = { f: m.f, rol };
    });
    // Registrada en un solo lugar: el primero que se nombró.
    let hayRegistro = false;
    for (const l of salida.values()) {
      if (!l.roles.has("registro")) continue;
      if (hayRegistro) {
        l.roles.delete("registro");
        if (!l.roles.size) l.roles.add("opera");
      }
      hayRegistro = true;
    }
    return [...salida.values()];
  }

  // Lo que el modelo dijo de ESTE texto, o null si dijo otra cosa o no habló.
  // Comparar el texto es lo que hace que no haya que invalidar nada a mano.
  const modeloDe = (texto) =>
    estado.delModelo && estado.delModelo.texto === texto.trim() ? estado.delModelo : null;

  // ¿Vale esta condición en este rubro? `rubros` ausente = en todos.
  const condVale = (id, rid) => {
    const c = N.condiciones[id];
    return Boolean(c) && (!c.rubros || c.rubros.includes(rid));
  };

  // rubroFijo: la persona eligió el rubro en la grilla; el relato no lo cambia.
  function interpretar(texto, rubroFijo = false) {
    const t = ` ${normalizar(texto)} `;
    const M = modeloDe(texto);
    let rubro = null;
    let mejor = 0;
    for (const r of RUBROS) {
      const n = coincide(t, r.claves);
      if (n > mejor) [rubro, mejor] = [r.id, n];
    }
    // Cuando el modelo encasilló, gana él. Las palabras clave solo pegan si la
    // pyme usó la palabra que esperábamos: "hago empanadas para eventos" no
    // pega con ninguna clave de gastronomía, y "coso ropa para tiendas" cae en
    // fletes por la clave "tiendas". Si el modelo no contestó o dijo que no
    // alcanza, queda lo de las palabras clave, que es el piso de siempre.
    if (M && M.rubro) rubro = M.rubro;
    // Las actividades solo del rubro que se está describiendo: "camión" es fletes
    // en transporte, pero no prende nada en construcción.
    const deRubro = rubroFijo ? estado.rubro : rubro || estado.rubro;
    const modos = new Set(Object.entries(N.modos).filter(([, m]) => m.rubro === deRubro && coincide(t, m.claves)).map(([id]) => id));
    // Las condiciones que el relato responde solo. Las que no nombra quedan sin
    // responder a propósito: suponerlas es lo que mostraba permisos de alimentos
    // a quien nunca habló de alimentos. Y solo las del rubro: "comida" no
    // responde "¿transportas alimentos?" en un restorán.
    const condiciones = new Set(
      Object.entries(N.condiciones)
        .filter(([, c]) => (!c.rubros || c.rubros.includes(deRubro)) && coincide(t, c.claves))
        .map(([id]) => id),
    );
    const ideas = new Set(IDEAS.filter((i) => coincide(t, i.claves)).map((i) => i.id));
    // Lo del modelo se suma a lo de las palabras clave, nunca lo resta: si las
    // dos cosas leyeron algo, las dos se muestran y la persona corrige.
    // El rubro se vuelve a filtrar acá porque el servidor lo validó contra el
    // rubro que ÉL eligió, y la persona pudo haber elegido otro en la grilla.
    const condNo = new Set();
    if (M) {
      for (const m of M.modos) if (N.modos[m]?.rubro === deRubro) modos.add(m);
      for (const id of M.condSi) if (condVale(id, deRubro)) condiciones.add(id);
      // Un "no" del modelo es una respuesta, no un silencio: vale aparte.
      for (const id of M.condNo) if (condVale(id, deRubro) && !condiciones.has(id)) condNo.add(id);
      for (const i of M.ideas) if (i in ideaPorId) ideas.add(i);
    }
    return { rubro, modos, condiciones, condNo, ideas, lugares: lugaresDelTexto(texto) };
  }


  // Señales del negocio que se leen del relato. Son descriptivas: ayudan a
  // confirmar que entendimos, pero NO suman permisos ni seguros, porque eso
  // solo entra con norma verificada (ver docs/ESTADO.md). Las que suman
  // permisos son las actividades de N.modos; por eso acá no se repiten.
  const IDEAS = [
    // transversales
    { id: "trabajadores", n: "Con trabajadores contratados", claves: ["trabajador(es)?", "empleado(s)?", "personal\\b", "contrato(s)? de trabajo", "dependiente(s)?"] },
    { id: "online", n: "Vende por internet", claves: ["online", "instagram", "facebook", "tienda web", "pagina web", "redes sociales", "ecommerce", "whatsapp"] },
    { id: "comex", n: "Importa o exporta", claves: ["importa", "importacion", "exporta", "exportacion", "aduana"] },
    { id: "unipersonal", n: "Trabajo solo o en familia", claves: ["yo solo", "yo sola", "familiar(es)?", "en familia", "unipersonal", "independiente"] },
    { id: "temporada", n: "Con temporada alta", claves: ["temporada", "verano", "fiestas patrias", "navidad"] },
    // transporte
    { id: "pasajeros", n: "Transporte de pasajeros", claves: ["pasajeros", "taxi", "colectivo", "bus\\b", "minibus", "traslado de personas"] },
    { id: "escolar", n: "Transporte escolar", claves: ["escolar", "colegio(s)?", "furgon escolar"] },
    { id: "grua", n: "Grúa y rescate", claves: ["grua", "rescate vehicular", "remolque"] },
    { id: "aridos", n: "Áridos y camión tolva", claves: ["aridos", "tolva", "ripio", "gravilla"] },
    { id: "forestal", n: "Carga forestal", claves: ["forestal", "madera", "troncos", "rolliz"] },
    { id: "fruta", n: "Carga de fruta o cosecha", claves: ["fruta", "cosecha", "uva", "cerezas"] },
    { id: "flota", n: "Flota de varios vehículos", claves: ["flota", "mis camiones", "varios camiones", "varios vehiculos", "dos camiones", "tres camiones"] },
    { id: "ruralruta", n: "Rutas rurales o de montaña", claves: ["cordillera", "camino rural", "caminos de tierra", "ruta rural", "precordillera"] },
    { id: "mineria", n: "Servicio a minería", claves: ["mineria", "minera", "faena minera"] },
    // construcción
    { id: "contratista", n: "Maestro o contratista", claves: ["maestro", "contratista", "albanil", "constructor"] },
    { id: "altura", n: "Trabajo en altura", claves: ["altura", "andamio(s)?", "techumbre", "techos"] },
    { id: "maquinaria", n: "Maquinaria pesada", claves: ["retroexcavadora", "excavadora", "bulldozer", "maquinaria pesada", "motoniveladora"] },
    { id: "subcontrato", n: "Trabaja como subcontratista", claves: ["subcontrat", "subcontrato"] },
    // comercio
    { id: "reventa", n: "Reventa de productos", claves: ["reventa", "revendo", "distribuidor", "mayorista"] },
    // gastronomía
    { id: "alcohol", n: "Venta de alcohol", claves: ["alcohol", "cerveza", "vino\\b", "pub\\b", "botilleria", "bar\\b"] },
    { id: "eventos", n: "Eventos y banquetería", claves: ["evento(s)?", "banquete", "banqueteria", "catering", "matrimonios"] },
    { id: "produccion", n: "Cocina de producción", claves: ["pasteleria", "panaderia", "pastelero", "cocina de produccion", "conservas"] },
    // agro
    { id: "riego", n: "Riego y derechos de agua", claves: ["riego", "pozo\\b", "derechos de agua", "regante"] },
    { id: "apicola", n: "Apicultura", claves: ["apicol", "abejas", "miel\\b", "colmenas"] },
    { id: "tractor", n: "Maquinaria agrícola", claves: ["tractor(es)?", "cosechadora", "maquinaria agricola"] },
    // pesca y acuicultura
    // manufactura
    { id: "textil", n: "Textil y confección", claves: ["costura", "confeccion", "textil", "ropa\\b", "bordado"] },
    { id: "carpinteria", n: "Carpintería y muebles", claves: ["carpinter", "muebles", "ebanister"] },
    { id: "elabora", n: "Elabora alimentos para vender", claves: ["elaboro", "elaboramos", "mermelada", "dulces", "embutidos", "quesos"] },
    // turismo
    // servicios
    { id: "datos", n: "Maneja datos de clientes", claves: ["base de datos", "datos personales", "datos de clientes", "crm\\b"] },
    { id: "remoto", n: "Trabajo remoto", claves: ["remoto", "teletrabajo", "a distancia"] },
    // salud y cuidado
    { id: "farmacia", n: "Medicamentos o farmacia", claves: ["farmacia", "medicamento(s)?", "botiquin"] },
  ];
  const ideaPorId = Object.fromEntries(IDEAS.map((i) => [i.id, i]));

  // Las actividades de un rubro, en el orden de normativa.js, y las prendidas del rubro actual.
  // estado.modos puede guardar actividades de otro rubro (si la persona cambia y
  // vuelve, no las pierde), pero la ruta solo usa las del rubro elegido.
  const modosDe = (rid) => Object.keys(N.modos).filter((m) => N.modos[m].rubro === rid);
  const modosActivos = () => modosDe(estado.rubro).filter((m) => estado.modos.has(m));

  // ---------- formulario ----------
  const form = $("#consulta");
  const relato = $("#relato");
  const selRegion = $("#region");
  const grilla = $("#rubros");
  const error = $("#error");

  for (const r of REGIONES) selRegion.append(el("option", { value: r.c, text: r.n }));
  $("#todos-lugares").append(
    ...REGIONES.map((r) => el("option", { value: `Región de ${r.n}` })),
    ...COMUNAS.map((c) => el("option", { value: `${c.n}, ${nombreRegion[c.r]}` })),
  );

  for (const r of RUBROS) {
    const b = el(
      "button",
      {
        type: "button",
        class: "area",
        "data-rubro": r.id,
        "aria-pressed": "false",
        title: r.d,
        onclick: () => {
          elegirRubro(r.id, true);
          // Las actividades se leen del relato para el rubro que eligió la persona.
          if (relato.value.trim()) aplicarRelato(relato.value, { rubroFijo: true });
        },
      },
      svg(ICONOS[r.id]),
      el("span", { class: "area-n", text: r.n }),
    );
    grilla.append(b);
  }

  function elegirRubro(id, animar = false) {
    estado.rubro = id;
    guardar();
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
    pintarIdeas();
  }

  // Los tipos de transporte viven en la misma lista que las demás señales.
  function pintarChips(nuevos = new Set()) {
    pintarIdeas(new Set([...nuevos].map((m) => `m:${m}`)));
  }

  // ---------- ¿dónde está tu empresa? ----------
  const listaLugares = $("#lugares");
  const inComuna = $("#comuna");
  const inNuevo = $("#nuevo-lugar");

  // Cada cambio del perfil: se pinta, se guarda y, si la ruta está a la vista, se rehace.
  function cambio() {
    pintarPerfil();
    guardar();
    if (!$("#resultado").hidden && listo()) mostrarRuta();
  }

  function pintarPerfil({ foco = null, nueva = null } = {}) {
    $("#p-misma").setAttribute("aria-pressed", String(estado.misma));
    $("#p-varias").setAttribute("aria-pressed", String(!estado.misma));
    $("#p-una").hidden = !estado.misma;
    $("#p-detalle").hidden = estado.misma;
    selRegion.value = estado.region ?? "";
    if (document.activeElement !== inComuna) {
      inComuna.value = estado.comuna?.cut ? comunaPorCut[estado.comuna.cut].n : estado.comuna?.texto || "";
    }
    $("#comunas-region").replaceChildren(...COMUNAS.filter((c) => c.r === estado.region).map((c) => el("option", { value: c.n })));
    const nota = $("#comuna-nota");
    nota.hidden = !estado.comuna?.texto;
    nota.textContent = estado.comuna?.texto
      ? `“${estado.comuna.texto}” no está en la lista oficial de comunas: la guardamos como nota y no la usamos para decidir nada.`
      : "";

    listaLugares.replaceChildren(...estado.lugares.map(filaLugar));
    if (foco) listaLugares.querySelector(`[data-foco="${foco}"]`)?.focus();
    if (nueva && motion && !sinMovimiento) {
      const li = listaLugares.querySelector(`[data-k="${nueva}"]`);
      if (li) motion.animate(li, { opacity: [0, 1], y: [-6, 0] }, { duration: 0.25 });
    }
    $("#perfil-resumen").textContent = resumenPerfil();
    pintarMapa();
  }

  function filaLugar(l) {
    const nombre = nombreLugar(l);
    const region = el(
      "select",
      { class: "lugar-region", "aria-label": `Región de ${nombre}`, "data-foco": `${l.k}|region`, onchange: (e) => cambiarRegion(l, Number(e.target.value)) },
      REGIONES.map((r) => el("option", { value: r.c, text: r.n, selected: r.c === l.region })),
    );
    return el(
      "li",
      { class: `lugar${l.roles.size ? "" : " sin-rol"}`, "data-k": l.k },
      el(
        "div",
        { class: "lugar-cab" },
        l.cut ? el("span", { class: "lugar-n", text: comunaPorCut[l.cut].n }) : null,
        region,
        el("button", {
          type: "button",
          class: "lugar-quitar",
          "aria-label": `Quitar ${nombre}`,
          title: `Quitar ${nombre}`,
          text: "×",
          onclick: () => {
            estado.lugares = estado.lugares.filter((x) => x !== l);
            cambio();
            inNuevo.focus();
          },
        }),
      ),
      el(
        "div",
        { class: "roles", role: "group", "aria-label": `Qué tiene tu empresa en ${nombre}` },
        ORDEN_ROLES.map((r) =>
          el("button", {
            type: "button",
            class: `rol ${r}`,
            "aria-pressed": String(l.roles.has(r)),
            "data-foco": `${l.k}|${r}`,
            title: ROLES[r].d,
            text: ROLES[r].n,
            onclick: (e) => alternarRol(l, r, e.currentTarget),
          }),
        ),
      ),
    );
  }

  function alternarRol(l, r, boton) {
    const poner = !l.roles.has(r);
    if (poner && r === "registro") for (const x of estado.lugares) x.roles.delete("registro");
    poner ? l.roles.add(r) : l.roles.delete(r);
    l.manual = true;
    pintarPerfil({ foco: `${l.k}|${r}` });
    guardar();
    if (!$("#resultado").hidden && listo()) mostrarRuta();
    const b = listaLugares.querySelector(`[data-foco="${l.k}|${r}"]`) || boton;
    if (poner && motion && !sinMovimiento) motion.animate(b, { scale: [0.85, 1.06, 1] }, { duration: 0.3 });
  }

  // Cambiar la región de una fila suelta su comuna: la comuna ya no calza.
  function cambiarRegion(l, c) {
    const k = claveLugar(c, null);
    const otro = estado.lugares.find((x) => x !== l && x.k === k);
    if (otro) {
      for (const r of l.roles) otro.roles.add(r);
      otro.manual = true;
      estado.lugares = estado.lugares.filter((x) => x !== l);
    } else {
      Object.assign(l, { region: c, cut: null, k, manual: true });
    }
    pintarPerfil({ foco: `${k}|region` });
    guardar();
    if (!$("#resultado").hidden && listo()) mostrarRuta();
  }

  function agregarLugar() {
    const texto = inNuevo.value.trim();
    const err = $("#agregar-error");
    if (!texto) return;
    const r = resolverLugar(texto);
    if (!r) {
      err.textContent = `No encontramos “${texto}” entre las comunas ni las regiones. Revisa cómo se escribe o elige una opción de la lista.`;
      err.hidden = false;
      return;
    }
    err.hidden = true;
    inNuevo.value = "";
    const k = claveLugar(r.region, r.cut);
    if (!estado.lugares.some((l) => l.k === k)) {
      const l = nuevoLugar(r.region, r.cut, ["opera"], "usuario");
      l.manual = true;
      estado.lugares.push(l);
    }
    pintarPerfil({ nueva: k });
    guardar();
    if (!$("#resultado").hidden && listo()) mostrarRuta();
  }

  // "Todo en la misma región" -> detalle: la región queda con los roles que nadie tenía.
  function pasarAVarias() {
    if (!estado.misma) return;
    estado.misma = false;
    if (estado.region) {
      const faltan = ORDEN_ROLES.filter((r) => !estado.lugares.some((l) => l.roles.has(r)));
      const cut = estado.comuna?.cut || null;
      const k = claveLugar(estado.region, cut);
      let l = estado.lugares.find((x) => x.k === k);
      if (!l && faltan.length) {
        l = nuevoLugar(estado.region, cut, [], "usuario");
        l.manual = true;
        estado.lugares.unshift(l);
      }
      if (l) for (const r of faltan) l.roles.add(r);
    }
  }

  function pasarAMisma() {
    if (estado.misma) return;
    estado.misma = true;
    const base = estado.lugares.find((l) => l.roles.has("registro")) || estado.lugares[0];
    if (base) {
      estado.region = base.region;
      estado.comuna = base.cut ? { cut: base.cut } : null;
    }
  }

  function resumenPerfil() {
    const P = perfil();
    if (!P) return "";
    if (P.misma) {
      const c = estado.comuna?.cut ? `${comunaPorCut[estado.comuna.cut].n}, ` : "";
      return `Tu empresa está registrada, tiene su local, opera y vende en ${c}${nombreRegion[estado.region]}.`;
    }
    const frases = [];
    if (P.registro) frases.push(`Registrada en ${nombreLugar(P.registro)}.`);
    if (P.locales.length) frases.push(`${P.locales.length > 1 ? "Locales" : "Local"} en ${listaHumana(P.locales.map(nombreLugar))}.`);
    if (P.opera.size) frases.push(`Operas en ${nombresDe(P.opera)}.`);
    const vende = new Set(P.lugares.filter((l) => l.roles.has("vende")).map((l) => l.region));
    if (vende.size) frases.push(`Vendes en ${nombresDe(vende)}.`);
    return frases.join(" ");
  }

  $("#p-misma").addEventListener("click", () => {
    pasarAMisma();
    cambio();
  });
  $("#p-varias").addEventListener("click", () => {
    pasarAVarias();
    cambio();
    inNuevo.focus();
  });
  selRegion.addEventListener("change", () => {
    estado.region = selRegion.value ? Number(selRegion.value) : null;
    if (estado.comuna?.cut && comunaPorCut[estado.comuna.cut].r !== estado.region) estado.comuna = null;
    cambio();
  });
  inComuna.addEventListener("change", () => {
    const texto = inComuna.value.trim();
    if (!texto) estado.comuna = null;
    else {
      const r = resolverLugar(texto, estado.region);
      if (r?.cut) {
        // La comuna oficial manda: si es de otra región, la región se corrige sola.
        estado.comuna = { cut: r.cut };
        estado.region = r.region;
      } else estado.comuna = { texto };
    }
    inComuna.blur();
    cambio();
  });
  $("#agregar").addEventListener("click", agregarLugar);
  inNuevo.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      agregarLugar();
    }
  });

  // "Lo que entendimos" parte vacío. Todo lo que aparece sale del relato: los
  // tipos de transporte (fletes, última milla…) y las demás señales. Tocar un
  // chip lo apaga o lo vuelve a prender, y el relato no pisa lo que apagó la persona.
  function pintarIdeas(nuevas = new Set()) {
    const cont = $("#ideas");
    const items = [
      ...modosDe(estado.rubro)
        .filter((id) => estado.modosVistos.has(id) || estado.modos.has(id))
        .map((id) => ({ k: `m:${id}`, n: N.modos[id].n, d: N.modos[id].d, on: estado.modos.has(id), alternar: () => {
          if (estado.modos.has(id)) {
            estado.modos.delete(id);
            estado.modosAuto.delete(id);
            estado.modosOff.add(id);
          } else {
            estado.modos.add(id);
            estado.modosOff.delete(id);
          }
        } })),
      ...IDEAS.filter((i) => estado.ideas.has(i.id)).map((i) => ({
        k: `i:${i.id}`,
        n: i.n,
        d: "",
        on: !estado.ideasOff.has(i.id),
        alternar: () => (estado.ideasOff.has(i.id) ? estado.ideasOff.delete(i.id) : estado.ideasOff.add(i.id)),
      })),
    ];
    const vacio = $("#ideas-vacio");
    vacio.hidden = items.length > 0;
    const pista = rubroPorId[estado.rubro]?.pista;
    vacio.textContent = `Todavía no hay nada. ${pista || "Cuéntanos tu negocio arriba y aquí aparece lo que entendimos."}`;
    $("#ideas-nota").hidden = items.length === 0;
    cont.replaceChildren(
      ...items.map((it) => {
        const b = el("button", {
          type: "button",
          class: "chip",
          "data-idea": it.k,
          "aria-pressed": String(it.on),
          title: it.d,
          text: it.n,
          onclick: () => {
            it.alternar();
            pintarIdeas();
            guardar();
          },
        });
        if (nuevas.has(it.k) && motion && !sinMovimiento) motion.animate(b, { opacity: [0, 1], scale: [0.85, 1.05, 1] }, { duration: 0.35 });
        return b;
      }),
    );
  }

  // ---------- el relato ----------
  let espera;
  relato.addEventListener("input", () => {
    clearTimeout(espera);
    espera = setTimeout(() => aplicarRelato(relato.value), 250);
  });

  // Lo leído del relato se rehace en cada cambio; lo que tocó la persona se respeta.
  function aplicarRelato(texto, { rubroFijo = false } = {}) {
    const { rubro, modos, condiciones, condNo, ideas, lugares } = interpretar(texto, rubroFijo);
    if (!rubroFijo && rubro && rubro !== estado.rubro) elegirRubro(rubro, true);
    const nuevas = new Set();
    for (const m of modos) if (!estado.modosVistos.has(m)) nuevas.add(`m:${m}`);
    for (const i of ideas) if (!estado.ideas.has(i)) nuevas.add(`i:${i}`);
    // Lo que el relato puso y ya no nombra, se va; lo que la persona apagó no vuelve.
    for (const m of [...estado.modosAuto]) {
      if (modos.has(m)) continue;
      estado.modosAuto.delete(m);
      estado.modos.delete(m);
    }
    for (const m of [...estado.modosOff]) if (!modos.has(m)) estado.modosOff.delete(m);
    for (const m of modos) {
      if (estado.modosOff.has(m) || estado.modos.has(m)) continue;
      estado.modos.add(m);
      estado.modosAuto.add(m);
    }
    estado.modosVistos = modos;
    estado.ideas = ideas;
    pintarIdeas(nuevas);
    guardar();

    for (const id of Object.keys(N.condiciones)) {
      // Lo que contestó la persona no se pisa, venga del relato o del modelo.
      if (estado.condManual.has(id)) continue;
      if (condiciones.has(id)) estado.condiciones[id] = true;
      // "No" contestado por el modelo. Sin esto habría que dejarlo sin
      // responder, y la ruta seguiría preguntando algo que ya está dicho.
      else if (condNo && condNo.has(id)) estado.condiciones[id] = false;
      else delete estado.condiciones[id];
    }

    const antes = new Set(estado.lugares.map((l) => l.k));
    if (lugares.length && estado.misma && estado.region && !estado.lugares.some((l) => l.region === estado.region)) {
      // La región elegida a mano no se pierde cuando el relato nombra otra.
      pasarAVarias();
      estado.misma = true;
    }
    estado.lugares = estado.lugares.filter((l) => l.origen !== "relato" || l.manual);
    for (const n of lugares) {
      if (estado.lugares.some((l) => l.k === n.k)) continue;
      if (n.roles.has("registro") && estado.lugares.some((l) => l.roles.has("registro"))) {
        n.roles.delete("registro");
        if (!n.roles.size) n.roles.add("opera");
      }
      estado.lugares.push(n);
    }
    const regiones = new Set(estado.lugares.map((l) => l.region));
    if (lugares.length) {
      if (regiones.size === 1) {
        estado.misma = true;
        estado.region = [...regiones][0];
        const fijo = estado.lugares.find((l) => l.cut && (l.roles.has("registro") || l.roles.has("local")));
        if (fijo) estado.comuna = { cut: fijo.cut };
      } else estado.misma = false;
    }
    const nueva = estado.lugares.find((l) => !antes.has(l.k))?.k;
    pintarPerfil({ nueva });
    guardar();
  }

  for (const caso of N.casos) {
    $("#casos").append(
      el("button", {
        type: "button",
        class: "btn-link",
        text: caso.boton,
        onclick: () => {
          Object.assign(estado, { rubro: null, misma: true, region: null, comuna: null, lugares: [] });
          estado.modos.clear();
          relato.value = caso.texto;
          aplicarRelato(relato.value);
          relato.focus();
        },
      }),
    );
  }
  // "Prueba con un fletero de Victoria o pesca artesanal en Los Lagos."
  const botonesCaso = [...$("#casos").querySelectorAll("button")];
  botonesCaso.slice(0, -1).forEach((b) => b.after(botonesCaso.length > 2 ? ", " : " o "));
  $("#casos").append(".");

  // ---------- recordar el perfil: solo en este navegador ----------
  const LLAVE = "guia-ruta:perfil:v1";

  function guardar() {
    try {
      localStorage.setItem(
        LLAVE,
        JSON.stringify({
          rubro: estado.rubro,
          modos: [...estado.modos],
          relato: relato.value,
          ideas: [...estado.ideas],
          ideasOff: [...estado.ideasOff],
          misma: estado.misma,
          region: estado.region,
          comuna: estado.comuna,
          lugares: estado.lugares.map((l) => ({ region: l.region, cut: l.cut, roles: [...l.roles], origen: l.origen, manual: l.manual })),
          condiciones: estado.condiciones,
          condManual: [...estado.condManual],
          tengoSeg: [...estado.tengoSeg],
          paso: estado.paso,
          tengoPapel: [...estado.tengoPapel],
          rutaPaso: estado.rutaPaso,
        }),
      );
    } catch {
      /* sin localStorage (modo privado estricto): la web funciona igual, sin recordar */
    }
    // Cada cambio puede abrir o cerrar etapas del formulario (o cambiar el resumen).
    pintarEtapas();
  }

  function recuperar() {
    let g;
    try {
      g = JSON.parse(localStorage.getItem(LLAVE));
    } catch {
      return false;
    }
    if (!g || typeof g !== "object") return false;
    const regionOk = (c) => c in nombreRegion;
    const cutOk = (cut) => cut == null || (cut in comunaPorCut);
    estado.misma = g.misma !== false;
    estado.region = regionOk(g.region) ? g.region : null;
    estado.comuna = g.comuna?.cut && cutOk(g.comuna.cut) ? { cut: g.comuna.cut } : g.comuna?.texto ? { texto: String(g.comuna.texto) } : null;
    estado.lugares = (Array.isArray(g.lugares) ? g.lugares : [])
      .filter((l) => regionOk(l.region) && cutOk(l.cut))
      .map((l) => ({ ...nuevoLugar(l.region, l.cut, (l.roles || []).filter((r) => r in ROLES), l.origen === "relato" ? "relato" : "usuario"), manual: true }));
    for (const m of g.modos || []) if (m in N.modos) estado.modos.add(m);
    if (typeof g.relato === "string") relato.value = g.relato;
    estado.modosVistos = interpretar(relato.value).modos;
    estado.modosAuto = new Set([...estado.modosVistos].filter((m) => estado.modos.has(m)));
    estado.modosOff = new Set([...estado.modosVistos].filter((m) => !estado.modos.has(m)));
    estado.ideas = new Set((g.ideas || []).filter((i) => i in ideaPorId));
    estado.ideasOff = new Set((g.ideasOff || []).filter((i) => i in ideaPorId));
    estado.condiciones = {};
    estado.condManual = new Set();
    for (const [id, v] of Object.entries(g.condiciones || {})) if (id in N.condiciones && typeof v === "boolean") estado.condiciones[id] = v;
    for (const id of g.condManual || []) if (id in N.condiciones) estado.condManual.add(id);
    estado.tengoSeg = new Set((g.tengoSeg || []).filter((id) => id in N.seguros));
    estado.tengoPapel = new Set((g.tengoPapel || []).filter((t) => typeof t === "string"));
    if (typeof g.rutaPaso === "string") estado.rutaPaso = g.rutaPaso;
    if (g.rubro in rubroPorId) elegirRubro(g.rubro);
    // Se vuelve a la etapa guardada, salvo que falte algo de una anterior.
    const pasoGuardado = Number.isInteger(g.paso) ? g.paso : 1;
    estado.paso = Math.max(1, Math.min(pasoGuardado, pasoAlcanzable()));
    pintarChips();
    pintarIdeas();
    pintarPerfil();
    pintarEtapas();
    return true;
  }

  $("#reiniciar").addEventListener("click", () => {
    try {
      localStorage.removeItem(LLAVE);
    } catch {
      /* nada que borrar */
    }
    Object.assign(estado, { rubro: null, misma: true, region: null, comuna: null, lugares: [], zona: "rural", peso: 5, condiciones: {} });
    estado.modos.clear();
    estado.ideas = new Set();
    estado.licit = { fase: "cerrada", vehiculos: new Set(), dronServicio: false, chileProv: "" };
    estado.modosVistos = new Set();
    estado.modosAuto = new Set();
    estado.modosOff = new Set();
    estado.ideasOff.clear();
    estado.condManual.clear();
    estado.tengoSeg.clear();
    estado.tengoPapel.clear();
    estado.rutaPaso = "papeles";
    estado.buscandoCorredor = false;
    estado.paso = 1;
    relato.value = "";
    for (const b of grilla.children) b.setAttribute("aria-pressed", "false");
    pintarChips();
    pintarIdeas();
    pintarPerfil();
    error.hidden = true;
    $("#agregar-error").hidden = true;
    $("#resultado").hidden = true;
    irAEtapa(1);
  });

  // Un rubro con guía necesita al menos una actividad: sin ella no sabemos qué permisos mostrar.
  const faltaActividad = () => rubroPorId[estado.rubro]?.guia && !modosActivos().length;
  const listo = () => estado.rubro && perfil() && !faltaActividad();

  // ---------- el formulario por etapas ----------
  // Cada etapa se guarda al tiro (guardar() corre con cada cambio), así que
  // avanzar y volver nunca pierde nada. Solo se puede saltar hacia adelante
  // hasta la primera etapa a la que le falta algo.
  const ETAPAS = 4;
  const etapas = [...form.querySelectorAll(".etapa")];
  const botonesEtapa = [...form.querySelectorAll(".etapa-btn")];
  const btnAtras = $("#atras");
  const btnSiguiente = $("#siguiente");
  const SIGUIENTE = { 1: "Siguiente: tu negocio", 2: "Siguiente: dónde estás", 3: "Ver mi ruta" };

  // Qué le falta a la etapa n para darla por completa (null si nada).
  function faltaEn(n) {
    if (n === 1 && !estado.rubro) return "Elige el área a la que te dedicas para seguir.";
    if (n === 2 && faltaActividad()) return `Para seguir nos falta saber ${rubroPorId[estado.rubro].falta}: cuéntalo en el cuadro o toca una actividad.`;
    if (n === 3 && !perfil()) {
      return estado.misma
        ? "Para armar tu ruta nos falta saber dónde está tu empresa: elige tu región."
        : "Para armar tu ruta nos falta saber dónde está tu empresa: agrega al menos un lugar y marca qué tienes ahí.";
    }
    return null;
  }

  // La etapa más lejana a la que se puede llegar con lo que ya está respondido.
  function pasoAlcanzable() {
    for (let n = 1; n < ETAPAS; n++) if (faltaEn(n)) return n;
    return ETAPAS;
  }

  function pintarEtapas() {
    if (!etapas.length) return;
    const tope = pasoAlcanzable();
    for (const s of etapas) s.hidden = Number(s.dataset.etapa) !== estado.paso;
    for (const b of botonesEtapa) {
      const n = Number(b.dataset.ir);
      const hecho = n < estado.paso || (n <= tope && n !== estado.paso && !faltaEn(n));
      b.classList.toggle("hecho", hecho && n !== ETAPAS);
      b.disabled = n > tope;
      if (n === estado.paso) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
      const nom = b.querySelector(".etapa-nom").textContent;
      b.setAttribute("aria-label", `Paso ${n}, ${nom}${n === estado.paso ? " (estás aquí)" : hecho ? " (listo)" : ""}`);
    }
    [...$("#letrero-pasos").children].forEach((li, i) => {
      li.classList.toggle("actual", i + 1 === estado.paso);
      li.classList.toggle("hecho", i + 1 < estado.paso);
    });
    $("#etapas-avance").style.width = `${((estado.paso - 1) / (ETAPAS - 1)) * 100}%`;
    btnAtras.hidden = estado.paso === 1;
    $("#etapa-nav").hidden = estado.paso === ETAPAS;
    btnSiguiente.textContent = SIGUIENTE[estado.paso] || "";
    // El aviso se va solo cuando la persona completa lo que faltaba.
    if (!error.hidden && !faltaEn(estado.paso)) error.hidden = true;
    if (estado.paso === ETAPAS) pintarResumen();
  }

  // El resumen de la etapa 4: lo que la persona contestó, con un atajo para cambiar cada cosa.
  function pintarResumen() {
    const rubro = rubroPorId[estado.rubro];
    const acts = modosActivos().map((m) => N.modos[m].n);
    const texto = relato.value.trim();
    const corto = texto.length > 140 ? `${texto.slice(0, 137).trimEnd()}…` : texto;
    const filas = [
      [1, "Tu área", rubro ? rubro.n : "—"],
      [2, "Tu negocio", [corto ? `«${corto}»` : "Sin relato.", acts.length ? ` Actividades: ${listaHumana(acts.map(minuscula))}.` : ""].join("")],
      [3, "Dónde", resumenPerfil() || "—"],
    ];
    $("#resumen-form").replaceChildren(
      ...filas.map(([n, t, v]) =>
        el(
          "div",
          { class: "resumen-fila" },
          el("dt", { text: t }),
          el("dd", {}, el("span", { text: v }), el("button", { type: "button", class: "btn-link", text: "Cambiar", "aria-label": `Cambiar ${t.toLowerCase()}`, onclick: () => irAEtapa(n) })),
        ),
      ),
    );
  }

  function irAEtapa(n, { foco = true } = {}) {
    const destino = Math.max(1, Math.min(n, ETAPAS));
    form.dataset.dir = destino < estado.paso ? "atras" : "adelante";
    estado.paso = destino;
    error.hidden = true;
    guardar();
    if (!foco) return;
    const h = form.querySelector(`.etapa[data-etapa="${estado.paso}"] .etapa-titulo`);
    h?.focus({ preventScroll: true });
    if (form.getBoundingClientRect().top < 0) form.scrollIntoView({ behavior: sinMovimiento ? "auto" : "smooth", block: "start" });
  }

  // Avanzar valida la etapa actual (y las anteriores); si falta algo, se queda y lo dice.
  function avanzar() {
    for (let n = 1; n <= estado.paso; n++) {
      const falta = faltaEn(n);
      if (!falta) continue;
      if (n < estado.paso) irAEtapa(n);
      error.textContent = falta;
      error.hidden = false;
      return;
    }
    if (estado.paso < ETAPAS - 1) return irAEtapa(estado.paso + 1);
    irAEtapa(ETAPAS, { foco: false });
    estado.rutaPaso = "papeles";
    mostrarRuta({ animar: true });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    avanzar();
  });
  btnAtras.addEventListener("click", () => irAEtapa(estado.paso - 1));
  for (const b of botonesEtapa) {
    b.addEventListener("click", () => {
      const n = Number(b.dataset.ir);
      if (n === ETAPAS && listo()) {
        irAEtapa(ETAPAS, { foco: false });
        mostrarRuta({ animar: true });
      } else irAEtapa(n);
    });
  }
  $("#ir-ruta").addEventListener("click", () => mostrarRuta({ animar: true }));

  // ---------- dictado por voz (Web Speech API, sin llaves) ----------
  // Tres cosas lo rompen y las tres fallaban en silencio: el navegador sin la
  // API (el boton se escondia y nadie sabia por que), el origen sin microfono
  // disponible (abrir index.html con doble clic, que el README ofrece como
  // forma valida de usar el sitio) y los errores del reconocedor, que se
  // perdian porque `rec.onerror = rec.onend` los trataba como un fin normal.
  // Ahora el boton dice por que no funciona y que hacer en su lugar.
  const Reconocedor = window.SpeechRecognition || window.webkitSpeechRecognition;
  const mic = $("#dictar");
  const avisoDictado = $("#dictado-aviso");
  const etiquetaMic = mic.querySelector("span");
  const comoArchivo = location.protocol === "file:";

  // Los codigos los define la Web Speech API. "aborted" es el usuario parando.
  const ERRORES_DICTADO = {
    "not-allowed": "No tenemos permiso para usar el micrófono. Dáselo al sitio en el candado de la barra de direcciones y vuelve a tocar Dictar.",
    "service-not-allowed": "El navegador bloqueó su servicio de dictado. Revisa los permisos del sitio.",
    "audio-capture": "No encontramos un micrófono conectado.",
    network: "El dictado de Chrome manda el audio a sus servidores, así que necesita internet. Sin red, escribe tu relato en el cuadro.",
    "no-speech": "No alcanzamos a escuchar nada. Toca Dictar y habla cerca del micrófono.",
    aborted: "",
  };

  function decirDictado(texto) {
    avisoDictado.textContent = texto || "";
    avisoDictado.hidden = !texto;
  }

  function dictadoApagado(motivo) {
    mic.hidden = false;
    mic.disabled = true;
    mic.title = motivo;
    decirDictado(motivo);
  }

  if (!Reconocedor) {
    dictadoApagado(
      "El dictado usa la Web Speech API del navegador y este no la tiene: hoy funciona en Chrome y en Edge. Escribe tu relato en el cuadro, que es exactamente lo mismo.",
    );
  } else if (comoArchivo) {
    dictadoApagado(
      "Abriste la página como archivo, y así el navegador no deja pedir el micrófono. Para dictar, levanta el sitio con «python3 -m http.server 5173 --directory apps/web» y entra por http://localhost:5173. También puedes escribir tu relato.",
    );
  } else {
    mic.hidden = false;
    let rec = null;
    const soltar = () => {
      rec = null;
      mic.setAttribute("aria-pressed", "false");
      etiquetaMic.textContent = "Dictar";
    };
    mic.addEventListener("click", () => {
      if (rec) return rec.stop();
      decirDictado("");
      rec = new Reconocedor();
      rec.lang = "es-CL";
      rec.interimResults = true;
      const base = relato.value ? `${relato.value.trim()} ` : "";
      rec.onresult = (ev) => {
        relato.value = base + [...ev.results].map((r) => r[0].transcript).join(" ");
        aplicarRelato(relato.value);
      };
      rec.onend = () => {
        soltar();
        // Terminó de hablar: ahora sí vale la pena preguntarle al modelo.
        afinarConModelo();
      };
      rec.onerror = (ev) => {
        const dicho = ERRORES_DICTADO[ev.error];
        decirDictado(dicho === undefined ? `El dictado falló (${ev.error}). Escribe tu relato en el cuadro.` : dicho);
        soltar();
      };
      try {
        rec.start();
      } catch (e) {
        // start() tira InvalidStateError si ya hay un reconocedor andando.
        decirDictado(`No pudimos empezar a dictar (${e.name}). Escribe tu relato en el cuadro.`);
        soltar();
        return;
      }
      mic.setAttribute("aria-pressed", "true");
      etiquetaMic.textContent = "Escuchando…";
    });
  }

  // ---------- afinar el relato con un modelo ----------
  // Las palabras clave contestan al instante y gratis; el modelo contesta
  // mejor y cuesta plata y tokens. Así que el modelo NO va en el `input` del
  // relato, que dispara cada 250 ms: va cuando la persona TERMINÓ de contar
  // (sale del cuadro, termina de dictar, o lo pide con el botón). Y nunca dos
  // veces con el mismo texto.
  //
  // El orden en pantalla es el que importa: primero responden las palabras
  // clave, y la pantalla ya tiene algo; el modelo llega después y reemplaza lo
  // que puso el relato. Si no llega, no pasa nada.
  const botonIa = $("#afinar");
  const avisoIa = $("#ia-aviso");
  const PALABRAS_MINIMAS = 4; // menos que esto no alcanza ni para el modelo
  const palabras = (txt) => txt.trim().split(/\s+/).filter(Boolean).length;
  let ultimoAfinado = "";
  let afinando = false;

  // La lista cerrada que puede elegir el modelo. Va en el pedido porque
  // `normativa.js` es un objeto JavaScript con comentarios y comas finales, no
  // JSON: parsearlo desde Python sería frágil, y la función de Vercel no
  // instala el workspace. Acá ya está cargado y este es su dueño.
  //
  // Las `claves` (las expresiones regulares) NO se mandan: al modelo no le
  // sirven y son ruido en el prompt.
  function catalogoParaModelo() {
    const op = (id, n, d, rubros) => ({ id, n: n || "", d: d || "", rubros: rubros || [] });
    return {
      rubros: RUBROS.map((r) => op(r.id, r.n, r.d)),
      // `N.modos[id].rubro` es UN string y el catálogo quiere una lista. Si se
      // manda vacío, el servidor entiende "vale en cualquier rubro", que acá
      // sería falso: una actividad de gastronomía no puede prenderse en pesca.
      modos: Object.entries(N.modos).map(([id, m]) => op(id, m.n, m.d, [m.rubro])),
      // En las condiciones la pregunta es el nombre y la nota la explica.
      condiciones: Object.entries(N.condiciones).map(([id, c]) => op(id, c.pregunta, c.nota, c.rubros)),
      ideas: IDEAS.map((i) => op(i.id, i.n, "")),
    };
  }

  // Un solo lugar dice qué está pasando con la IA, y siempre dice la verdad:
  // "lo puso un modelo" y "lo pusieron palabras clave" no son lo mismo, y la
  // pyme tiene que poder saber cuál de los dos está mirando.
  function pintarIa(fase, extra) {
    const M = estado.delModelo;
    let txt = "";
    if (fase === "pensando") txt = "Leyendo tu relato con IA…";
    else if (fase === "corto") txt = "Cuéntanos un poco más y lo afinamos con IA.";
    else if (fase === "sin-modelo") {
      txt =
        extra && extra.motivo === "lento"
          ? "La IA se demoró, así que esto quedó con palabras clave. Puedes volver a intentarlo."
          : "Esto lo entendimos con palabras clave: la IA no está disponible ahora.";
    } else if (fase === "listo" && M) {
      const pct = Math.round(M.confianza * 100);
      const cuando = M.asof ? fechaCorta(M.asof.slice(0, 10)) : "";
      txt = `Lo afinó ${M.modelo || "un modelo"}${M.razon ? `: ${M.razon}` : ""} (confianza ${pct}%${cuando ? `, ${cuando}` : ""}). Si se equivocó, corrígelo tocando los chips.`;
    }
    avisoIa.textContent = txt;
    avisoIa.hidden = !txt;
    botonIa.disabled = fase === "pensando";
    botonIa.querySelector("span").textContent = fase === "pensando" ? "Leyendo…" : "Afinar con IA";
  }

  async function afinarConModelo({ aPedido = false } = {}) {
    if (afinando) return;
    const texto = relato.value.trim();
    if (palabras(texto) < PALABRAS_MINIMAS) {
      if (aPedido) pintarIa("corto");
      return;
    }
    // Mismo texto, misma respuesta: no se gastan tokens dos veces. Si lo pide
    // la persona con el botón, se vuelve a llamar igual, porque lo pidió.
    if (texto === ultimoAfinado && !aPedido) return;
    afinando = true;
    pintarIa("pensando");
    const r = await ALMACEN.clasificar(texto, catalogoParaModelo());
    afinando = false;
    ultimoAfinado = texto;
    // El relato pudo cambiar mientras esperábamos. Lo que volvió describe un
    // texto que ya no está escrito, así que se descarta: mostrarlo sería
    // decirle a la pyme que entendimos algo que no dijo.
    if (relato.value.trim() !== texto) {
      pintarIa("");
      return;
    }
    if (!r.ok) {
      estado.delModelo = null;
      pintarIa("sin-modelo", r);
      return;
    }
    // El servidor ya validó id por id contra el catálogo que le mandamos (ver
    // `sanear` en api/_clasificar.py), así que acá no se vuelve a validar:
    // solo se acomoda a la forma que usa `estado`.
    const condiciones = r.condiciones && typeof r.condiciones === "object" ? r.condiciones : {};
    estado.delModelo = {
      texto,
      rubro: r.rubro && r.rubro in rubroPorId ? r.rubro : null,
      modos: new Set(Array.isArray(r.modos) ? r.modos : []),
      condSi: new Set(Object.keys(condiciones).filter((k) => condiciones[k] === true)),
      condNo: new Set(Object.keys(condiciones).filter((k) => condiciones[k] === false)),
      ideas: new Set(Array.isArray(r.ideas) ? r.ideas : []),
      razon: typeof r.razon === "string" ? r.razon : "",
      confianza: Number(r.confianza) || 0,
      modelo: typeof r.modelo === "string" ? r.modelo : "",
      asof: typeof r.asof === "string" ? r.asof : "",
    };
    // Y de acá en adelante es el camino de siempre: `interpretar` suma lo del
    // modelo a lo de las palabras clave y `aplicarRelato` respeta lo que la
    // persona corrigió. No hay un segundo mecanismo que mantener de acuerdo.
    aplicarRelato(relato.value);
    pintarIa("listo");
  }

  botonIa.addEventListener("click", () => afinarConModelo({ aPedido: true }));
  // Salir del cuadro es la señal más confiable de "ya terminé de contar".
  relato.addEventListener("blur", () => afinarConModelo());

  // ---------- condiciones: lo que depende de qué transportas ----------
  function responder(id, valor) {
    estado.condiciones[id] = valor;
    estado.condManual.add(id);
    const activa = N.condiciones[id]?.activa;
    if (valor && activa && !estado.modos.has(activa)) {
      estado.modos.add(activa);
      pintarChips(new Set([activa]));
    }
    guardar();
    mostrarRuta();
  }

  function preguntaCondicion(id) {
    const c = N.condiciones[id];
    return el(
      "li",
      { class: "pregunta" },
      el("p", { class: "pregunta-t", text: c.pregunta }),
      c.nota ? el("p", { class: "papel-d", text: c.nota }) : null,
      el(
        "div",
        { class: "pregunta-botones" },
        el("button", { type: "button", class: "btn-cond", text: "Sí", onclick: () => responder(id, true) }),
        el("button", { type: "button", class: "btn-cond no", text: "No", onclick: () => responder(id, false) }),
      ),
    );
  }

  // ---------- la ruta ----------
  function mostrarRuta({ animar = false } = {}) {
    const P = perfil();
    const rubro = rubroPorId[estado.rubro];
    const esTransporte = rubro.id === "transporte";
    const modos = modosActivos();
    const paradas = $("#paradas");
    paradas.replaceChildren();

    const que = rubro.guia ? listaHumana(modos.map((m) => minuscula(N.modos[m].n))) : minuscula(rubro.n);
    $("#res-titulo").textContent = `Tu ruta: ${que} en ${nombresDe(P.regiones)}`;

    const pasos = [
      ["papeles", paradaPapeles(rubro, modos, P)],
      ["seguros", paradaSeguros(rubro, modos, P)],
    ];
    if (esTransporte && modos.includes("drones")) pasos.push(["drones", paradaDrones()]);
    pasos.push(["licitaciones", paradaLicitaciones(rubro, P)]);
    pasos.forEach(([llave, p], i) => {
      p.dataset.ruta = llave;
      p.querySelector(".parada-marca").textContent = i + 1;
      paradas.append(p);
    });
    armarEtapasRuta(pasos.map(([llave]) => llave));

    const nPapeles = paradas.querySelectorAll(".papel:not(.porconf)").length;
    const nSeguros = paradas.querySelectorAll(".seguro").length;
    $("#res-resumen").textContent = `${nPapeles} permisos y trámites para operar, y ${nSeguros} seguros, cada uno con el corredor que mejor lo conoce.`;

    // El momento que prueba que el mecanismo es general: mismo lugar, otro rubro.
    const otro = $("#res-otro");
    otro.replaceChildren();
    const destino = esTransporte ? "construccion" : "transporte";
    otro.append(
      el("button", {
        type: "button",
        class: "btn-cambio",
        text: `Ver el mismo mecanismo en ${rubroPorId[destino].n}, en los mismos lugares`,
        onclick: () => {
          elegirRubro(destino);
          estado.rutaPaso = "papeles";
          // Sin actividad no hay ruta: se prende la de por defecto del rubro destino.
          if (!modosActivos().length) estado.modos.add(modosDe(destino).find((m) => N.modos[m].porDefecto) || modosDe(destino)[0]);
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

  // ---------- la ruta por etapas ----------
  // Igual que el formulario: una parada a la vista, con Atrás y Siguiente. Lo
  // que la pyme marca (permisos, seguros) se guarda al tiro, así que ir y
  // volver no pierde nada; la etapa en que va también se guarda.
  const NOMBRE_RUTA = { papeles: "Permisos y trámites", seguros: "Seguros y corredor", drones: "Drones", licitaciones: "Licitaciones" };
  const llavesRuta = () => [...$("#paradas").children].map((p) => p.dataset.ruta);

  function armarEtapasRuta(llaves) {
    if (!llaves.includes(estado.rutaPaso)) estado.rutaPaso = llaves[0];
    $("#ruta-etapas").replaceChildren(
      ...llaves.map((k, i) =>
        el(
          "li",
          {},
          el(
            "button",
            { type: "button", class: "etapa-btn", "data-ruta": k, onclick: () => irARuta(k) },
            el("span", { class: "etapa-n", text: String(i + 1) }),
            el("span", { class: "etapa-nom", text: NOMBRE_RUTA[k] }),
          ),
        ),
      ),
    );
    for (const p of $("#paradas").children) {
      const i = llaves.indexOf(p.dataset.ruta);
      const ant = llaves[i - 1];
      const sig = llaves[i + 1];
      p.append(
        el(
          "div",
          { class: "etapa-nav ruta-nav" },
          ant
            ? el("button", { type: "button", class: "btn-atras", text: "Atrás", onclick: () => irARuta(ant) })
            : el("button", { type: "button", class: "btn-atras", text: "Cambiar mis datos", onclick: volverAlFormulario }),
          sig
            ? el("button", { type: "button", class: "btn-primario", text: `Siguiente: ${minuscula(NOMBRE_RUTA[sig])}`, onclick: () => irARuta(sig) })
            : el("p", { class: "ruta-fin", text: "Llegaste al final de tu ruta. Lo que marcaste queda guardado en este navegador." }),
        ),
      );
    }
    pintarEtapasRuta();
  }

  function pintarEtapasRuta() {
    const llaves = llavesRuta();
    const actual = llaves.indexOf(estado.rutaPaso);
    for (const p of $("#paradas").children) p.hidden = p.dataset.ruta !== estado.rutaPaso;
    for (const b of $("#ruta-etapas").querySelectorAll(".etapa-btn")) {
      const i = llaves.indexOf(b.dataset.ruta);
      b.classList.toggle("hecho", i < actual);
      if (i === actual) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
      b.setAttribute("aria-label", `Etapa ${i + 1} de tu ruta, ${NOMBRE_RUTA[b.dataset.ruta]}${i === actual ? " (estás aquí)" : ""}`);
    }
    $("#ruta-avance").style.width = `${llaves.length > 1 ? (actual / (llaves.length - 1)) * 100 : 100}%`;
  }

  function irARuta(k) {
    const ll = llavesRuta();
    $("#paradas").dataset.dir = ll.indexOf(k) < ll.indexOf(estado.rutaPaso) ? "atras" : "adelante";
    estado.rutaPaso = k;
    guardar();
    pintarEtapasRuta();
    const nav = $("#ruta-nav-etapas");
    if (nav.getBoundingClientRect().top < 0) nav.scrollIntoView({ behavior: sinMovimiento ? "auto" : "smooth", block: "start" });
    $(`#paradas > [data-ruta="${k}"] h3`)?.focus({ preventScroll: true });
  }

  function volverAlFormulario() {
    form.scrollIntoView({ behavior: sinMovimiento ? "auto" : "smooth", block: "start" });
    form.querySelector(`.etapa[data-etapa="${estado.paso}"] .etapa-titulo`)?.focus({ preventScroll: true });
  }

  function listaHumana(xs, y = "y") {
    if (xs.length <= 1) return xs.join("");
    // "fletes y mudanzas, y drones": si un elemento ya trae "y", la coma evita la ambigüedad.
    const coma = xs.some((x) => / y /.test(x)) ? "," : "";
    return `${xs.slice(0, -1).join(", ")}${coma} y ${xs.at(-1)}`;
  }

  function parada(titulo, bajada, ...contenido) {
    return el(
      "li",
      { class: "parada" },
      el("span", { class: "parada-marca", "aria-hidden": "true" }),
      el("div", { class: "parada-cab" }, el("h3", { text: titulo, tabindex: "-1" }), bajada),
      ...contenido,
    );
  }

  // Verificacion y fecha van juntas: un dato sin fecha no se puede juzgar.
  // Si el papel no trae su propio as_of, vale el global de normativa.js.
  function insignia(p) {
    const x = VERIF[p.v];
    return el(
      "span",
      { class: "verif-fecha" },
      el("span", { class: `verif ${x.c}`, title: "Nivel de verificación del dato", text: x.t }),
      el("span", { class: "fecha-dato", title: "Cuándo revisamos este dato", text: `revisado el ${fechaCorta(p.as_of || N.asOf)}` }),
    );
  }

  // Dónde rige un papel, con los lugares del perfil. Solo para papeles con `aplica`.
  function dondeAplica(p, P) {
    if (!p.aplica) return null;
    const caja = el("div", { class: "papel-donde" }, el("p", { text: p.donde || "" }));
    if (p.aplica === "cada_local") {
      const vistos = new Set();
      const items = [];
      for (const [l, rol] of [[P.registro, "donde está registrada tu empresa"], ...P.locales.map((x) => [x, "tu local"])]) {
        if (!l || vistos.has(l.k)) continue;
        vistos.add(l.k);
        const lugar = l.cut ? lugarCompleto(l) : P.misma ? `Tu comuna en ${nombreRegion[l.region]}` : `Una comuna de ${nombreRegion[l.region]}`;
        const nota = P.misma ? null : l.cut ? rol : `${rol}: dinos en qué comuna`;
        items.push(el("li", {}, el("b", { text: lugar }), nota ? ` (${nota})` : null));
      }
      if (items.length) caja.append(el("ul", { class: "donde-lista" }, items));
      else caja.append(el("p", { class: "donde-falta", text: "Marca arriba dónde está registrada tu empresa o dónde tienes local para decirte en qué comunas." }));
    } else if (p.aplica === "domicilio") {
      // quien = la autoridad, con {region} y {comuna} del domicilio. Sin quien, es
      // el caso original: la SEREMI de Salud del dueño del vehículo refrigerado.
      const l = P.registro;
      const quien = p.quien || "SEREMI de Salud de {region}";
      const comuna = l?.cut ? comunaPorCut[l.cut].n : null;
      const falta = quien.includes("{comuna}") && !comuna;
      const texto = l && !falta ? quien.replace("{region}", nombreRegion[l.region]).replace("{comuna}", comuna) : null;
      caja.append(
        texto
          ? el("p", {}, p.quien ? "" : "Si el vehículo es de tu empresa: ", el("b", { text: texto }), ".")
          : el("p", { class: "donde-falta", text: `Marca arriba ${falta && l ? "en qué comuna está registrada tu empresa" : "dónde está registrada tu empresa"} para decirte dónde se tramita.` }),
      );
    }
    return caja;
  }

  function itemPapel(p, id, actualizar, P) {
    const noConf = p.v === "no_confirmado";
    const li = el("li", { class: `papel${noConf ? " porconf" : ""}${!noConf && estado.tengoPapel.has(p.t) ? " tengo" : ""}` });
    const meta = el(
      "p",
      { class: "papel-meta" },
      insignia(p),
      el("span", { class: "norma" }, p.url ? el("a", { href: p.url, target: "_blank", rel: "noopener", text: p.norma }) : p.norma),
      p.comuna && !p.aplica ? el("span", { class: "norma", text: "Varía según tu comuna" }) : null,
      p.multa && !noConf ? el("span", { class: "sancion", text: `Si no lo tienes: ${p.multa}` }) : null,
    );
    if (noConf) {
      li.append(el("span", { class: "papel-ico", "aria-hidden": "true", text: "?" }), el("p", { class: "papel-t", text: p.t }));
    } else {
      li.append(
        el("input", {
          type: "checkbox",
          id,
          checked: estado.tengoPapel.has(p.t),
          onchange: (e) => {
            e.target.checked ? estado.tengoPapel.add(p.t) : estado.tengoPapel.delete(p.t);
            li.classList.toggle("tengo", e.target.checked);
            guardar();
            actualizar();
          },
        }),
        el("label", { for: id, text: p.t }),
      );
    }
    if (p.d) li.append(el("p", { class: "papel-d", text: p.d }));
    const donde = dondeAplica(p, P);
    if (donde) li.append(donde);
    li.append(meta);
    return li;
  }

  // Primero lo que tiene regla territorial, agrupado por dónde rige; después el resto, como siempre.
  const GRUPOS_APLICA = {
    nacional: () => "Una sola vez, para todo el país",
    domicilio: (P) => (P.registro ? `Donde está registrada tu empresa: ${lugarCompleto(P.registro)}` : "Donde está registrada tu empresa"),
    cada_local: () => "En cada comuna donde tengas local, oficina o bodega",
    operacion: (P) => `Donde operas: ${nombresDe(P.opera.size ? P.opera : P.regiones)}`,
    vehiculo: () => "Por cada vehículo",
  };

  function paradaPapeles(rubro, modos, P) {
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
        ul.append(itemPapel(p, `papel-${total++}`, actualizar, P));
      }
      lista.append(ul);
    };

    const todosLosEspecificos = rubro.guia ? modos.flatMap((m) => N.permisos[m] || []) : [];
    const reemplazados = new Set(todosLosEspecificos.map((p) => p.reemplaza).filter(Boolean));
    // Las que salen del perfil se resuelven solas; las de N.condiciones se preguntan.
    const delPerfil = { vende_fuera: P.vendeFuera };
    const cumple = (p) => !p.si || (p.si in delPerfil ? delPerfil[p.si] : estado.condiciones[p.si] === true);
    const sinRespuesta = (p) => p.si && !(p.si in delPerfil) && estado.condiciones[p.si] === undefined;
    const comunes = N.comunes.filter((p) => !reemplazados.has(p.t) && cumple(p));
    const especificos = todosLosEspecificos.filter(cumple);
    const todos = [...comunes, ...especificos];
    for (const [aplica, tituloGrupo] of Object.entries(GRUPOS_APLICA)) {
      grupo(tituloGrupo(P), todos.filter((p) => p.aplica === aplica));
    }
    grupo("Para cualquier emprendimiento", comunes);
    if (rubro.guia) {
      for (const m of modos) grupo(N.modos[m].n, (N.permisos[m] || []).filter(cumple));
      // Una actividad sin papeles propios verificados lo dice, en vez de quedar muda.
      const sinPropios = modos.filter((m) => !(N.permisos[m] || []).length);
      if (sinPropios.length) {
        lista.append(
          el(
            "p",
            { class: "vacio" },
            `Para ${listaHumana(sinPropios.map((m) => minuscula(N.modos[m].n)))} no encontramos un permiso propio verificado: te mostramos los papeles comunes. No te mostramos nada que no hayamos confirmado en su fuente.`,
          ),
        );
      }
    } else {
      lista.append(
        el(
          "p",
          { class: "vacio" },
          el("strong", { text: "Guía detallada en preparación. " }),
          `Todavía no tenemos verificados los permisos propios de ${minuscula(rubro.n)}. No te mostramos nada que no hayamos confirmado en su fuente.`,
        ),
      );
    }
    // Lo que no se muestra porque no sabemos: se pregunta, no se supone.
    const porPreguntar = [...new Set([...N.comunes, ...todosLosEspecificos].filter(sinRespuesta).map((p) => p.si))];
    // Condiciones que no cuelgan de un permiso sino que deciden si se suma otra
    // actividad (el tonelaje suma carga mayor). Solo se preguntan si la
    // actividad de `cuando` está prendida y la que `activa` todavía no.
    for (const [id, c] of Object.entries(N.condiciones)) {
      if (c.cuando && modos.includes(c.cuando) && !estado.modos.has(c.activa) && estado.condiciones[id] === undefined) porPreguntar.push(id);
    }
    if (porPreguntar.length) {
      lista.append(
        el(
          "div",
          { class: "pendientes" },
          el("p", { class: "modo-titulo" }, el("strong", { text: "Nos falta una respuesta" })),
          el("p", { class: "papel-d", text: `Hay permisos que dependen de ${rubro.id === "transporte" ? "qué transportas" : "lo que haces"}. No te los mostramos como exigencia sin saberlo.` }),
          el("ul", { class: "preguntas" }, porPreguntar.map(preguntaCondicion)),
        ),
      );
    }
    actualizar();
    return parada("Permisos y trámites para operar", el("p", {}, "Marca lo que ya tienes. ", contador), lista);
  }

  function paradaSeguros(rubro, modos, P) {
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
    const falta = el("section", { class: "falta", "aria-labelledby": "falta-t" });
    const repintar = () => pintarFalta(falta, items, P, rubro);
    const grid = el("div", { class: "seguros" }, items.map(([id, tipo]) => tarjetaSeguro(id, tipo, P, repintar)));
    const dondeCerca = P.misma
      ? nombreRegion[estado.region]
      : `donde está registrada tu empresa y donde operas: ${nombresDe(new Set(P.cercania.map((x) => x.region)))}`;
    const orden_ = `Marca los que ya tienes. Corredoras ordenadas por puntaje; la cercanía se mide contra ${dondeCerca}.`;
    // En transporte los recomendables vienen de la investigación (inv-4, inv-6);
    // en los demás rubros son criterio del equipo, y la web lo dice.
    const nota = !rubro.guia
      ? `Seguros típicos del rubro, sugeridos por el equipo: no son exigencias legales. ${orden_}`
      : rubro.id !== "transporte" && items.some(([, t]) => t === "rec")
        ? `Los recomendables los sugiere el equipo según tu actividad: no son exigencias legales. ${orden_}`
        : orden_;
    repintar();
    return parada(
      "Seguros y el corredor que mejor conoce cada uno",
      el("p", { text: nota }),
      grid,
      el("p", { class: "fuente nota-fuente", text: `Fuente: ${D.fuentes.corredores}.` }),
      falta,
    );
  }

  // ---------- buscar corredor para lo que falta ----------
  // La pyme marca lo que ya tiene, aprieta "Buscar corredor para lo que me
  // falta" y ve a la corredora recomendada para cada seguro, con su contacto
  // público de la CMF. Si quiere, le envía su solicitud: ahí, y solo ahí, sus
  // datos van a esa corredora, con un consentimiento explícito (ver
  // docs/TERMINOS-BORRADOR.md). El elegido sale del puntaje: pagar no lo cambia.
  const contactoPyme = { empresa: "", nombre: "", correo: "", tel: "" };

  // Las solicitudes las guarda ALMACEN (data/almacen.js): en el servidor si hay
  // API, y si no en este navegador, diciéndolo. Acá quedan los dos nombres de
  // antes porque el resto de la vista los usa tal cual.
  const leerSolicitudes = () => ALMACEN.todasLocales();
  const enviarSolicitud = (s) => ALMACEN.enviar(s);

  // La corredora recomendada para un seguro: la misma regla que la tarjeta.
  function recomendadaPara(id, P) {
    return elegida(ranking(id, P));
  }

  // La tarjeta principal es la mejor que está cerca de la pyme. Si no hay
  // ninguna cerca, la mejor del ranking. Sobre los que pasan el umbral, si hay.
  function elegida(lista) {
    const base = lista.filter((k) => k.puntaje >= UMBRAL);
    const pool = base.length ? base : lista;
    return pool.find((k) => k.cerca.puntos > 0) || pool[0] || null;
  }

  // La que más coloca este seguro en Chile: la de mayor prima intermediada en el
  // ramo según la FECU, sin mirar cercanía. Es un dato, no un juicio de calidad.
  const queMasColoca = (lista) => lista.reduce((m, k) => (!m || k.p > m.p ? k : m), null);

  function lugarPyme(P) {
    if (P.misma) {
      const c = estado.comuna?.cut ? `${comunaPorCut[estado.comuna.cut].n}, ` : "";
      return `${c}${nombreRegion[estado.region]}`;
    }
    const base = P.registro ? lugarCompleto(P.registro) : null;
    return base ? `${base}, con operación en ${nombresDe(P.regiones)}` : nombresDe(P.regiones);
  }

  function rubroPyme() {
    const r = rubroPorId[estado.rubro];
    if (r.guia) return listaHumana(modosActivos().map((m) => minuscula(N.modos[m].n)));
    return minuscula(r.n);
  }

  function correoPara(k, seguros, P) {
    const nombres = seguros.map((s) => minuscula(N.seguros[s.id].n));
    const empresa = contactoPyme.empresa || "[Tu empresa]";
    const asunto = `${empresa} busca corredor para ${listaHumana(nombres)}`;
    const lineas = [
      `Hola, ${titulo(k.n)}:`,
      "",
      `${empresa} (${rubroPyme()}, en ${lugarPyme(P)}) busca corredor para estos seguros:`,
      ...seguros.map((s) => `  • ${N.seguros[s.id].n}: ${s.puntaje} de ${PUNTAJE_MAXIMO} puntos para ti en este seguro.`),
      "",
      "Saliste recomendada en Hansel por lo que intermedias en esos seguros según la CMF. Pagar no cambia ese puntaje.",
      "",
      "Contacto:",
      `  ${contactoPyme.nombre || "[Tu nombre]"}`,
      `  ${contactoPyme.correo || "[Tu correo]"}${contactoPyme.tel ? ` · ${contactoPyme.tel}` : ""}`,
      "",
      `${empresa} autorizó compartir estos datos contigo para que la contactes y le cotices. Úsalos solo para eso.`,
      "",
      "Hansel",
    ];
    return { asunto, cuerpo: lineas.join("\n") };
  }

  function telefonoChile(t) {
    const d = String(t || "").replace(/\D/g, "");
    return d ? `+56${d.replace(/^56/, "")}` : null;
  }

  function contactoCorredora(rut, nombre) {
    const c = CONTACTOS[rut];
    const buscar = `https://www.cmfchile.cl/institucional/mercados/consulta_busqueda.php?mercado=S`;
    if (!c) {
      return el(
        "div",
        { class: "contacto-corr" },
        el("p", {}, "Su contacto está en ", el("a", { href: buscar, target: "_blank", rel: "noopener", text: "el registro de corredores de la CMF" }), `: busca "${titulo(nombre)}".`),
      );
    }
    return el(
      "dl",
      { class: "contacto-corr" },
      c.fantasia ? [el("dt", { text: "Nombre de fantasía" }), el("dd", { text: c.fantasia })] : null,
      // La CMF guarda el teléfono en formato antiguo, sin código de área fiable:
      // se muestra tal cual, sin enlace para llamar, y se dice de dónde sale.
      c.tel ? [el("dt", { text: "Teléfono" }), el("dd", {}, c.tel, el("span", { class: "fuente", text: " (como figura en la CMF)" }))] : null,
      c.dom ? [el("dt", { text: "Dirección" }), el("dd", { text: `${titulo(c.dom)}, ${titulo(c.comuna || "")}${c.ciudad ? `, ${titulo(c.ciudad)}` : ""}`.replace(/s+/g, " ") })] : null,
      el("dt", { text: "Fuente" }),
      el("dd", {}, el("a", { href: c.url, target: "_blank", rel: "noopener", text: "Ficha en la CMF" }), ` · consultada el ${fechaCorta(c.consultado)}`),
    );
  }

  function pintarFalta(caja, items, P, rubro) {
    const faltan = items.filter(([id]) => !estado.tengoSeg.has(id));
    const conCorredor = faltan.filter(([id]) => !N.seguros[id].sinCorredor);
    const sinCorr = faltan.filter(([id]) => N.seguros[id].sinCorredor);
    const hijos = [el("h4", { id: "falta-t", class: "falta-t", text: "Busca corredor para lo que te falta" })];

    if (!faltan.length) {
      hijos.push(el("p", { class: "corr-ok", text: "Marcaste todos los seguros de tu ruta como contratados." }));
      caja.replaceChildren(...hijos);
      return;
    }
    hijos.push(
      el("p", {}, `Te ${faltan.length === 1 ? "falta" : "faltan"} ${faltan.length}: ${listaHumana(faltan.map(([id]) => minuscula(N.seguros[id].n)))}.`,
        sinCorr.length ? ` ${listaHumana(sinCorr.map(([id]) => N.seguros[id].n))} lo vende cualquier aseguradora, sin necesitar corredora especial.` : ""),
    );
    if (!conCorredor.length) {
      caja.replaceChildren(...hijos);
      return;
    }
    if (!estado.buscandoCorredor) {
      hijos.push(
        el("button", {
          type: "button",
          class: "btn-primario btn-buscar",
          text: "Buscar corredor para lo que me falta",
          onclick: () => {
            estado.buscandoCorredor = true;
            pintarFalta(caja, items, P, rubro);
            caja.querySelector(".match")?.scrollIntoView({ behavior: sinMovimiento ? "auto" : "smooth", block: "nearest" });
          },
        }),
      );
      caja.replaceChildren(...hijos);
      return;
    }

    // Una corredora puede ser la recomendada para varios seguros: una tarjeta por corredora.
    const porCorredora = new Map();
    for (const [id] of conCorredor) {
      const k = recomendadaPara(id, P);
      if (!k) continue;
      const g = porCorredora.get(k.rut) || { k, seguros: [] };
      g.seguros.push({ id, puntaje: k.puntaje });
      porCorredora.set(k.rut, g);
    }

    const campos = [
      ["empresa", "Nombre de tu empresa", "text", "organization", true],
      ["nombre", "Tu nombre", "text", "name", true],
      ["correo", "Correo", "email", "email", true],
      ["tel", "Teléfono (opcional)", "tel", "tel", false],
    ];
    const valido = () => contactoPyme.empresa.trim() && contactoPyme.nombre.trim() && /.+@.+\..+/.test(contactoPyme.correo);
    const tarjetas = [];
    const actualizar = () => {
      for (const t of tarjetas) t.refrescar();
    };
    const form = el(
      "div",
      { class: "datos-pyme" },
      el("p", { class: "datos-t", text: "Tus datos, para que la corredora te contacte" }),
      // Esta frase decía "no los guardamos en ningún servidor", y dejó de ser
      // verdad el 6-dic a las 10:09 UTC, cuando el Postgres entró en
      // producción: desde entonces la solicitud SÍ se guarda, que es lo que
      // hace que la corredora pueda verla desde otro dispositivo. Un aviso de
      // privacidad que miente es peor que no tenerlo, así que ahora dice lo
      // que de verdad pasa, y cambia según haya servidor o no.
      el("p", {
        class: "fuente",
        text: ALMACEN.persiste
          ? "Solo se envían a la corredora que elijas, cuando aprietes enviar. Quedan guardados para que ella los vea en su bandeja, y solo ella la abre con su código."
          : "Solo se envían a la corredora que elijas, cuando aprietes enviar. Ahora mismo no hay servidor, así que quedan solo en este navegador.",
      }),
      el(
        "div",
        { class: "datos-campos" },
        campos.map(([k, etq, tipo, auto, req]) =>
          el(
            "label",
            {},
            etq,
            el("input", {
              type: tipo,
              autocomplete: auto,
              required: req,
              value: contactoPyme[k],
              oninput: (e) => {
                contactoPyme[k] = e.target.value;
                actualizar();
              },
            }),
          ),
        ),
      ),
    );

    const enviadas = new Set(leerSolicitudes().map((s) => `${s.rut}|${s.empresa}`));
    for (const { k, seguros } of porCorredora.values()) {
      const nombre = titulo(k.n);
      const vista = el("pre", { class: "correo-cuerpo" });
      const asuntoEl = el("p", { class: "correo-asunto" });
      const ok = el("input", { type: "checkbox", id: `ok-${k.rut}` });
      const boton = el("button", { type: "button", class: "btn-primario btn-enviar", disabled: true, text: `Enviar mi solicitud a ${nombre}` });
      const estadoEnvio = el("p", { class: "envio-ok", role: "status", hidden: true });
      const refrescar = () => {
        const c = correoPara(k, seguros, P);
        asuntoEl.textContent = `Asunto: ${c.asunto}`;
        vista.textContent = c.cuerpo;
        boton.disabled = !(ok.checked && valido());
      };
      ok.addEventListener("change", refrescar);
      boton.addEventListener("click", () => {
        if (!(ok.checked && valido())) return;
        const c = correoPara(k, seguros, P);
        const s = {
          id: `${Date.now()}-${k.rut}`,
          fecha: new Date().toISOString(),
          rut: k.rut,
          corredora: nombre,
          empresa: contactoPyme.empresa.trim(),
          nombre: contactoPyme.nombre.trim(),
          correo: contactoPyme.correo.trim(),
          tel: contactoPyme.tel.trim(),
          rubro: rubroPyme(),
          lugar: lugarPyme(P),
          seguros: seguros.map((x) => N.seguros[x.id].n),
          asunto: c.asunto,
          cuerpo: c.cuerpo,
        };
        boton.hidden = true;
        ok.disabled = true;
        estadoEnvio.hidden = false;
        estadoEnvio.textContent = `Enviando tu solicitud a ${nombre}…`;
        if (motion && !sinMovimiento) motion.animate(estadoEnvio, { opacity: [0, 1], y: [-4, 0] }, { duration: 0.25 });
        // El texto dice la verdad de dónde quedó: que le llegó a la corredora y
        // que quedó en este navegador no son lo mismo.
        enviarSolicitud(s).then((r) => {
          if (r.donde === "servidor") {
            estadoEnvio.textContent = r.correoCorredora
              ? `Enviamos tu solicitud a ${nombre}. La ve en su bandeja y le avisamos al correo que registró.`
              : `Enviamos tu solicitud a ${nombre}. La ve en su bandeja cuando entre con su código; todavía no registra un correo donde avisarle.`;
          } else {
            estadoEnvio.textContent = `Guardamos tu solicitud a ${nombre} en este navegador: no pudimos alcanzar el servidor, así que todavía no le llega. La corredora la ve en la vista "Soy un corredor" de este mismo navegador.`;
          }
        });
      });
      const yaEnviada = enviadas.has(`${k.rut}|${contactoPyme.empresa}`) && contactoPyme.empresa;
      const tarjeta = el(
        "article",
        { class: "match" },
        el(
          "div",
          { class: "match-cab" },
          el("div", {}, el("h5", { text: nombre }), el("p", { class: "corredor-lugar", text: `Casa matriz en ${titulo(k.c)}, ${nombreRegion[k.r] || "región sin dato"}` })),
          el("p", { class: "match-para" }, "Recomendada para ", el("b", { text: listaHumana(seguros.map((x) => minuscula(N.seguros[x.id].n))) })),
        ),
        contactoCorredora(k.rut, k.n),
        el(
          "details",
          { class: "correo", open: true },
          el("summary", { text: "El correo que le enviaremos" }),
          asuntoEl,
          vista,
        ),
        el(
          "label",
          { class: "consentimiento", for: `ok-${k.rut}` },
          ok,
          el("span", {
            text: `Acepto que Hansel le envíe a ${nombre} el nombre de mi empresa, mi nombre, mi correo y mi teléfono, mi rubro, dónde opero y los seguros que me faltan, para que me contacte y me cotice. Puedo retirar este permiso cuando quiera.`,
          }),
        ),
        boton,
        estadoEnvio,
      );
      if (yaEnviada) {
        boton.hidden = true;
        estadoEnvio.hidden = false;
        estadoEnvio.textContent = `Ya enviaste tu solicitud a ${nombre}.`;
      }
      tarjetas.push({ refrescar });
      refrescar();
      hijos.push(tarjeta);
    }
    hijos.splice(2, 0, el("p", { class: "fuente", text: "La recomendada para cada seguro es la mejor cerca de ti, la misma de su tarjeta. Sus datos de contacto son los públicos de su ficha en la CMF." }), form);
    caja.replaceChildren(...hijos);
  }

  // Los cuatro con datos suman exactamente el puntaje de la tarjeta. Los dos
  // pendientes van igual a la vista: es la unica forma de que se entienda por
  // que el maximo es 80 y no 100.
  function componentes(k) {
    const filas = [
      ["Experiencia", k.k.experiencia, 30],
      ["Foco", k.k.foco, 25],
      ["Cercanía", k.cerca.puntos, 15],
      ["Trayectoria", k.k.trayectoria, 10],
      ["Acceso a aseguradoras", null, 15],
      ["Conducta", null, 5],
    ];
    return el(
      "ul",
      { class: "comp", "aria-label": "Componentes del puntaje" },
      filas.map(([n, v, max]) =>
        el(
          "li",
          { class: v == null ? "pendiente" : null, title: v == null ? "Nos falta el dato para medirlo" : null },
          el("span", { text: n }),
          el("b", { text: v == null ? `—/${max}` : `${fmt.format(Math.round(v))}/${max}` }),
        ),
      ),
    );
  }

  function tarjetaSeguro(id, tipo, P, alCambiar = () => {}) {
    const s = N.seguros[id];
    const desc = estado.rubro === "transporte" && s.dt ? s.dt : s.d;
    const etiquetas = { ob: "Obligatorio", rec: "Recomendable", tipico: "Típico del rubro" };
    const tengo = estado.tengoSeg.has(id);
    const card = el(
      "article",
      { class: `seguro${tengo ? " tengo" : ""}` },
      el("div", { class: "seguro-cab" }, el("h4", { text: s.n }), el("span", { class: `tipo ${tipo}`, text: etiquetas[tipo] })),
      el("p", { class: "seguro-d", text: desc }),
      el(
        "label",
        { class: "ya-tengo" },
        el("input", {
          type: "checkbox",
          checked: tengo,
          onchange: (e) => {
            e.target.checked ? estado.tengoSeg.add(id) : estado.tengoSeg.delete(id);
            card.classList.toggle("tengo", e.target.checked);
            guardar();
            alCambiar();
          },
        }),
        "Ya lo tengo",
      ),
    );
    if (s.sinCorredor) {
      card.append(el("p", { class: "fuente", text: "Lo vende cualquier aseguradora: no necesitas corredora especial." }));
      return card;
    }
    const lista = ranking(id, P);
    const buenos = lista.filter((k) => k.puntaje >= UMBRAL);
    const top = elegida(lista);
    const bloque = el("div", { class: "corredor" });
    card.append(bloque);
    if (!top) {
      bloque.append(el("p", { class: "sin-local", text: "No hay corredoras con datos suficientes en este ramo." }));
      return card;
    }
    const cercanas = P.cercania.map((x) => x.region);
    if (!cercanas.some((c) => especialistasEn(id, c))) {
      bloque.append(el("p", { class: "sin-local", text: `No hay corredoras de este seguro en ${nombresDe(new Set(cercanas))}. Te mostramos la mejor del país.` }));
    }
    const relleno = el("span");
    relleno.style.width = `${Math.round((top.puntaje / PUNTAJE_MAXIMO) * 100)}%`;
    bloque.append(
      el("p", { class: "fuente", text: top.cerca.puntos ? "La mejor cerca de ti" : "Te recomendamos" }),
      el("p", { class: "corredor-n", text: titulo(top.n) }),
      el("p", { class: "corredor-lugar", text: `${top.c}, ${nombreRegion[top.r] || "región sin dato"}` }),
      el(
        "div",
        { class: "puntaje", role: "img", "aria-label": `Puntaje ${top.puntaje} de ${PUNTAJE_MAXIMO} posibles` },
        el("div", { class: "barra-p" }, relleno),
        el("b", {}, `${top.puntaje}`, el("span", { class: "de-maximo", text: ` de ${PUNTAJE_MAXIMO}` })),
      ),
      componentes(top),
      el("p", { class: "fuente", text: `${PUNTAJE_MAXIMO} es el máximo que podemos medir hoy: faltan acceso a aseguradoras (15) y conducta (5).` }),
      el("p", { class: "porque", text: porQue(top, id, P) }),
    );
    if (top.puntaje < UMBRAL) {
      bloque.append(el("p", { class: "sin-local", text: `Nadie llega a ${UMBRAL} de ${PUNTAJE_MAXIMO} puntos en este ramo: tómalo como referencia.` }));
    }
    if (s.debil) bloque.append(el("p", { class: "fuente", text: `Se mide con ${s.ramos.toLowerCase()}: no hay un ramo propio para drones.` }));
    // Abajo va siempre la que más coloca este seguro en Chile (sin cercanía).
    // Es la de mayor prima en el ramo, venga de donde venga.
    const nacional = queMasColoca(lista);

    // Por qué recomendamos a una de lejos. Antes esto solo se podía deducir
    // leyendo "Cómo elegimos al corredor", abajo en la página: la pregunta se
    // hace mirando la tarjeta, así que la respuesta va en la tarjeta.
    if (!top.cerca.puntos) {
      const caja = el("div", { class: "lejos" });
      caja.append(
        el(
          "p",
          {},
          el("strong", { text: "Por qué te recomendamos una de otra región. " }),
          `Su casa matriz está en ${nombreRegion[top.r] || "una región sin dato"}, no en ${nombresDe(P.regiones)}.`,
        ),
      );
      caja.append(
        el("p", { class: "fuente", text: "La CMF solo registra la casa matriz, no las sucursales: una corredora puede tener oficina cerca de ti y no aparecer así acá (inv-9)." }),
      );
      bloque.append(caja);
    }

    if (nacional) {
      const misma = nacional === top;
      bloque.append(
        el(
          "div",
          { class: "cerca" },
          el("p", { class: "fuente", text: "La que más coloca este seguro en Chile" }),
          misma
            ? el("p", { class: "porque", text: `Es esta misma: ${titulo(top.n)} es también la que más coloca este seguro en todo el país.` })
            : el("p", { class: "corredor-n", text: titulo(nacional.n) }),
          misma ? null : el("p", { class: "corredor-lugar", text: `${nacional.c}, ${nombreRegion[nacional.r] || "región sin dato"}` }),
          el("p", { class: "porque", text: `En 2025 intermedió ${millones(nacional.p)} en este ramo, según la FECU de la CMF.` }),
        ),
      );
    }
    const resto = (buenos.length > 1 ? buenos : lista).filter((k) => k !== top && k !== nacional).slice(0, 4);
    if (resto.length) {
      bloque.append(
        el(
          "details",
          { class: "otros" },
          el("summary", { text: `Ver otras ${resto.length}` }),
          el("ol", {}, resto.map((k) => el("li", { text: `${titulo(k.n)} (${k.c}): ${k.puntaje} de ${PUNTAJE_MAXIMO}` }))),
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
      const partes = [el("b", { text: z.t }), el("p", { text: z.d })];
      if (z.fuente) {
        partes.push(
          el("p", { class: "fuente" }, "Fuente: ", el("a", { href: z.fuente.url, target: "_blank", rel: "noopener", text: z.fuente.t })),
        );
      }
      veredicto.replaceChildren(...partes);
      if (animar && motion && !sinMovimiento) {
        motion.animate(luces[z.luz], { scale: [0.7, 1.12, 1] }, { duration: 0.4 });
        motion.animate(veredicto, { opacity: [0, 1], x: [-6, 0] }, { duration: 0.25 });
      }
    }
    pintar(false);
    calcular();
    return parada(
      "Drones: dónde puedes volar",
      el("p", { text: "Sirve para saber si puedes volar un dron tuyo, por ejemplo para llevar repuestos a un fundo. El semáforo resume qué dice la regla chilena según dónde vuelas: verde, hay vía legal; amarillo, solo caso a caso; rojo, hoy no hay vía legal. No te ofrecemos licitaciones de drones salvo que lo pidas en el paso de licitaciones." }),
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

  // Por qué una región está en la lista de licitaciones: qué hace ahí la empresa.
  function rolesEnRegion(P, c) {
    if (P.misma) return "";
    const roles = new Set(P.lugares.filter((l) => l.region === c).flatMap((l) => [...l.roles]));
    const partes = [];
    if (roles.has("opera")) partes.push("operas");
    if (roles.has("vende")) partes.push("vendes");
    return partes.length ? `Donde ${listaHumana(partes)}` : "";
  }

  // Dias que faltan para una fecha, contando desde hoy a medianoche: lo que una
  // persona entiende por "me quedan 3 dias", no horas exactas.
  function diasHasta(iso) {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fin = new Date(`${iso}T00:00:00`);
    return Math.round((fin - hoy) / 86400000);
  }

  function plazo(iso) {
    const d = diasHasta(iso);
    if (d <= 0) return { t: "Cierra hoy", c: "ya" };
    if (d === 1) return { t: "Cierra mañana", c: "ya" };
    if (d <= 7) return { t: `Cierra en ${d} días`, c: "pronto" };
    return { t: `Cierra en ${d} días`, c: "" };
  }

  // Una licitacion ABIERTA: lo que importa es el plazo y que garantia te van a
  // pedir. No lleva riesgo de LicitaCheck porque ese puntaje no esta calculado
  // para las abiertas, y no se inventa.
  function itemAbierta(l, motivo) {
    const p = plazo(l.cierre);
    return el(
      "li",
      { class: "lic abierta" },
      el("a", {
        href: `https://www.mercadopublico.cl/Procurement/Modules/RFB/DetailsAcquisition.aspx?idlicitacion=${encodeURIComponent(l.id)}`,
        target: "_blank",
        rel: "noopener",
        text: capitalizar(l.n),
      }),
      el("span", { class: `plazo ${p.c}`, title: `Cierra el ${fechaCorta(l.cierre)}`, text: p.t }),
      el("p", { class: "lic-o", text: `${titulo(l.o || "Organismo sin dato")}. Cierra el ${fechaCorta(l.cierre)}.` }),
      motivo ? el("p", { class: "lic-motivo", text: motivo }) : null,
      el("p", { class: "lic-g", text: garantia(l.t) }),
    );
  }

  // La lista de abiertas de un rubro y lugares. `filtrar` (solo transporte) parte
  // lo abierto en lo que calza con el perfil, lo dudoso y lo descartado.
  function listaLicitaciones(rubro, P, filtrar) {
    const regiones = enOrden(P.licitaciones);
    const AB = D.abiertas || { hay: false };
    const abiertasDe = (AB.por_rubro || {})[rubro.id] || {};
    const cerradasDe = D.licitaciones[rubro.id] || {};
    const varias = regiones.length > 1;
    const porGrupo = varias ? 3 : 5;
    let total = 0;
    let totalCerradas = 0;

    const bloques = regiones.map((c) => {
      const grupo = abiertasDe[c] || { total: 0, top: [] };
      const cerradas = cerradasDe[c] || { total: 0, top: [] };
      total += grupo.total;
      totalCerradas += cerradas.total;
      const partes = [];
      const g = filtrar ? filtrar(grupo.top) : { calzan: grupo.top.map((l) => ({ l })), dudosas: [], descartadas: [] };
      if (g.calzan.length) {
        partes.push(el("ul", { class: "licitaciones" }, g.calzan.slice(0, porGrupo).map((x) => itemAbierta(x.l, x.motivo))));
      } else if (filtrar && grupo.top.length) {
        partes.push(el("p", { class: "vacio", text: `Ninguna de las abiertas que bajamos en ${nombreRegion[c]} calza con lo que respondiste.` }));
      } else {
        partes.push(
          el("p", {
            class: "vacio",
            text: AB.hay
              ? `Hoy no tenemos ninguna abierta de ${minuscula(rubro.n)} en ${nombreRegion[c]}. Eso no significa que no haya: la lista que bajamos está incompleta.`
              : `Todavía no bajamos las licitaciones abiertas. Corre apps/web/scripts/fetch_abiertas.py para tenerlas.`,
          }),
        );
      }
      if (g.dudosas.length) {
        partes.push(
          el(
            "details",
            { class: "otros cerradas" },
            el("summary", { text: `${g.dudosas.length} que no pudimos entender: léelas antes de decidir` }),
            el("ul", { class: "licitaciones" }, g.dudosas.map((x) => itemAbierta(x.l, x.motivo))),
          ),
        );
      }
      if (g.descartadas.length) {
        partes.push(
          el(
            "details",
            { class: "otros cerradas" },
            el("summary", { text: `${g.descartadas.length} que descartamos, y por qué` }),
            el("ul", { class: "licitaciones" }, g.descartadas.map((x) => itemAbierta(x.l, x.motivo))),
          ),
        );
      }
      // Las cerradas son contexto, nunca una lista para postular: van plegadas,
      // dicen que cerraron y conservan el riesgo de LicitaCheck, que solo existe
      // para ellas.
      if (cerradas.total) {
        partes.push(
          el(
            "details",
            // Hereda el plegado de .otros, pero con clase propia: no es la lista de
            // corredores, y hay que poder distinguirlas.
            { class: "otros cerradas" },
            el("summary", { text: `Contexto: ${fmt.format(cerradas.total)} ya cerradas en ${nombreRegion[c]}` }),
            el("p", { class: "papel-d", text: "Cerradas: no se puede postular. Sirven para ver cuánto se licita de tu rubro acá y con qué señales de alerta." }),
            el("ul", { class: "licitaciones" }, cerradas.top.slice(0, 3).map(itemLicitacion)),
          ),
        );
      }
      if (!varias) return partes;
      const por = rolesEnRegion(P, c);
      return el(
        "section",
        { class: "lic-region", "aria-label": `Licitaciones en ${nombreRegion[c]}` },
        el(
          "div",
          { class: "lic-region-cab" },
          el("h4", { text: nombreRegion[c] }),
          el("span", { text: `${fmt.format(grupo.total)} abiertas${por ? `. ${por}` : ""}` }),
        ),
        ...partes,
      );
    });

    const vende = P.lugares.some((l) => l.roles.has("vende"));
    const dondeT = P.misma ? "en tu región" : varias ? (vende ? "donde operas y vendes" : "donde operas") : `en ${nombreRegion[regiones[0]]}`;
    const bajada = AB.hay
      ? (total === 0
          ? "Ninguna abierta hoy en lo que bajamos."
          : `${fmt.format(total)} abiertas a las que todavía puedes postular, de la que cierra antes a la que cierra después.`) +
        (totalCerradas ? ` Además, ${fmt.format(totalCerradas)} ya cerradas, como contexto.` : "")
      : "No tenemos las abiertas: lo que hay es la muestra de 9.120 licitaciones ya cerradas, que sirve de contexto y no para postular.";
    // Que el rubro lo haya puesto un modelo es parte del dato: se dice, con el
    // nombre del modelo y la fecha, igual que cualquier otra fuente.
    const cl = AB.clasificador || {};
    const quienClasifica = AB.hay
      ? cl.con_modelo
        ? `El rubro de cada abierta lo asignó ${cl.modelo} (Velum Labs) el ${fechaCorta((cl.consultado_en || "").slice(0, 10))}, leyendo el nombre y la descripción; puede equivocarse.`
        : "El rubro de cada abierta se asignó por palabras clave del nombre: quedan falsos positivos."
      : "";
    const fuentes = [AB.hay ? `Abiertas: ${AB.fuente}, consultadas el ${fechaCorta((AB.consultado_en || "").slice(0, 10))}.` : "", quienClasifica, `Cerradas: ${D.fuentes.licitaciones}. El riesgo es el puntaje de señales de alerta de LicitaCheck.`, "Garantías según el DS 661/2024, art. 52."];
    const aviso =
      AB.hay && AB.no_leidas
        ? `La lista de abiertas está incompleta a propósito: de ${fmt.format(AB.revisadas)} licitaciones en proceso que revisamos, ${fmt.format(AB.no_leidas)} no se pudieron leer porque la API corta el paso. Lo decimos en vez de dar la lista por completa.`
        : "";
    return {
      titulo: `Licitaciones de ${minuscula(rubro.n)} abiertas ${dondeT}`,
      bajada,
      nodos: [...bloques.flat(), aviso ? el("p", { class: "aviso-dato", text: aviso }) : null, el("p", { class: "fuente nota-fuente", text: fuentes.filter(Boolean).join(" ") })],
    };
  }

  // ---------- licitaciones: opcionales, y solo las que calzan ----------
  // El rubro "transporte" de las abiertas mezcla de todo: camiones aljibe,
  // recolectores de basura, buses escolares, aeronaves, compras de vehículos.
  // Un fletero con camión 3/4 no puede postular a casi nada de eso. Por eso no se
  // lista nada hasta saber qué vehículos tiene, y cada licitación se lee por su
  // nombre (las abiertas no traen más texto) con reglas simples y a la vista.
  const VEHICULOS = [
    { id: "camioneta", n: "Camioneta o furgón" },
    { id: "camion34", n: "Camión 3/4 o camión chico" },
    { id: "camioncarga", n: "Camión de carga, tracto, rampla o contenedor" },
    { id: "aljibe", n: "Camión aljibe" },
    { id: "recolector", n: "Camión recolector de residuos" },
    { id: "bus", n: "Bus o minibús con conductor profesional" },
    { id: "moto", n: "Moto o bicicleta de reparto" },
  ];
  const vehiculoPorId = Object.fromEntries(VEHICULOS.map((v) => [v.id, v]));

  // Devuelve { tipo, req (alguno de estos vehículos), descarta (motivo fijo) , dudosa (motivo) }.
  // Las regex usan "." donde puede ir una vocal con tilde: los datos de Mercado
  // Público traen caracteres rotos ("CAMI�N") y deben leerse igual.
  function clasificarLicitacion(nombre) {
    const t = normalizar(nombre);
    const pide = (re) => re.test(t);
    if (pide(/dron|rpas?\b|controlador de vuelo|aeronave|a.reo|avi.n|helic.ptero|\bvuelo/)) {
      if (pide(/desarrollo|software|controlador|firmware|sistema/)) return { tipo: "software", descarta: "Es desarrollo de software de vuelo: no es transporte ni volar un dron." };
      if (pide(/ambulancia|paciente/)) return { tipo: "aereo", descarta: "Es transporte aéreo de pacientes: pide aeronave habilitada." };
      if (pide(/dron|rpas?\b/)) return { tipo: "dron", req: ["dronServicio"] };
      return { tipo: "aereo", descarta: "Es transporte o servicio aéreo: no corresponde a un servicio de carga por camino." };
    }
    if (pide(/(adquisici.n|compra|suministro)/) && pide(/(cami.n|veh.culo|ambulancia|furg.n|camioneta|\bbus\b|minib.s)/) && !pide(/servicio|arriendo/))
      return { tipo: "compra", descarta: "Es una compra de vehículo: se licita para comprar uno, no para contratar transporte." };
    if (pide(/concesi.n|aparcadero|estacionamiento/)) return { tipo: "concesion", descarta: "Es una concesión de un espacio, no un servicio de transporte." };
    if (pide(/satelital|se.al satelital|inform.tica|software/)) return { tipo: "tecnologia", descarta: "No es transporte de carga: es un servicio de telecomunicaciones o tecnología." };
    if (pide(/plataforma digital/)) return { tipo: "plataforma", dudosa: "Mezcla una plataforma digital con distribución de productos: pide más que un camión." };
    if (pide(/aljibe/)) return { tipo: "aljibe", req: ["aljibe"] };
    if (pide(/residuo|recolect|basura|carga trasera|\baseo\b/)) return { tipo: "residuos", req: ["recolector"] };
    if (pide(/ambulancia|paciente|sanitari/)) return { tipo: "sanitario", descarta: "Pide ambulancia o un vehículo sanitario habilitado." };
    if (pide(/arriendo|arrendar|alquiler/)) {
      const req = [];
      if (pide(/cami.n/)) req.push("camion34", "camioncarga");
      if (pide(/camioneta|furg.n|veh.culo/)) req.push("camioneta");
      if (pide(/minib.s|\bbus\b|buses/)) req.push("bus");
      return { tipo: "arriendo", req: req.length ? req : ["camioneta"] };
    }
    if (pide(/escolar|movilizaci.n|pasajeros|funcionarios|traslado de personas/)) return { tipo: "pasajeros", req: ["bus"] };
    if (pide(/courier|encomienda|reparto|distribuci.n|log.stica/)) return { tipo: "courier", req: ["camioneta", "moto", "camion34"] };
    if (pide(/flete|mudanza|transporte de carga|\bcarga\b|contenedor|container|cami.n/)) return { tipo: "carga", req: ["camion34", "camioncarga"] };
    return { tipo: "otro", dudosa: "No pudimos entender de qué trata el servicio: léela antes de decidir." };
  }

  const nombresVehiculos = (ids) => listaHumana(ids.filter((i) => i in vehiculoPorId).map((i) => minuscula(vehiculoPorId[i].n)), "o");

  function filtrarTransporte(top) {
    const L = estado.licit;
    const salida = { calzan: [], dudosas: [], descartadas: [] };
    for (const l of top) {
      const k = clasificarLicitacion(l.n);
      if (k.descarta) salida.descartadas.push({ l, motivo: k.descarta });
      else if (k.dudosa) salida.dudosas.push({ l, motivo: k.dudosa });
      else if (k.req[0] === "dronServicio") {
        if (L.dronServicio) salida.dudosas.push({ l, motivo: "Es un servicio con drones, y dijiste que quieres ofrecerlo: confirma en las bases qué exigen." });
        else salida.descartadas.push({ l, motivo: "Es un servicio con drones. Dijiste que solo quieres usar uno propio, así que no te la ofrecemos." });
      } else {
        const tengo = k.req.filter((r) => L.vehiculos.has(r));
        if (tengo.length) salida.calzan.push({ l, motivo: `Calza: pide ${nombresVehiculos(k.req)} y tú marcaste ${nombresVehiculos(tengo)}.` });
        else salida.descartadas.push({ l, motivo: `No calza: pide ${nombresVehiculos(k.req)} y no marcaste ninguno.` });
      }
    }
    return salida;
  }

  // Lo que dijo la persona en el relato, para pre-marcar (siempre editable).
  function vehiculosDelRelato() {
    const t = ` ${normalizar(relato.value)} `;
    const out = new Set();
    if (/\b(camioneta|furgon)/.test(t)) out.add("camioneta");
    if (/aljibe/.test(t)) out.add("aljibe");
    if (/\b(rampla|tracto|contenedor|container)/.test(t)) out.add("camioncarga");
    if (/3\/4|tres cuartos|camion chico/.test(t)) out.add("camion34");
    if (/\b(bus|minibus)\b/.test(t)) out.add("bus");
    if (/\b(moto|bicicleta)\b/.test(t)) out.add("moto");
    return out;
  }

  function paradaLicitaciones(rubro, P) {
    const L = estado.licit;
    const esTransporte = rubro.id === "transporte";
    const cuerpo = el("div", { class: "lic-paso" });
    const titulo = `Licitaciones de ${minuscula(rubro.n)} abiertas`;
    const li = parada(titulo, el("p", { text: "Opcional." }), cuerpo);
    const bajada = li.querySelector(".parada-cab");

    const poner = (texto, ...nodos) => {
      bajada.querySelector("p").textContent = texto;
      cuerpo.replaceChildren(...nodos.flat().filter(Boolean));
    };

    const pintar = () => {
      if (L.fase === "cerrada") {
        poner(
          "Opcional: antes de mostrarte licitaciones necesitamos saber qué ofreces de verdad.",
          el("p", { class: "lic-intro", text: esTransporte ? "Hoy lo abierto en transporte mezcla camiones aljibe, recolectores de basura, buses escolares, aeronaves y compras de vehículos. Si solo haces fletes, la mayoría no es para ti. Respondes unas preguntas y te mostramos solo lo que calza." : "Para este rubro solo podemos filtrar por rubro y región, no por lo que ofreces. Úsalo como orientación y lee las bases." }),
          el("div", { class: "lic-acciones" }, el("button", { type: "button", class: "btn-primario", text: "Sí, ver cuáles calzan conmigo", onclick: () => { L.fase = esTransporte ? "preguntas" : "lista"; if (esTransporte && !L.vehiculos.size) vehiculosDelRelato().forEach((v) => L.vehiculos.add(v)); pintar(); } })),
        );
        return;
      }
      if (L.fase === "preguntas") {
        const chips = el("div", { class: "chips", role: "group", "aria-label": "Vehículos que tienes" });
        const pintarChips2 = () => { for (const b of chips.children) b.setAttribute("aria-pressed", String(L.vehiculos.has(b.dataset.v))); };
        for (const v of VEHICULOS) chips.append(el("button", { type: "button", class: "chip", "data-v": v.id, "aria-pressed": "false", text: v.n, onclick: () => { L.vehiculos.has(v.id) ? L.vehiculos.delete(v.id) : L.vehiculos.add(v.id); pintarChips2(); } }));
        pintarChips2();
        const dron = el("button", { type: "button", class: "chip", "aria-pressed": String(L.dronServicio), text: "Quiero ofrecer servicios con drones al Estado", onclick: (e) => { L.dronServicio = !L.dronServicio; e.currentTarget.setAttribute("aria-pressed", String(L.dronServicio)); } });
        const sel = el("select", { id: "lic-chile", onchange: (e) => { L.chileProv = e.target.value; } }, el("option", { value: "", text: "Elige" }), el("option", { value: "si", text: "Sí, estoy inscrito" }), el("option", { value: "no", text: "No" }), el("option", { value: "nose", text: "No sé qué es" }));
        sel.value = L.chileProv;
        poner(
          "Tres preguntas rápidas para no ofrecerte lo que no puedes cumplir.",
          el("p", { class: "etq etq-chica", text: "¿Con qué vehículos cuentas hoy? Marca solo los que tienes." }),
          chips,
          el("p", { class: "etq etq-chica", text: "¿Los drones son un negocio para ti?" }),
          el("div", { class: "chips" }, dron),
          el("p", { class: "nota", text: "Si solo quieres usar un dron propio, por ejemplo para llevar repuestos a tu fundo, déjalo sin marcar: no te ofrecemos servicios de drones." }),
          el("label", { class: "etq etq-chica", for: "lic-chile", text: "¿Estás inscrito en ChileProveedores?" }),
          sel,
          el("div", { class: "lic-acciones" }, el("button", { type: "button", class: "btn-primario", text: "Ver las que calzan", onclick: () => { L.fase = "lista"; pintar(); } }), el("button", { type: "button", class: "btn-link", text: "Ahora no", onclick: () => { L.fase = "cerrada"; pintar(); } })),
        );
        return;
      }
      // fase lista
      const r = listaLicitaciones(rubro, P, esTransporte ? filtrarTransporte : null);
      const cab = el("div", { class: "lic-acciones" }, esTransporte ? el("button", { type: "button", class: "btn-link", text: "Cambiar mis respuestas", onclick: () => { L.fase = "preguntas"; pintar(); } }) : null, el("button", { type: "button", class: "btn-link", text: "Ocultar licitaciones", onclick: () => { L.fase = "cerrada"; pintar(); } }));
      const postular = el(
        "details",
        { class: "otros" },
        el("summary", { text: "Cómo se postula" }),
        el("p", { class: "papel-d", text: "Cada licitación te lleva a su ficha en Mercado Público, donde están las bases, los plazos y las garantías. Para ofertar necesitas inicio de actividades (está en tus papeles) y estar inscrito en ChileProveedores; si dijiste que no lo estás, ese es el primer paso." }),
        el("p", { class: "fuente" }, "Inscripción: ", el("a", { href: "https://www.chileproveedores.cl", target: "_blank", rel: "noopener", text: "ChileProveedores" }), ". Fuente secundaria: confírmalo en las bases de cada licitación."),
      );
      poner(esTransporte ? "Filtramos lo abierto con lo que respondiste: arriba va lo que calza, y lo dudoso o descartado queda plegado con su motivo. La lista que bajamos puede estar incompleta." : r.bajada, cab, ...r.nodos, postular);
    };
    pintar();
    return li;
  }

  function itemLicitacion(l) {
    return el(
      "li",
      { class: "lic" },
      el("a", {
        href: `https://www.mercadopublico.cl/Procurement/Modules/RFB/DetailsAcquisition.aspx?idlicitacion=${encodeURIComponent(l.id)}`,
        target: "_blank",
        rel: "noopener",
        text: capitalizar(l.n),
      }),
      el("span", { class: `riesgo ${l.riesgo}`, title: `Puntaje de riesgo ${l.s} de 100`, text: `Riesgo ${l.riesgo.toLowerCase()}` }),
      el("p", { class: "lic-o", text: `${titulo(l.o)}. Cerró el ${fechaCorta(l.cierre)}: ya no se puede postular.` }),
      el("p", { class: "lic-g", text: garantia(l.t) }),
    );
  }

  function garantia(tipo) {
    const t = normalizar(tipo);
    if (!t) return "El tipo de licitación no viene en los datos: revisa las bases para saber qué garantía piden.";
    if (/5000|5\.000|\(lr\)|\(i2\)/.test(t)) return "Sobre 5.000 UTM: te pedirían garantía de fiel cumplimiento del 5%.";
    if (/1000|1\.000|\(lp\)|mop/.test(t) && !/inferior a 1\.?000|entre 100 y 1000|\(le\)/.test(t))
      return "Sobre 1.000 UTM: te pedirían garantía de fiel cumplimiento del 5%. Una póliza de garantía evita inmovilizar tu capital.";
    // Si la regex no reconocio el tramo, no sabemos en que tramo esta: no se afirma.
    return "No pudimos reconocer el tramo de esta licitación: revisa las bases para saber qué garantía piden.";
  }

  // ---------- el único momento orquestado: se dibuja la ruta ----------
  function animarRuta(sec) {
    if (!motion || sinMovimiento) return;
    const { animate, stagger } = motion;
    animate(sec.querySelector(".res-cab"), { opacity: [0, 1], y: [8, 0] }, { duration: 0.35 });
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
          el("th", { scope: "row" }, el("span", { class: "mapa-n", text: r.n }), el("span", { class: "mapa-roles" })),
          cols.map((s) => {
            const n = especialistasEn(s, r.c);
            return el("td", { class: nivel(n), title: `${N.seguros[s].n} en ${r.n}: ${n === 0 ? "sin corredoras" : `${n} corredoras`}`, text: String(n) });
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
    if (nPeor) frases.push(`En ${rubroN}, ${nPeor} de 16 regiones no tienen ni una corredora de ${minuscula(N.seguros[peor].n)}.`);
    if (total) frases.push(`${enRM} de las ${total} corredoras de ${minuscula(N.seguros[principal].n)} tienen su casa matriz en la Región Metropolitana.`);
    $("#terr-lede").textContent = frases.join(" ") || `En ${rubroN} hay corredoras en todas las regiones.`;
  }

  // Selección múltiple: tocar una región la suma o la quita de donde operas.
  function elegirDesdeMapa(c) {
    if (estado.misma && (!estado.region || estado.region === c)) {
      estado.region = c;
    } else {
      pasarAVarias();
      const ahi = estado.lugares.filter((l) => l.region === c);
      if (ahi.some((l) => l.roles.has("opera"))) {
        for (const l of ahi) {
          l.roles.delete("opera");
          l.manual = true;
        }
        estado.lugares = estado.lugares.filter((l) => l.roles.size);
      } else {
        const l = ahi.find((x) => !x.cut) || nuevoLugar(c, null, [], "usuario");
        l.roles.add("opera");
        l.manual = true;
        if (!estado.lugares.includes(l)) estado.lugares.push(l);
      }
    }
    cambio();
    const anuncio = $("#mapa-anuncio");
    if (anuncio) anuncio.textContent = resumenPerfil();
  }

  // Cada región del perfil muestra qué tiene ahí la empresa.
  function pintarMapa() {
    const P = perfil();
    for (const tr of document.querySelectorAll("#mapa tbody tr")) {
      const c = Number(tr.dataset.region);
      const roles = new Set(P ? P.lugares.filter((l) => l.region === c).flatMap((l) => [...l.roles]) : []);
      tr.classList.toggle("activa", roles.size > 0);
      const marcas = tr.querySelector(".mapa-roles");
      marcas.replaceChildren(...ORDEN_ROLES.filter((r) => roles.has(r)).map((r) => el("span", { class: `rol-marca ${r}`, text: ROLES[r].n })));
      tr.setAttribute("aria-label", roles.size ? `${nombreRegion[c]}: ${ORDEN_ROLES.filter((r) => roles.has(r)).map((r) => ROLES[r].n.toLowerCase()).join(", ")}` : nombreRegion[c]);
    }
  }

  // ---------- quien eres: pyme o corredor ----------
  // Dos vistas sobre los mismos datos. El lado se guarda aparte del perfil, asi
  // que "Empezar de nuevo" no te vuelve a preguntar quien eres.
  const LLAVE_LADO = "guia-ruta:lado:v1";
  const MAX_BASE = 65; // 30 + 25 + 10: la cercania (15) depende de donde esta la pyme
  let lado = null;
  let corredoraVista = null;

  function mostrarLado(v, { foco = false } = {}) {
    lado = v;
    const corr = v === "corredor";
    $("#puerta").hidden = Boolean(v);
    $(".portada").hidden = corr || !v;
    $("#corredor").hidden = !corr;
    // El metodo es de los dos: la regla 2 ("pagar no cambia el puntaje") tiene
    // que verse en ambas vistas, no solo donde conviene.
    //
    // El mapa vuelve, pero solo del lado de la pyme. Al corredor se lo dice
    // mejor su bloque "Regiones sin especialistas en tu ramo", que es el mismo
    // dato en texto y sobre sus ramos. A la pyme el mapa le muestra el
    // argumento del track —donde faltan especialistas, comuna por comuna— y sin
    // el la demo no tiene ningun mapa, en un track que se llama Sociedad,
    // Ciudades y Territorio.
    $("#territorio").hidden = corr || !v;
    $("#metodo").hidden = !v;
    $("#nosotros").hidden = !v;
    // Mientras se elige el lado, el menu apunta a secciones ocultas: se esconde,
    // o el teclado pasa por enlaces que no llevan a ninguna parte.
    $("header nav").hidden = !v;
    const btn = $("#cambiar-lado");
    btn.hidden = !v;
    btn.textContent = corr ? "Soy una pyme" : "Soy un corredor";
    btn.setAttribute("aria-label", corr ? "Cambiar a la vista de pyme" : "Cambiar a la vista de corredor");
    if (!v) $("#resultado").hidden = true;
    if (corr) {
      $("#resultado").hidden = true;
      pintarCorredor();
    } else if (v && listo() && estado.paso === ETAPAS) {
      mostrarRuta();
    }
    if (v) {
      try {
        localStorage.setItem(LLAVE_LADO, v);
      } catch (e) {
        /* sin localStorage: funciona igual, sin recordar */
      }
    }
    if (foco) {
      // Cambiar de vista mueve el foco al titulo nuevo, o el teclado se queda
      // en un boton que ya no esta.
      const h = corr ? $("#corr-titulo") : $("#titulo");
      h.setAttribute("tabindex", "-1");
      h.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: sinMovimiento ? "auto" : "smooth" });
    }
  }

  // La CMF entrega una fila por corredora y ramo. Al corredor le sirve verse en
  // todos sus ramos a la vez, asi que se indexa por nombre.
  let indice = null;

  function indiceCorredoras() {
    if (indice) return indice;
    indice = new Map();
    for (const [ramo, lista] of Object.entries(D.corredores.seguros)) {
      lista.forEach((c, i) => {
        const clave = c.n.trim().toUpperCase();
        const f = indice.get(clave) || { n: c.n.trim(), rut: c.rut, r: c.r, com: c.c, a: c.a, ramos: [] };
        f.ramos.push({ ...c, ramo, puesto: i + 1, deCuantas: lista.length });
        indice.set(clave, f);
      });
    }
    for (const f of indice.values()) f.ramos.sort((a, b) => b.b - a.b);
    return indice;
  }

  function puntosBase(k) {
    // Suma de componentes ya redondeados, igual que la tarjeta de la pyme.
    return Math.round(k.experiencia) + Math.round(k.foco) + Math.round(k.trayectoria);
  }

  function buscarCorredora(texto) {
    const q = (texto || "").trim().toUpperCase();
    if (q.length < 3) return { error: "Escribe al menos tres letras del nombre." };
    const idx = indiceCorredoras();
    if (idx.has(q)) return { ficha: idx.get(q) };
    const parciales = [...idx.values()].filter((f) => f.n.toUpperCase().includes(q));
    if (parciales.length === 1) return { ficha: parciales[0] };
    if (parciales.length === 0) {
      return {
        error:
          "No encontramos esa corredora entre las que intermedian más de M$20.000 al año en algún ramo de pyme. " +
          "Puede estar en el registro de la CMF y no aparecer acá: el corte es por monto intermediado, no por calidad.",
      };
    }
    return { varias: parciales.slice(0, 8) };
  }

  function comoSubirlo(r) {
    // El componente con mas espacio, dicho con el numero que lo mueve.
    const faltan = [
      { n: "foco", falta: 25 - Math.round(r.k.foco), q: `hoy este ramo es el ${Math.round(r.f * 100)}% de tu cartera, y el tope de 25 puntos se alcanza en 50%` },
      { n: "experiencia", falta: 30 - Math.round(r.k.experiencia), q: "se mide contra lo que intermedian todas las demás en el ramo, así que sube con prima intermediada" },
      { n: "trayectoria", falta: 10 - Math.round(r.k.trayectoria), q: `llevas ${new Date().getFullYear() - r.a} años en el registro; los 10 puntos son a los 20` },
    ].sort((a, b) => b.falta - a.falta);
    return faltan[0];
  }

  function filaRamo(r) {
    const base = puntosBase(r.k);
    const sube = comoSubirlo(r);
    const seg = N.seguros[r.ramo];
    return el(
      "li",
      { class: "corr-ramo" },
      el(
        "div",
        { class: "corr-ramo-cab" },
        el("h4", { text: seg ? seg.n : r.ramo }),
        el("span", { class: "corr-puesto", text: `${r.puesto}ª de ${fmt.format(r.deCuantas)}` }),
      ),
      el(
        "p",
        { class: "corr-puntos" },
        el("b", {}, `${base}`, el("span", { class: "de-maximo", text: ` de ${MAX_BASE}` })),
        el("span", { class: "corr-puntos-d", text: ` sin contar cercanía. En tu propia región sumas 15 más: ${base + 15} de 80.` }),
      ),
      el(
        "ul",
        { class: "comp" },
        el("li", {}, el("span", { text: "Experiencia" }), el("b", { text: `${Math.round(r.k.experiencia)}/30` })),
        el("li", {}, el("span", { text: "Foco" }), el("b", { text: `${Math.round(r.k.foco)}/25` })),
        el("li", {}, el("span", { text: "Trayectoria" }), el("b", { text: `${Math.round(r.k.trayectoria)}/10` })),
      ),
      el("p", { class: "corr-sube", text: `Lo que más te movería: ${sube.n}, donde te faltan ${sube.falta} puntos — ${sube.q}.` }),
      base + 15 >= UMBRAL
        ? el("p", { class: "corr-ok", text: `Con eso ya te recomendamos a una pyme de tu región: el umbral es ${UMBRAL} de 80.` })
        : el("p", { class: "corr-no", text: `Todavía no te recomendamos: el umbral es ${UMBRAL} de 80, incluso en tu propia región.` }),
      seg && seg.ramos ? el("p", { class: "fuente", text: seg.ramos }) : null,
    );
  }

  function pintarFicha(f) {
    corredoraVista = f;
    const caja = $("#corr-ficha");
    if (!f) {
      caja.replaceChildren();
      return;
    }
    caja.replaceChildren(
      el(
        "div",
        { class: "corr-cab" },
        el("h3", { text: titulo(f.n) }),
        el("p", {
          class: "corr-donde",
          text: `Casa matriz en ${titulo(f.com)}, ${nombreRegion[f.r] || "región sin dato"}. En el registro de la CMF desde ${f.a}.`,
        }),
        el("p", {
          class: "fuente",
          text: "La CMF solo registra la casa matriz, no las sucursales (inv-9): si tienes oficinas en otras regiones, acá no se ven.",
        }),
      ),
      bandeja(f),
      el(
        "section",
        { class: "asi-te-ven", "aria-labelledby": "te-ven-t" },
        el("h4", { id: "te-ven-t", text: "Así te ven las pymes que te eligen" }),
        el("p", { class: "fuente", text: "Cuando una pyme busca corredor para lo que le falta y sales recomendada, ve estos datos públicos de tu ficha en la CMF para contactarte." }),
        contactoCorredora(f.rut, f.n),
      ),
      el("p", {
        class: "corr-resumen",
        text:
          f.ramos.length === 1
            ? "Apareces en un ramo de pyme."
            : `Apareces en ${f.ramos.length} ramos de pyme, del que más intermedias al que menos.`,
      }),
      el("ul", { class: "corr-ramos" }, f.ramos.map(filaRamo)),
    );
    pintarHuecos();
  }

  // Las solicitudes que le enviaron las pymes a esta corredora.
  //
  // Las del servidor son las de verdad: las que mandó una pyme desde otro
  // navegador. Pero el servidor no las entrega sin el código de la corredora,
  // porque son datos de personas. Así que la caja se dibuja al instante con lo
  // que haya en este navegador y se repinta cuando el servidor contesta: la
  // vista nunca queda en blanco esperando la red.
  function tarjetaSolicitud(s) {
    const tel = telefonoChile(s.tel);
    return el(
      "article",
      { class: "solicitud" },
      el("p", { class: "solicitud-asunto", text: s.asunto }),
      el("p", { class: "fuente", text: `Recibida el ${new Date(s.fecha).toLocaleString("es-CL", { dateStyle: "medium", timeStyle: "short" })}` }),
      el(
        "dl",
        { class: "contacto-corr" },
        el("dt", { text: "Empresa" }),
        el("dd", { text: `${s.empresa}: ${s.rubro}, en ${s.lugar}` }),
        el("dt", { text: "Busca" }),
        el("dd", { text: listaHumana(s.seguros) }),
        el("dt", { text: "Contacto" }),
        el("dd", {}, `${s.nombre} · `, el("a", { href: `mailto:${s.correo}?subject=${encodeURIComponent(`Re: ${s.asunto}`)}`, text: s.correo }), tel ? [" · ", el("a", { href: `tel:${tel}`, text: s.tel })] : null),
      ),
      el("details", { class: "correo" }, el("summary", { text: "Ver el correo completo" }), el("pre", { class: "correo-cuerpo", text: s.cuerpo })),
    );
  }

  function bandeja(f) {
    const cuenta = el("span", { class: "bandeja-n" });
    const cuerpo = el("div", { class: "bandeja-cuerpo" });
    const origen = el("p", { class: "fuente" });
    const caja = el(
      "section",
      { class: "bandeja", "aria-labelledby": "bandeja-t" },
      el(
        "div",
        { class: "bandeja-cab" },
        el("h4", { id: "bandeja-t", text: "Solicitudes de pymes" }),
        cuenta,
      ),
      cuerpo,
      registroCorredora(f, () => refrescar()),
      origen,
    );

    function pintar(lista, donde) {
      cuenta.textContent = lista.length ? `${lista.length} ${lista.length === 1 ? "nueva" : "nuevas"}` : "Sin solicitudes";
      cuenta.className = `bandeja-n${lista.length ? " hay" : ""}`;
      cuerpo.replaceChildren(
        ...(lista.length
          ? lista.map(tarjetaSolicitud)
          : [el("p", { text: "Cuando una pyme te elija para los seguros que le faltan y te envíe su solicitud, aparece acá con sus datos para que la contactes." })]),
      );
      origen.textContent =
        donde === "servidor"
          ? "Estas solicitudes vienen del servidor: las mandaron pymes de verdad, desde su propio navegador. La pyme autorizó compartir sus datos contigo solo para contactarla y cotizarle."
          : ALMACEN.hayApi
            ? "Solo se ven las solicitudes de este navegador. Registra tu correo y entra con tu código para ver las que te mandaron desde otros."
            : "Sin servidor: solo se ven las solicitudes de este navegador. La pyme autorizó compartir sus datos contigo solo para contactarla y cotizarle.";
    }

    function refrescar() {
      pintar(ALMACEN.localesDe(f.rut), "local");
      ALMACEN.bandeja(f.rut, ALMACEN.codigoCorredora()).then((r) => pintar(r.solicitudes, r.donde));
    }

    refrescar();
    return caja;
  }

  // El correo de la corredora: la CMF publica su teléfono y su domicilio, pero
  // no su correo (inv-9), así que lo da ella. A cambio recibe un código, que es
  // con lo que vuelve a ver su bandeja desde cualquier parte. Sin contraseñas:
  // no hay nada que recuperar si se pierde.
  function registroCorredora(f, listo) {
    const caja = el("details", { class: "correo registro-corr" });
    const estado = el("p", { class: "envio-ok", role: "status", hidden: true });
    const correo = el("input", { type: "email", id: "corr-correo", placeholder: "contacto@tucorredora.cl", autocomplete: "email" });
    const codigo = el("input", { type: "text", id: "corr-codigo", placeholder: "7K2M-BQXT", value: ALMACEN.codigoCorredora(), autocomplete: "off" });
    const yaTiene = Boolean(ALMACEN.codigoCorredora());

    const guardar = el("button", {
      type: "button",
      class: "btn-primario",
      text: "Guardar mi correo",
      onclick: () => {
        if (!/.+@.+\..+/.test(correo.value.trim())) {
          estado.hidden = false;
          estado.textContent = "Ese correo no se ve bien. Revísalo.";
          return;
        }
        estado.hidden = false;
        estado.textContent = "Guardando…";
        ALMACEN.registrarCorredora(f.rut, correo.value.trim(), codigo.value.trim()).then((r) => {
          if (r.ok) {
            codigo.value = r.codigo;
            estado.textContent = `Listo. Tu código es ${r.codigo}: anótalo, es con lo que vuelves a ver tus solicitudes desde cualquier navegador.`;
            listo();
          } else if (r.motivo === "ya-registrada") {
            estado.textContent = "Esa corredora ya registró un correo. Para cambiarlo, escribe el código que te dimos.";
          } else if (r.motivo === "sin-servidor") {
            estado.textContent = "No hay servidor ahora, así que no podemos guardar tu correo. Tus solicitudes de este navegador se siguen viendo.";
          } else {
            estado.textContent = "No pudimos guardarlo. Intenta de nuevo.";
          }
        });
      },
    });

    const ver = el("button", {
      type: "button",
      class: "btn-cond",
      text: "Ver mis solicitudes",
      onclick: () => {
        ALMACEN.registrarCorredora(f.rut, correo.value.trim() || "x@x.cl", codigo.value.trim());
        listo();
      },
    });

    caja.append(
      el("summary", { text: yaTiene ? "Tu correo y tu código" : "Recibe estas solicitudes donde sea que entres" }),
      el("p", { text: "La CMF publica tu teléfono y tu domicilio, no tu correo. Déjanoslo y te damos un código: con ese código ves tus solicitudes desde cualquier navegador, sin contraseña." }),
      el("label", { class: "campo", for: "corr-correo" }, "Tu correo", correo),
      el("label", { class: "campo", for: "corr-codigo" }, "Tu código, si ya tienes uno", codigo),
      el("div", { class: "corr-ops" }, guardar, yaTiene || codigo.value ? ver : null),
      estado,
    );
    return caja;
  }

  function pintarVarias(varias) {
    $("#corr-ficha").replaceChildren(
      el("p", { class: "corr-resumen", text: "Hay más de una con ese nombre. ¿Cuál eres?" }),
      el(
        "div",
        { class: "corr-ops" },
        varias.map((f) =>
          el("button", {
            type: "button",
            class: "btn-cond",
            text: titulo(f.n),
            onclick: () => {
              $("#corr-nombre").value = f.n;
              pintarFicha(f);
            },
          }),
        ),
      ),
    );
  }

  function verCorredora() {
    const err = $("#corr-error");
    const r = buscarCorredora($("#corr-nombre").value);
    err.hidden = !r.error;
    if (r.error) {
      err.textContent = r.error;
      pintarFicha(null);
      pintarHuecos();
      return;
    }
    if (r.varias) {
      pintarVarias(r.varias);
      return;
    }
    pintarFicha(r.ficha);
  }

  // Donde no hay nadie: con una corredora a la vista, en sus ramos; sin ella, los
  // ramos con mas regiones vacias, que es donde mas falta alguien.
  function huecosDeRamo(ramo) {
    const conteo = D.corredores.conteos[ramo] || {};
    return orden.filter((c) => !conteo[c]);
  }

  function pintarHuecos() {
    const caja = $("#corr-huecos-c");
    const ramos = corredoraVista ? corredoraVista.ramos.map((r) => r.ramo) : Object.keys(D.corredores.seguros);
    const filas = ramos
      .map((ramo) => ({ ramo, vacias: huecosDeRamo(ramo) }))
      .filter((x) => x.vacias.length)
      .sort((a, b) => b.vacias.length - a.vacias.length)
      .slice(0, corredoraVista ? 99 : 6);
    caja.replaceChildren(
      el("p", {
        text: corredoraVista
          ? `En tus ramos, estas son las regiones donde ninguna corredora intermedia más de M$20.000 al año. Son las que una pyme de allá busca y no encuentra.`
          : "Regiones donde ninguna corredora intermedia más de M$20.000 al año en ese seguro. Busca tu corredora arriba para ver solo tus ramos.",
      }),
      filas.length
        ? el(
            "ul",
            { class: "corr-huecos" },
            filas.map((x) =>
              el(
                "li",
                {},
                el("b", { text: (N.seguros[x.ramo] || { n: x.ramo }).n }),
                el("span", { text: `: ${x.vacias.length} de ${orden.length} regiones sin corredoras — ${listaHumana(x.vacias.map((c) => nombreRegion[c]))}.` }),
              ),
            ),
          )
        : el("p", { class: "corr-ok", text: "En tus ramos hay al menos una corredora en cada región." }),
      el("p", { class: "fuente", text: `Fuente: ${D.fuentes.corredores}.` }),
    );
  }

  function pintarDemanda() {
    const caja = $("#corr-demanda-c");
    const AB = D.abiertas || { hay: false };
    if (!AB.hay) {
      caja.replaceChildren(
        el("p", { text: "Todavía no bajamos las licitaciones abiertas, así que no podemos decir dónde está la demanda de hoy." }),
      );
      return;
    }
    // Cada abierta tiene un solo rubro, asi que sumar por region no cuenta doble.
    const porRegion = new Map();
    for (const regiones of Object.values(AB.por_rubro)) {
      for (const [c, g] of Object.entries(regiones)) {
        porRegion.set(Number(c), (porRegion.get(Number(c)) || 0) + g.total);
      }
    }
    const filas = orden.filter((c) => porRegion.get(c)).sort((a, b) => porRegion.get(b) - porRegion.get(a));
    const total = [...porRegion.values()].reduce((a, b) => a + b, 0);
    caja.replaceChildren(
      el("p", {
        text: `${fmt.format(total)} licitaciones abiertas hoy, de pymes que van a necesitar póliza de garantía y, según el rubro, RC o todo riesgo. Donde más hay:`,
      }),
      el(
        "ul",
        { class: "corr-demanda" },
        filas.slice(0, 8).map((c) =>
          el("li", {}, el("b", { text: nombreRegion[c] }), el("span", { text: `: ${fmt.format(porRegion.get(c))} abiertas` })),
        ),
      ),
      el("p", {
        class: "fuente",
        text: `Fuente: ${AB.fuente}, consultadas el ${fechaCorta((AB.consultado_en || "").slice(0, 10))}. El rubro de cada una lo asignó ${(AB.clasificador || {}).modelo || "un modelo"}; puede equivocarse. Sobre 1.000 UTM se pide garantía de fiel cumplimiento (DS 661/2024, art. 52).`,
      }),
    );
  }

  function pintarCorredor() {
    pintarHuecos();
    pintarDemanda();
  }

  // ---------- pantalla de carga al elegir lado ----------
  // Los datos ya están en el navegador: la carga es corta y dice qué se está
  // armando, con los números reales de los datos (no inventados).
  const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
  let cargandoAhora = false;

  function pasosDeCarga(v) {
    const nComunas = fmt.format(D.comunas.lista.length);
    const nSeguros = Object.keys(N.seguros).length;
    const nCorr = fmt.format(new Set(Object.values(D.corredores.seguros).flatMap((l) => l.map((c) => c.rut))).size);
    return v === "corredor"
      ? {
          t: "Preparando tu vista de corredor",
          pasos: [`Leyendo lo que intermedian ${nCorr} corredoras, ramo por ramo (CMF)`, "Calculando puntajes sobre 80", `Buscando regiones sin especialistas entre ${nComunas} comunas`],
        }
      : {
          t: "Preparando tu ruta de pyme",
          pasos: [`Cargando permisos y ${nSeguros} seguros, cada uno con su norma`, `Midiendo ${nCorr} corredoras por lo que de verdad venden (CMF)`, `Ubicando tus ${nComunas} comunas posibles`],
        };
  }

  async function elegirLado(v) {
    if (cargandoAhora) return;
    if (sinMovimiento) return mostrarLado(v, { foco: true });
    cargandoAhora = true;
    const capa = $("#cargando");
    const { t, pasos } = pasosDeCarga(v);
    $("#cargando-t").textContent = t;
    const items = pasos.map((x) => el("li", { text: x }));
    $("#cargando-pasos").replaceChildren(...items);
    capa.hidden = false;
    capa.classList.remove("sale");
    // Un cuadro para que el navegador pinte el estado inicial antes de animar.
    await esperar(30);
    capa.classList.add("entra");
    for (const li of items) {
      await esperar(330);
      li.classList.add("listo");
    }
    await esperar(260);
    mostrarLado(v, { foco: true });
    window.scrollTo({ top: 0, behavior: "auto" });
    capa.classList.add("sale");
    await esperar(420);
    capa.hidden = true;
    capa.classList.remove("entra", "sale");
    cargandoAhora = false;
    revelarVista();
  }

  // Lo que aparece al cambiar de vista entra en cascada, no de golpe.
  function revelarVista() {
    if (!motion || sinMovimiento) return;
    const { animate, stagger } = motion;
    const corr = lado === "corredor";
    const piezas = corr
      ? document.querySelectorAll("#corredor > h2, #corredor > .lede, #corredor .corr-busca, #corredor .corr-bloque")
      : document.querySelectorAll(".letrero, .consulta");
    animate(piezas, { opacity: [0, 1], y: [18, 0] }, { delay: stagger(0.08), duration: 0.5, ease: [0.22, 1, 0.36, 1] });
  }

  // ---------- quiénes somos ----------
  // Las cifras salen de los mismos datos que usa la web, no se escriben a mano.
  (() => {
    const nCorr = new Set(Object.values(D.corredores.seguros).flatMap((l) => l.map((c) => c.rut))).size;
    const cifras = [
      [fmt.format(nCorr), "corredoras medidas por lo que de verdad venden"],
      [fmt.format(Object.keys(D.corredores.seguros).length), "ramos de seguro con puntaje propio"],
      [fmt.format(Object.keys(N.modos).length), "actividades con sus permisos y su norma"],
      [fmt.format(D.comunas.lista.length), "comunas, todas las de Chile"],
    ];
    $("#nos-cifras").replaceChildren(...cifras.map(([n, t]) => el("div", { class: "nos-cifra" }, el("dt", { text: t }), el("dd", { text: n }))));
  })();
  for (const b of document.querySelectorAll("[data-ir-lado]")) {
    b.addEventListener("click", () => {
      const v = b.dataset.irLado;
      if (v !== lado) return elegirLado(v);
      const destino = v === "corredor" ? $("#corredor") : form;
      destino.scrollIntoView({ behavior: sinMovimiento ? "auto" : "smooth", block: "start" });
    });
  }

  $("#soy-pyme").addEventListener("click", () => elegirLado("pyme"));
  $("#soy-corredor").addEventListener("click", () => elegirLado("corredor"));
  $("#cambiar-lado").addEventListener("click", () => elegirLado(lado === "corredor" ? "pyme" : "corredor"));

  // ---------- acabado: revelar al hacer scroll, brillo que sigue al cursor ----------
  if (!sinMovimiento) {
    document.documentElement.classList.add("con-movimiento");
    const revelables = document.querySelectorAll(
      ".seccion > h2, .seccion > .lede, .criterio, .ejemplo, .metodo-pie, .tabla-scroll, .leyenda, .mapa-sel, .pie-in, .nos-banner, .nos-historia, .nos-cifra, .nos-valores li, .nos-persona, .nos-cierre",
    );
    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entradas) => {
          for (const e of entradas) {
            if (!e.isIntersecting) continue;
            e.target.classList.add("visto");
            obs.unobserve(e.target);
          }
        },
        { rootMargin: "0px 0px -8% 0px" },
      );
      revelables.forEach((n, i) => {
        n.classList.add("revela");
        n.style.setProperty("--retraso", `${(i % 4) * 70}ms`);
        obs.observe(n);
      });
    }
  }
  // El brillo sigue al cursor: se le pasa la posición del puntero a cada
  // elemento que brilla bajo él (también a los que lo contienen, como el
  // formulario detrás de un botón de área). Es luz, no movimiento: funciona
  // aunque el sistema pida reducir animaciones. Un cuadro por vez, con rAF.
  const BRILLAN = ".puerta-op, .seguro, .criterio, .corr-bloque, .consulta, .letrero, .btn-primario, .area, .papel, .resumen-form, .corr-ficha";
  let punteroPendiente = null;
  document.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch") return;
      const listo = punteroPendiente === null;
      punteroPendiente = e;
      if (!listo) return;
      requestAnimationFrame(() => {
        const ev = punteroPendiente;
        punteroPendiente = null;
        let t = ev.target instanceof Element ? ev.target.closest(BRILLAN) : null;
        while (t) {
          const r = t.getBoundingClientRect();
          t.style.setProperty("--mx", `${ev.clientX - r.left}px`);
          t.style.setProperty("--my", `${ev.clientY - r.top}px`);
          t = t.parentElement?.closest(BRILLAN) || null;
        }
      });
    },
    { passive: true },
  );
  // Quiénes somos es una vista aparte: con #nosotros en la dirección se muestra
  // sola, y cualquier otro destino la cierra y vuelve a la página de siempre.
  function vistaNosotros() {
    const solo = location.hash === "#nosotros";
    document.body.classList.toggle("solo-nos", solo);
    const link = $('header nav a[href="#nosotros"]');
    if (solo) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
    if (solo) {
      window.scrollTo({ top: 0 });
      const h = $("#nos-titulo");
      h.setAttribute("tabindex", "-1");
      h.focus({ preventScroll: true });
      return;
    }
    // El navegador intentó bajar al ancla mientras estaba oculta: se repite.
    const destino = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (destino) destino.scrollIntoView();
  }
  window.addEventListener("hashchange", vistaNosotros);
  vistaNosotros();
  document.addEventListener("click", (e) => {
    const t = e.target instanceof Element ? e.target.closest("[data-salir-nos], #nosotros [data-ir-lado]") : null;
    if (!t || !document.body.classList.contains("solo-nos")) return;
    if (t.matches("[data-salir-nos]")) e.preventDefault();
    history.pushState(null, "", location.pathname + location.search);
    vistaNosotros();
    window.scrollTo({ top: 0 });
  });

  // La barra superior gana sombra apenas la página baja.
  const barra = $(".barra");
  const sombraBarra = () => barra.classList.toggle("baja", window.scrollY > 8);
  window.addEventListener("scroll", sombraBarra, { passive: true });
  sombraBarra();
  // El logo vuelve a la puerta: "¿eres una pyme o un corredor?". Se olvida el
  // lado guardado para que recargar la pagina no te devuelva a la vista anterior.
  $(".marca").addEventListener("click", (e) => {
    e.preventDefault();
    try {
      localStorage.removeItem(LLAVE_LADO);
    } catch (err) {
      /* sin localStorage: funciona igual */
    }
    mostrarLado(null);
    const h = $("#puerta-t");
    h.setAttribute("tabindex", "-1");
    h.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: sinMovimiento ? "auto" : "smooth" });
  });
  $("#corr-ver").addEventListener("click", () => {
    cerrarCombo();
    verCorredora();
  });

  // ---------- buscador de corredoras (en vez del datalist del navegador) ----------
  // El datalist nativo no se puede diseñar: muestra la razón social en
  // mayúsculas, sin contexto, con el estilo del sistema. Este muestra el nombre
  // legible, dónde está su casa matriz y su ramo más fuerte, y resalta lo escrito.
  const inCorr = $("#corr-nombre");
  const panelCorr = $("#corr-combo");
  const listaCorr = $("#corr-opciones");
  const GENERICAS = new Set(["CORREDORES", "CORREDORA", "CORREDOR", "DE", "Y", "SEGUROS", "SOCIEDAD", "ASESORIA", "ASESORIAS", "LIMITADA", "SPA", "LTDA", "S.A.", "E.I.R.L.", "EMPRESA", "COMERCIAL"]);
  let opcionesCorr = [];
  let activaCorr = -1;

  function inicialesCorredora(n) {
    const palabras = n.toUpperCase().split(/\s+/).filter((w) => /\p{L}/u.test(w));
    const propias = palabras.filter((w) => !GENERICAS.has(w));
    const base = propias.length ? propias : palabras;
    return (base[0]?.[0] || "") + (base[1]?.[0] || "");
  }

  // Resalta el trozo buscado sin depender de tildes ni mayúsculas.
  function resaltar(texto, q) {
    if (!q) return [texto];
    const i = normalizar(texto).indexOf(normalizar(q));
    if (i < 0) return [texto];
    return [texto.slice(0, i), el("mark", { text: texto.slice(i, i + q.length) }), texto.slice(i + q.length)];
  }

  function candidatasCorr(q) {
    const todas = [...indiceCorredoras().values()];
    const nq = normalizar(q.trim());
    if (!nq) {
      // Sin texto: las de mayor puntaje en su mejor ramo, como punto de partida.
      return { cab: "Las de mayor puntaje en su mejor ramo", lista: todas.sort((a, b) => b.ramos[0].b - a.ramos[0].b).slice(0, 6) };
    }
    const con = todas
      .map((f) => ({ f, i: normalizar(f.n).indexOf(nq) }))
      .filter((x) => x.i >= 0)
      // Primero las que empiezan con lo escrito, luego por dónde aparece, luego por nombre.
      .sort((a, b) => (b.i === 0) - (a.i === 0) || a.i - b.i || a.f.n.localeCompare(b.f.n));
    return { cab: con.length ? `${fmt.format(con.length)} ${con.length === 1 ? "coincidencia" : "coincidencias"}` : "", lista: con.slice(0, 8).map((x) => x.f), total: con.length };
  }

  function abrirCombo() {
    const q = inCorr.value;
    const { cab, lista, total } = candidatasCorr(q);
    opcionesCorr = lista;
    activaCorr = -1;
    inCorr.removeAttribute("aria-activedescendant");
    $("#corr-combo-cab").textContent = cab;
    listaCorr.replaceChildren(
      ...lista.map((f, i) => {
        const mejor = f.ramos[0];
        const comuna = f.com ? titulo(f.com) : null;
        const lugar = [comuna && comuna.charAt(0).toUpperCase() + comuna.slice(1), nombreRegion[f.r]].filter(Boolean).join(", ");
        const ramo = N.seguros[mejor.ramo]?.n || mejor.ramo;
        return el(
          "li",
          {
            id: `corr-op-${i}`,
            role: "option",
            class: "combo-op",
            "aria-selected": "false",
            onmousedown: (e) => e.preventDefault(),
            onclick: () => elegirCorredora(f),
            onmousemove: () => marcarCorr(i, false),
          },
          el("span", { class: "combo-ini", "aria-hidden": "true", text: inicialesCorredora(f.n) }),
          el(
            "span",
            { class: "combo-txt" },
            el("span", { class: "combo-n" }, resaltar(titulo(f.n), q.trim())),
            el("span", { class: "combo-m" }, lugar || "Sin región informada", el("span", { class: "combo-ramo", text: `Fuerte en ${minuscula(ramo)}` })),
          ),
          el("span", { class: "combo-pts", title: "Puntaje base en su mejor ramo (sin cercanía), sobre 65" }, el("b", { text: String(puntosBase(mejor.k)) }), el("small", { text: "pts" })),
        );
      }),
    );
    if (!lista.length) listaCorr.append(el("li", { class: "combo-vacio", role: "presentation", text: "Ninguna corredora con ese nombre entre las que intermedian más de M$20.000 al año en un ramo de pyme." }));
    const nTotal = indiceCorredoras().size;
    $("#corr-combo-pie").textContent =
      total > lista.length ? `Mostrando ${lista.length} de ${fmt.format(total)}. Escribe más para afinar.` : `${fmt.format(nTotal)} corredoras con datos. Fuente: CMF, FECU por ramos.`;
    panelCorr.hidden = false;
    inCorr.setAttribute("aria-expanded", "true");
  }

  function cerrarCombo() {
    panelCorr.hidden = true;
    inCorr.setAttribute("aria-expanded", "false");
    inCorr.removeAttribute("aria-activedescendant");
    activaCorr = -1;
  }

  function marcarCorr(i, desplazar = true) {
    activaCorr = i;
    [...listaCorr.querySelectorAll(".combo-op")].forEach((li, j) => li.setAttribute("aria-selected", String(j === i)));
    const li = $(`#corr-op-${i}`);
    if (li) {
      inCorr.setAttribute("aria-activedescendant", li.id);
      if (desplazar) li.scrollIntoView({ block: "nearest" });
    }
  }

  function elegirCorredora(f) {
    inCorr.value = titulo(f.n);
    cerrarCombo();
    $("#corr-error").hidden = true;
    pintarFicha(f);
  }

  inCorr.addEventListener("focus", abrirCombo);
  inCorr.addEventListener("input", abrirCombo);
  inCorr.addEventListener("blur", () => setTimeout(cerrarCombo, 80));
  inCorr.addEventListener("keydown", (e) => {
    const n = opcionesCorr.length;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (panelCorr.hidden) abrirCombo();
      if (!n) return;
      const paso = e.key === "ArrowDown" ? 1 : -1;
      marcarCorr((activaCorr + paso + n) % n);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (!panelCorr.hidden && activaCorr >= 0) return elegirCorredora(opcionesCorr[activaCorr]);
      cerrarCombo();
      verCorredora();
    } else if (e.key === "Escape" && !panelCorr.hidden) {
      e.preventDefault();
      cerrarCombo();
    }
  });

  // ---------- arranque ----------
  construirSelectorMapa();
  construirMapa();
  pintarPerfil();
  // El perfil guardado vuelve tal cual; la ruta se muestra despues, cuando ya
  // sabemos de que lado esta la persona.
  const habiaPerfil = recuperar();
  pintarEtapas();
  let ladoGuardado = null;
  try {
    ladoGuardado = localStorage.getItem(LLAVE_LADO);
  } catch (e) {
    /* sin localStorage: se pregunta de nuevo */
  }
  mostrarLado(ladoGuardado === "pyme" || ladoGuardado === "corredor" ? ladoGuardado : null);
  if (habiaPerfil && lado === "pyme" && listo() && estado.paso === ETAPAS) mostrarRuta();
  $("#terr-fuente").textContent = `Fuente: ${D.fuentes.corredores}. Licitaciones: ${D.fuentes.licitaciones}.`;
  const gen = new Date(D.generado);
  $("#fuentes").textContent = `Fuentes: ${D.fuentes.corredores}; ${D.fuentes.licitaciones}; normativa revisada por el equipo el ${fechaCorta(N.revisado)}; comunas: ${D.comunas.fuente}, revisadas el ${fechaCorta(D.comunas.as_of)}. Datos procesados el ${gen.toLocaleString("es-CL")}.`;
  $("#comunas-fuente").append(
    `Comunas: lista oficial de ${fmt.format(D.comunas.lista.length)} (Códigos Únicos Territoriales), transcrita por `,
    el("a", { href: D.comunas.fuente_url, target: "_blank", rel: "noopener", text: "HL7 Chile" }),
    `. ${VERIF[D.comunas.verificacion].t}, revisada el ${fechaCorta(D.comunas.as_of)}.`,
  );

  // ¿Hay servidor? Si lo hay, las solicitudes y el perfil salen del navegador;
  // si no, el sitio funciona igual contra localStorage y lo dice. Se pregunta
  // una vez, al arrancar, y la vista del corredor se repinta sola después.
  ALMACEN.despertar().then(({ hayApi, clasifica }) => {
    if (hayApi && corredoraVista) pintarFicha(corredoraVista);
    // Sin llave en el servidor no se ofrece lo que no se puede hacer: el botón
    // se esconde y la web sigue con palabras clave, igual que siempre.
    botonIa.hidden = !clasifica;
    if (!clasifica && relato.value.trim()) pintarIa("sin-modelo", {});
  });

  import("https://cdn.jsdelivr.net/npm/motion@12/+esm")
    .then((m) => {
      motion = m;
    })
    .catch(() => {
      /* sin red: el sitio funciona igual, sin animación */
    });
})();
