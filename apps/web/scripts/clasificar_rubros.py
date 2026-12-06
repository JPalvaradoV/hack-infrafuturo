"""Clasifica las licitaciones abiertas en un rubro, con el modelo de Velum Labs.

Por que no basta con palabras clave: la API de Mercado Publico entrega el codigo
UNSPSC del item y el seed de LicitaCheck entrega la categoria ``nivel1``, y no hay
forma de cruzarlos, asi que ``build_data.py`` clasificaba con expresiones
regulares. Eso dejaba licitaciones sin rubro y metia otras donde no iban
("servicio de aseo" caia en salud por la familia cesfam|hospital).

Lo que hace este script es trabajo masivo **offline**: lee el cache de abiertas,
le pregunta el rubro al modelo una vez por licitacion y guarda la respuesta en
``cache/rubros_abiertos.json`` junto con la razon que dio el modelo, el nombre
del modelo y la fecha. La demo lee ese archivo, nunca la API en vivo, y la razon
queda escrita para que un humano pueda revisar la salida.

El modelo puede responder "ninguno". Un rubro inventado seria completar con
plausibilidad, que es justo lo que la regla del proyecto prohibe.

Uso:
    uv run python apps/web/scripts/clasificar_rubros.py            # lo que falte
    uv run python apps/web/scripts/clasificar_rubros.py --limite 5 # una prueba
    uv run python apps/web/scripts/clasificar_rubros.py --desde-cero
"""

from __future__ import annotations

import argparse
import json
import os
import random
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, datetime
from pathlib import Path

import httpx
from dotenv import load_dotenv

RAIZ = Path(__file__).resolve().parents[3]
ABIERTAS = RAIZ / "cache/licitaciones_abiertas.json"
SALIDA = RAIZ / "cache/rubros_abiertos.json"

# Los mismos ids y descripciones de la grilla de apps/web/data/normativa.js: si
# el modelo responde algo que no esta aca, no se usa.
RUBROS = {
    "transporte": "Transporte y logistica: fletes, reparto, carga, mudanzas, drones",
    "construccion": "Construccion y obras: obras, remodelaciones, pavimentacion, contratistas",
    "comercio": "Comercio y almacenes: tiendas, almacenes, venta al detalle,"
    " suministro de articulos",
    "gastronomia": "Gastronomia y alimentos: restoranes, cocinas, casinos, raciones, viveres",
    "agro": "Agro y agroindustria: cultivos, frutales, ganado, riego, forestal",
    "pesca": "Pesca y acuicultura: pesca artesanal, cultivos marinos",
    "manufactura": "Manufactura y talleres: talleres, fabricas, maestranzas, confeccion",
    "turismo": "Turismo y hoteleria: hospedajes, cabanas, tours",
    "servicios": "Servicios profesionales y tecnologia: consultoras, aseo, vigilancia,"
    " software, capacitacion",
    "salud": "Salud y cuidado personal: insumos medicos, farmacia, dental, kinesiologia",
}
NINGUNO = "ninguno"

INSTRUCCION = (
    "Eres un clasificador de licitaciones publicas chilenas. Te doy el nombre y la "
    "descripcion de una licitacion y tienes que decir a que rubro de pyme le sirve "
    "postular.\n\nRubros posibles:\n"
    + "\n".join(f"- {k}: {v}" for k, v in RUBROS.items())
    + f"\n- {NINGUNO}: ninguno de los anteriores, o no alcanza para decidir.\n\n"
    "Responde SOLO un objeto JSON, sin texto alrededor:\n"
    '{"rubro": "<uno de los ids>", "porque": "<media frase en espanol, sin comillas>"}\n\n'
    f'Si dudas entre dos, elige el del trabajo principal. Si no calza ninguno, "{NINGUNO}": '
    "inventar un rubro es peor que no tenerlo."
)

HILOS = 2
INTENTOS = 4
ESPERA_BASE = 2.0
TIEMPO = 120.0


def _texto(lic: dict) -> str:
    nombre = (lic.get("nombre") or "").strip()
    desc = (lic.get("descripcion") or "").strip()
    cuerpo = f"Nombre: {nombre}"
    if desc and desc.lower() != nombre.lower():
        cuerpo += f"\nDescripcion: {desc[:600]}"
    return cuerpo


def _leer_json(ruta: Path, defecto: dict) -> dict:
    if not ruta.exists():
        return defecto
    try:
        return json.loads(ruta.read_text(encoding="utf-8"))
    except json.JSONDecodeError:
        return defecto


def _respuesta_a_rubro(contenido: str) -> tuple[str, str]:
    """Saca (rubro, porque) de lo que contesto el modelo, validando el rubro."""
    texto = (contenido or "").strip()
    inicio, fin = texto.find("{"), texto.rfind("}")
    if inicio != -1 and fin > inicio:
        try:
            d = json.loads(texto[inicio : fin + 1])
            rubro = str(d.get("rubro") or "").strip().lower()
            porque = str(d.get("porque") or "").strip()
            if rubro in RUBROS:
                return rubro, porque
            return NINGUNO, porque or f"el modelo respondio '{rubro}', que no es un rubro"
        except json.JSONDecodeError:
            pass
    # Sin JSON: si el texto nombra exactamente un rubro, se acepta; si no, ninguno.
    nombrados = [r for r in RUBROS if r in texto.lower()]
    if len(nombrados) == 1:
        return nombrados[0], "el modelo no devolvio JSON, pero nombro un solo rubro"
    return NINGUNO, "el modelo no devolvio un rubro legible"


def main() -> None:
    load_dotenv()
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--limite", type=int, default=0, help="clasificar solo N (para probar)")
    ap.add_argument("--desde-cero", action="store_true", help="ignorar lo ya clasificado")
    args = ap.parse_args()

    llave = os.getenv("VELUM_API_KEY")
    base = (os.getenv("VELUM_BASE_URL") or "").rstrip("/")
    modelo = os.getenv("VELUM_MODEL") or "inkling-2-mini"
    if not llave or not base:
        raise SystemExit(
            "Faltan VELUM_API_KEY y VELUM_BASE_URL en el .env (ver .env.example).\n"
            "Las llaves no van en el codigo."
        )
    if not ABIERTAS.exists():
        raise SystemExit(f"No existe {ABIERTAS}. Corre antes fetch_abiertas.py.")

    bruto = _leer_json(ABIERTAS, {})
    licitaciones = bruto.get("licitaciones") or []
    previo = {} if args.desde_cero else (_leer_json(SALIDA, {}).get("rubros") or {})
    # Si cambio el modelo, lo de antes no sirve: lo dice el archivo, no se adivina.
    previo = {k: v for k, v in previo.items() if v.get("modelo") == modelo}

    faltan = [lic for lic in licitaciones if lic.get("id") not in previo]
    if args.limite:
        faltan = faltan[: args.limite]
    print(
        f"{len(licitaciones)} abiertas en cache, {len(previo)} ya clasificadas, "
        f"{len(faltan)} por hacer"
    )

    rubros = dict(previo)
    candado = threading.Lock()
    fallos = 0
    cliente = httpx.Client(timeout=TIEMPO, headers={"Authorization": f"Bearer {llave}"})

    def clasificar(lic: dict) -> None:
        nonlocal fallos
        cuerpo = {
            "model": modelo,
            "max_tokens": 1200,
            # Es un modelo de razonamiento: con pocos tokens se los gasta pensando
            # y devuelve content vacio. Con effort bajo responde y no se dispara.
            "reasoning_effort": "low",
            "messages": [
                {"role": "system", "content": INSTRUCCION},
                {"role": "user", "content": _texto(lic)},
            ],
        }
        for intento in range(INTENTOS):
            try:
                r = cliente.post(f"{base}/chat/completions", json=cuerpo)
                if r.status_code in (429, 500, 502, 503, 504):
                    espera = float(r.headers.get("Retry-After") or 0) or (
                        ESPERA_BASE * 2**intento + random.random()
                    )
                    time.sleep(min(espera, 60.0))
                    continue
                r.raise_for_status()
                mensaje = (r.json().get("choices") or [{}])[0].get("message") or {}
                rubro, porque = _respuesta_a_rubro(mensaje.get("content") or "")
            except (httpx.HTTPError, json.JSONDecodeError, KeyError, IndexError):
                time.sleep(ESPERA_BASE * 2**intento + random.random())
                continue
            with candado:
                rubros[lic["id"]] = {"rubro": rubro, "porque": porque, "modelo": modelo}
            return
        with candado:
            fallos += 1

    if faltan:
        with ThreadPoolExecutor(max_workers=HILOS) as pool:
            list(pool.map(clasificar, faltan))
    cliente.close()

    por_rubro: dict[str, int] = {}
    for v in rubros.values():
        por_rubro[v["rubro"]] = por_rubro.get(v["rubro"], 0) + 1
    SALIDA.parent.mkdir(parents=True, exist_ok=True)
    SALIDA.write_text(
        json.dumps(
            {
                "fuente": f"Clasificacion automatica con {modelo} (Velum Labs)",
                "fuente_url": base,
                "modelo": modelo,
                "consultado_en": datetime.now(UTC).isoformat(timespec="seconds"),
                "entrada": str(ABIERTAS.relative_to(RAIZ)),
                "clasificadas": len(rubros),
                "sin_clasificar": fallos,
                "por_rubro": dict(sorted(por_rubro.items(), key=lambda x: -x[1])),
                "rubros": rubros,
            },
            ensure_ascii=False,
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )
    print(f"-> {SALIDA.relative_to(RAIZ)}: {len(rubros)} clasificadas, {fallos} sin clasificar")
    print(f"   reparto: {dict(sorted(por_rubro.items(), key=lambda x: -x[1]))}")


if __name__ == "__main__":
    main()
