"""Trae de Mercado Publico las licitaciones ABIERTAS y las deja en ``cache/``.

Por que existe: ``data/seed/graph_data.json`` tiene 9.120 licitaciones y todas
estan cerradas (la ultima cerro el 2026-08-21). A una pyme no le sirve una
licitacion cerrada: necesita las que todavia puede postular. Este script las
busca y las congela.

La demo NO depende de la API en vivo. Esto se corre a mano, guarda el resultado
con su fecha de consulta y ``build_data.py`` lee de ``cache/``.

Como las encuentra:
1. El listado mensual OCDS (``listaOCDSAgnoMes``) devuelve, por licitacion,
   ``urlTender`` y, solo si ya se adjudico, ``urlAward``. Las que **no** traen
   ``urlAward`` son las que siguen en proceso: ese es el filtro barato que deja
   fuera a la mayoria antes de pedir un solo detalle.
2. De cada candidata se pide ``urlTender`` y se queda con las que tienen
   ``tender.status == "active"`` y fecha de cierre futura.

Uso:
    uv run python apps/web/scripts/fetch_abiertas.py
    uv run python apps/web/scripts/fetch_abiertas.py --meses 3 --limite 500
"""

from __future__ import annotations

import argparse
import json
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, date, datetime, timedelta
from pathlib import Path

import httpx

RAIZ = Path(__file__).resolve().parents[3]
SALIDA = RAIZ / "cache" / "licitaciones_abiertas.json"

API = "https://api.mercadopublico.cl/APISOCDS/OCDS"
LISTADO = f"{API}/listaOCDSAgnoMes/{{anio}}/{{mes}}/{{offset}}/{{limite}}"
PAGINA = 1000
# La API responde 429 con muy poco: con 8 hilos se cayeron 4.488 de 4.879
# pedidos en la primera corrida. Dos hilos y reintentos con espera es lo que
# aguanta. Una corrida completa toma una o dos horas: se hace antes de la demo,
# no en vivo.
HILOS = 2
ESPERA = 30.0
AVISO_CADA = 100  # cada cuantas candidatas avisa como va
INTENTOS = 5
ESPERA_BASE = 3.0
# Nombre generico a proposito: la API es publica y no pide datos de contacto.
AGENTE = "hack-infrafuturo/0.1 (+guia de ruta, licitaciones abiertas)"


def _meses_hacia_atras(desde: datetime, cuantos: int) -> list[tuple[int, int]]:
    """(anio, mes) del mes de ``desde`` y los ``cuantos`` anteriores."""
    salida = []
    anio, mes = desde.year, desde.month
    for _ in range(cuantos + 1):
        salida.append((anio, mes))
        mes -= 1
        if mes == 0:
            anio, mes = anio - 1, 12
    return salida


def _candidatas(cliente: httpx.Client, anio: int, mes: int) -> list[str]:
    """urlTender de las licitaciones del mes que todavia no se adjudicaron.

    Un mes sin publicar devuelve 404 con cuerpo JSON, no un error HTTP: el mes
    en curso suele no estar en el listado todavia, y eso no es una falla.
    """
    urls: list[str] = []
    offset = 0
    while True:
        r = cliente.get(LISTADO.format(anio=anio, mes=mes, offset=offset, limite=PAGINA))
        r.raise_for_status()
        cuerpo = r.json()
        if cuerpo.get("status") == 404:
            print(f"  {anio}-{mes:02d}: el listado todavia no esta publicado")
            return urls
        datos = cuerpo.get("data") or []
        total = (cuerpo.get("pagination") or {}).get("total", 0)
        urls += [d["urlTender"] for d in datos if "urlAward" not in d and d.get("urlTender")]
        offset += len(datos)
        if not datos or offset >= total:
            print(
                f"  {anio}-{mes:02d}: {total} licitaciones, {len(urls)} sin adjudicar",
                flush=True,
            )
            return urls


def _lugar(release: dict) -> tuple[str | None, str | None]:
    """Region y comuna del comprador, como las escribe la propia API."""
    for parte in release.get("parties") or []:
        if "buyer" in (parte.get("roles") or []) or "procuringEntity" in (parte.get("roles") or []):
            d = parte.get("address") or {}
            return d.get("region"), d.get("locality")
    return None, None


def _organismo(release: dict) -> str | None:
    comprador = (release.get("buyer") or {}).get("name")
    if comprador:
        return comprador
    for parte in release.get("parties") or []:
        if "buyer" in (parte.get("roles") or []):
            # La API junta dos nombres con " | "; el primero es el organismo.
            return (parte.get("name") or "").split(" | ")[0] or None
    return None


def _abierta(release: dict, ahora: datetime) -> dict | None:
    """El registro que guardamos, o None si la licitacion no esta abierta."""
    t = release.get("tender") or {}
    if t.get("status") != "active":
        return None
    fin = ((t.get("tenderPeriod") or {}).get("endDate")) or ""
    try:
        cierre = datetime.fromisoformat(fin.replace("Z", "+00:00"))
    except ValueError:
        return None
    if cierre <= ahora:
        return None
    region, comuna = _lugar(release)
    inicio = ((t.get("tenderPeriod") or {}).get("startDate")) or release.get("date") or ""
    return {
        # El ocid trae el prefijo del publicador; el id de Mercado Publico es la cola.
        "id": (release.get("ocid") or "").removeprefix("ocds-70d2nz-"),
        "nombre": t.get("title") or "",
        "descripcion": t.get("description") or "",
        "tipo": t.get("procurementMethodDetails") or "",
        "organismo": _organismo(release),
        "region": region,
        "comuna": comuna,
        "fecha_pub": inicio[:10],
        "fecha_cierre": fin[:10],
        "cierre_iso": fin,
        "monto": (t.get("value") or {}).get("amount"),
    }


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--meses", type=int, default=2, help="meses anteriores al actual que se revisan")
    p.add_argument("--limite", type=int, default=0, help="tope de candidatas a pedir (0 = todas)")
    p.add_argument(
        "--desde-cero",
        action="store_true",
        help="ignora lo ya guardado en cache en vez de sumarle lo nuevo",
    )
    args = p.parse_args()

    ahora = datetime.now(UTC)
    cabeceras = {"User-Agent": AGENTE, "Accept": "application/json"}
    with httpx.Client(timeout=ESPERA, headers=cabeceras, follow_redirects=True) as cliente:
        print(f"Listados de {args.meses + 1} meses:", flush=True)
        urls: list[str] = []
        for anio, mes in _meses_hacia_atras(ahora, args.meses):
            urls += _candidatas(cliente, anio, mes)
        if args.limite:
            urls = urls[: args.limite]
        print(f"Pidiendo el detalle de {len(urls)} candidatas con {HILOS} hilos...", flush=True)

        fallas = 0

        def pedir(url: str) -> dict | None:
            """El detalle de una licitacion, con reintentos ante 429.

            Una licitacion que no se pudo leer no se inventa: se cuenta en
            ``no_leidas`` y se omite, para que el total del archivo no mienta.
            """
            nonlocal fallas
            for intento in range(INTENTOS):
                try:
                    r = cliente.get(url.replace("http://", "https://"))
                    if r.status_code == 429 or r.status_code >= 500:
                        pausa = float(r.headers.get("Retry-After") or ESPERA_BASE * 2**intento)
                        time.sleep(min(pausa, 60.0))
                        continue
                    r.raise_for_status()
                    return (r.json().get("releases") or [{}])[0]
                except Exception:
                    time.sleep(ESPERA_BASE * 2**intento)
            fallas += 1
            return None

        abiertas = []
        with ThreadPoolExecutor(max_workers=HILOS) as pool:
            for hechas, release in enumerate(pool.map(pedir, urls), 1):
                if release:
                    fila = _abierta(release, ahora)
                    if fila:
                        abiertas.append(fila)
                # Esto se demora minutos por los 429, asi que avisa como va. El
                # flush es necesario: con la salida redirigida a un archivo,
                # Python la guarda en memoria y no se ve nada hasta el final.
                if hechas % AVISO_CADA == 0 or hechas == len(urls):
                    print(
                        f"  {hechas} de {len(urls)} revisadas, "
                        f"{len(abiertas)} abiertas, {fallas} no leidas",
                        flush=True,
                    )

    # Lo que ya estaba en cache se conserva, menos lo que se vencio: una corrida
    # cortada por los 429 no tiene por que perder lo que la anterior si consiguio.
    antes = 0
    if SALIDA.exists() and not args.desde_cero:
        previas = json.loads(SALIDA.read_text(encoding="utf-8")).get("licitaciones") or []
        hoy = ahora.date()
        vigentes = [x for x in previas if date.fromisoformat(x["fecha_cierre"]) > hoy]
        antes = len(vigentes)
        nuevas = {x["id"] for x in abiertas}
        abiertas += [x for x in vigentes if x["id"] not in nuevas]

    abiertas.sort(key=lambda x: x["cierre_iso"])
    SALIDA.parent.mkdir(parents=True, exist_ok=True)
    SALIDA.write_text(
        json.dumps(
            {
                "fuente": "API OCDS de Mercado Publico (api.mercadopublico.cl/APISOCDS/OCDS)",
                "fuente_url": "https://api.mercadopublico.cl/APISOCDS/OCDS",
                "consultado_en": ahora.isoformat(timespec="seconds"),
                "meses_revisados": [
                    f"{a}-{m:02d}" for a, m in _meses_hacia_atras(ahora, args.meses)
                ],
                "candidatas_revisadas": len(urls),
                "no_leidas": fallas,
                "abiertas": len(abiertas),
                "licitaciones": abiertas,
            },
            ensure_ascii=False,
            indent=1,
        )
        + "\n",
        encoding="utf-8",
    )
    vence = ahora + timedelta(days=1)
    donde = SALIDA.relative_to(RAIZ)
    print(f"{len(abiertas)} abiertas en {donde}: {antes} ya estaban, {fallas} no se pudieron leer")
    if fallas:
        print("Los 429 de la API dejan huecos. Vuelve a correrlo y se le van sumando.")
    print("Ojo: una licitacion abierta se vence. Vuelve a correr esto antes de la demo:")
    print(f"la primera de la lista cierra pronto y hoy ya caduca desde el {vence:%d-%m}.")


if __name__ == "__main__":
    main()
