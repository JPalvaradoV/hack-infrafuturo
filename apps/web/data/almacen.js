/* Dónde viven las solicitudes y el perfil: en el servidor si hay, en este
   navegador si no.

   Hasta ahora todo quedaba en `localStorage`, así que la corredora no podía ver
   a ninguna pyme: los datos nunca salían del navegador de la pyme. Con la API
   (`api/index.py`) la solicitud sale, y la corredora la ve desde otro
   dispositivo. Eso es el flujo de los dos lados.

   **El fallback no es un detalle, es la red de seguridad de la demo.** Si la
   función no responde —sin red, abierto como `file://`, deploy caído— el sitio
   sigue funcionando contra `localStorage` y lo dice en pantalla. Nunca una
   pantalla en blanco.

   La API se avisa sola en `/api/entorno`. Mientras no contesta, `hayApi` es
   `false` y todo va local. */
(function () {
  "use strict";

  const LLAVE_SOL = "guia-ruta:solicitudes:v1";
  const LLAVE_CODIGO = "guia-ruta:codigo-pyme:v1";
  const LLAVE_CODIGO_CORR = "guia-ruta:codigo-corredora:v1";
  const ESPERA = 2500; // ms: más que esto en escena es lo mismo que caído

  let hayApi = false;
  let persiste = false;

  function conPlazo(url, opciones) {
    const corta = new AbortController();
    const reloj = setTimeout(() => corta.abort(), ESPERA);
    return fetch(url, { ...opciones, signal: corta.signal }).finally(() => clearTimeout(reloj));
  }

  async function pedir(url, opciones) {
    const r = await conPlazo(url, {
      ...opciones,
      headers: { "Content-Type": "application/json", ...(opciones && opciones.headers) },
    });
    if (!r.ok) {
      const e = new Error(`La API respondió ${r.status}`);
      e.status = r.status;
      throw e;
    }
    return r.json();
  }

  /* ---------- localStorage: el fallback, y el espejo de lo enviado ---------- */

  function leerLocales() {
    try {
      const v = JSON.parse(localStorage.getItem(LLAVE_SOL));
      return Array.isArray(v) ? v : [];
    } catch {
      return [];
    }
  }

  function guardarLocal(s) {
    try {
      localStorage.setItem(LLAVE_SOL, JSON.stringify([s, ...leerLocales()].slice(0, 50)));
      return true;
    } catch {
      return false;
    }
  }

  function codigoGuardado(llave) {
    try {
      return localStorage.getItem(llave) || "";
    } catch {
      return "";
    }
  }

  function guardarCodigo(llave, codigo) {
    try {
      localStorage.setItem(llave, codigo);
    } catch {
      /* modo privado estricto: el código se muestra en pantalla igual */
    }
  }

  /* ---------- arranque ---------- */

  async function despertar() {
    try {
      const r = await pedir("/api/entorno");
      hayApi = Boolean(r.api);
      persiste = Boolean(r.persiste);
    } catch {
      hayApi = false;
      persiste = false;
    }
    return { hayApi, persiste };
  }

  /* ---------- solicitudes ---------- */

  /* Manda la solicitud. Devuelve dónde quedó, porque la pantalla tiene que
     decir la verdad: "le llegó a la corredora" y "quedó en este navegador" no
     son lo mismo. Siempre se guarda también local, así la pyme ve "ya
     enviada" aunque recargue. */
  async function enviar(s) {
    guardarLocal(s);
    if (!hayApi) return { ok: true, donde: "local", correoCorredora: false };
    try {
      const r = await pedir("/api/solicitudes", {
        method: "POST",
        body: JSON.stringify({ ...s, consentimiento: true }),
      });
      return { ok: true, donde: "servidor", correoCorredora: Boolean(r.corredora_con_correo) };
    } catch (e) {
      return { ok: true, donde: "local", correoCorredora: false, error: e.message };
    }
  }

  /* La bandeja de una corredora. Sin código solo se ven las de este navegador:
     son datos de personas, y el servidor no los entrega sin el código. */
  async function bandeja(rut, codigo) {
    const locales = leerLocales().filter((s) => s.rut === rut);
    if (!hayApi || !codigo) return { solicitudes: locales, donde: "local" };
    try {
      const r = await pedir(
        `/api/solicitudes?rut=${encodeURIComponent(rut)}&codigo=${encodeURIComponent(codigo)}`,
      );
      return { solicitudes: r.solicitudes || [], donde: "servidor" };
    } catch (e) {
      return { solicitudes: locales, donde: "local", error: e.message, status: e.status };
    }
  }

  /* ---------- registro de la corredora ---------- */

  /* El correo de la corredora, que la CMF no publica. Sin esto la solicitud
     queda guardada y visible en su bandeja, pero no hay a dónde escribirle. */
  async function registrarCorredora(rut, correo, codigo) {
    if (!hayApi) return { ok: false, motivo: "sin-servidor" };
    try {
      const r = await pedir("/api/corredora", {
        method: "POST",
        body: JSON.stringify({ rut, correo, codigo: codigo || null }),
      });
      guardarCodigo(LLAVE_CODIGO_CORR, r.codigo);
      return { ok: true, codigo: r.codigo, nuevo: r.nuevo };
    } catch (e) {
      return { ok: false, motivo: e.status === 409 ? "ya-registrada" : "error", error: e.message };
    }
  }

  /* ---------- perfil de la pyme ---------- */

  async function guardarPerfil(datos) {
    if (!hayApi) return { ok: false, motivo: "sin-servidor" };
    try {
      const r = await pedir("/api/perfil", {
        method: "POST",
        body: JSON.stringify({ codigo: codigoGuardado(LLAVE_CODIGO) || null, datos }),
      });
      guardarCodigo(LLAVE_CODIGO, r.codigo);
      return { ok: true, codigo: r.codigo };
    } catch (e) {
      return { ok: false, motivo: "error", error: e.message };
    }
  }

  async function leerPerfil(codigo) {
    if (!hayApi) return { ok: false, motivo: "sin-servidor" };
    try {
      const r = await pedir(`/api/perfil?codigo=${encodeURIComponent(codigo)}`);
      guardarCodigo(LLAVE_CODIGO, codigo.trim().toUpperCase());
      return { ok: true, datos: r.datos };
    } catch (e) {
      return { ok: false, motivo: e.status === 404 ? "no-existe" : "error", error: e.message };
    }
  }

  window.ALMACEN = {
    despertar,
    enviar,
    bandeja,
    registrarCorredora,
    guardarPerfil,
    leerPerfil,
    localesDe: (rut) => leerLocales().filter((s) => s.rut === rut),
    todasLocales: leerLocales,
    codigoPyme: () => codigoGuardado(LLAVE_CODIGO),
    codigoCorredora: () => codigoGuardado(LLAVE_CODIGO_CORR),
    get hayApi() {
      return hayApi;
    },
    get persiste() {
      return persiste;
    },
  };
})();
