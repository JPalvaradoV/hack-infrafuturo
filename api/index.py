"""La API de Guia de Ruta: solicitudes, perfiles de pyme y correos de corredora.

Existe por una sola razon: que lo que la pyme envia **salga de su navegador**.
Hasta ahora el perfil y las solicitudes vivian en `localStorage`, asi que la
corredora no podia ver a nadie. Con esto, la pyme manda su solicitud y la
corredora la ve desde otro dispositivo, que es el flujo de los dos lados.

Lo que NO hace, a proposito:

- **No manda correo todavia.** Guarda la solicitud y la muestra en la bandeja de
  la corredora, con `mailto:` para responder. Mandar correo de verdad agrega
  llave, entregabilidad y spam; va despues.
- **No tiene cuentas con contraseña.** Cada lado recibe un **codigo** que
  identifica lo suyo. Sin contraseñas no hay hashing, ni sesiones, ni
  "olvide mi clave" (que ademas necesitaria correo).

Datos personales: la bandeja de una corredora **solo se lee con su codigo**, y
una solicitud no se guarda sin consentimiento explicito. El borrador legal esta
en `docs/TERMINOS-BORRADOR.md` y **le falta revision de un abogado antes de usar
datos de pymes reales**.
"""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, EmailStr, Field

from ._clasificar import Catalogo, clasificar
from ._clasificar import disponible as hay_modelo
from ._clasificar import modelo as nombre_modelo
from ._db import RAIZ, Conexion, carga, codigo_nuevo, dump, en_vercel, motor, persiste

# Las llaves viven en `.env` y los scripts las cargan solos (ver CLAUDE.md). En
# Vercel las variables vienen de la plataforma y `python-dotenv` no esta en
# `requirements.txt`, asi que esto es opcional a proposito: sirve en el
# escritorio y no rompe el deploy.
try:  # pragma: no cover - depende del entorno, no de la logica
    from dotenv import load_dotenv

    load_dotenv()
except ImportError:
    pass

app = FastAPI(title="Guia de Ruta — API", version="1.0")

# El sitio y la API viven en el mismo origen en Vercel, asi que CORS solo hace
# falta en el escritorio, donde el sitio corre en :5173 y la API en :8000.
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


def ahora() -> str:
    return datetime.now(UTC).isoformat(timespec="seconds")


def arranque() -> None:
    with Conexion() as cx:
        cx.crear_esquema()


class Perfil(BaseModel):
    codigo: str | None = None
    datos: dict[str, Any]


class Corredora(BaseModel):
    rut: str = Field(min_length=3, max_length=20)
    correo: EmailStr
    codigo: str | None = None


class PedidoClasificar(BaseModel):
    """El relato y la lista cerrada de la que el modelo puede elegir.

    El catalogo lo manda el navegador porque es el dueno de `normativa.js`.
    Ver la explicacion larga en `_clasificar.py`.
    """

    relato: str = Field(min_length=1, max_length=4000)
    catalogo: Catalogo


class Solicitud(BaseModel):
    """Los mismos campos que arma `app.js`, mas el consentimiento."""

    rut: str = Field(min_length=3, max_length=20)
    corredora: str = ""
    empresa: str = Field(min_length=1, max_length=200)
    nombre: str = Field(min_length=1, max_length=200)
    correo: EmailStr
    tel: str = ""
    rubro: str = ""
    lugar: str = ""
    seguros: list[str] = []
    asunto: str = ""
    cuerpo: str = ""
    consentimiento: bool = False


@app.get("/api/salud")
def salud() -> dict[str, Any]:
    """Para mirar antes de la demo: ¿esta viva y guardando de verdad?"""
    aviso = None
    if not persiste():
        aviso = (
            "SQLite en Vercel NO persiste: el disco es efimero. "
            "Falta DATABASE_URL apuntando a Postgres."
        )
    try:
        arranque()
        with Conexion() as cx:
            n = cx.ejecutar("SELECT COUNT(*) FROM solicitud")[0][0]
        return {
            "ok": True,
            "motor": motor(),
            "persiste": persiste(),
            "solicitudes": n,
            "aviso": aviso,
            "as_of": ahora(),
        }
    except Exception as e:  # noqa: BLE001 — la salud nunca debe tirar 500
        return {
            "ok": False,
            "motor": motor(),
            "persiste": persiste(),
            "error": f"{type(e).__name__}: {e}",
            "aviso": aviso,
            "as_of": ahora(),
        }


@app.post("/api/perfil")
def guardar_perfil(p: Perfil) -> dict[str, Any]:
    """Guarda el perfil de la pyme y devuelve el codigo con que vuelve a buscarlo."""
    arranque()
    codigo = (p.codigo or "").strip().upper() or codigo_nuevo()
    with Conexion() as cx:
        existe = cx.ejecutar("SELECT codigo FROM pyme_perfil WHERE codigo = ?", (codigo,))
        if existe:
            cx.ejecutar(
                "UPDATE pyme_perfil SET datos = ?, actualizado = ? WHERE codigo = ?",
                (dump(p.datos), ahora(), codigo),
            )
        else:
            cx.ejecutar(
                "INSERT INTO pyme_perfil (codigo, creado, actualizado, datos) VALUES (?, ?, ?, ?)",
                (codigo, ahora(), ahora(), dump(p.datos)),
            )
    return {"ok": True, "codigo": codigo, "as_of": ahora()}


@app.get("/api/perfil")
def leer_perfil(codigo: str) -> dict[str, Any]:
    arranque()
    with Conexion() as cx:
        filas = cx.ejecutar(
            "SELECT datos, actualizado FROM pyme_perfil WHERE codigo = ?",
            (codigo.strip().upper(),),
        )
    if not filas:
        raise HTTPException(404, "No hay perfil con ese codigo")
    return {"ok": True, "datos": carga(filas[0][0], {}), "as_of": filas[0][1]}


@app.post("/api/corredora")
def registrar_corredora(c: Corredora) -> dict[str, Any]:
    """El correo de la corredora, que la CMF no publica: lo da ella.

    Sin esto no hay a donde mandarle la solicitud. Para cambiarlo despues hay
    que traer el codigo que se entrego al registrarse.
    """
    arranque()
    rut = c.rut.strip()
    with Conexion() as cx:
        filas = cx.ejecutar("SELECT codigo FROM corredora WHERE rut = ?", (rut,))
        if filas:
            if (c.codigo or "").strip().upper() != filas[0][0]:
                raise HTTPException(409, "Esa corredora ya tiene correo: para cambiarlo, su codigo")
            cx.ejecutar("UPDATE corredora SET correo = ? WHERE rut = ?", (str(c.correo), rut))
            return {"ok": True, "codigo": filas[0][0], "nuevo": False, "as_of": ahora()}
        codigo = codigo_nuevo()
        cx.ejecutar(
            "INSERT INTO corredora (rut, codigo, correo, creado) VALUES (?, ?, ?, ?)",
            (rut, codigo, str(c.correo), ahora()),
        )
    return {"ok": True, "codigo": codigo, "nuevo": True, "as_of": ahora()}


@app.post("/api/solicitudes")
def crear_solicitud(s: Solicitud) -> dict[str, Any]:
    if not s.consentimiento:
        raise HTTPException(400, "Sin consentimiento explicito no se guarda la solicitud")
    arranque()
    sid = f"{int(datetime.now(UTC).timestamp() * 1000)}-{s.rut}"
    with Conexion() as cx:
        cx.ejecutar(
            """INSERT INTO solicitud
               (id, fecha, rut, corredora, empresa, nombre, correo, tel, rubro, lugar,
                seguros, asunto, cuerpo, consentimiento)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                sid,
                ahora(),
                s.rut.strip(),
                s.corredora,
                s.empresa,
                s.nombre,
                str(s.correo),
                s.tel,
                s.rubro,
                s.lugar,
                dump(s.seguros),
                s.asunto,
                s.cuerpo,
                ahora(),
            ),
        )
        destino = cx.ejecutar("SELECT correo FROM corredora WHERE rut = ?", (s.rut.strip(),))
    return {
        "ok": True,
        "id": sid,
        # Si la corredora no registro correo, la solicitud queda guardada y la ve
        # en su bandeja: no se pierde, pero no hay a donde escribirle.
        "corredora_con_correo": bool(destino),
        "as_of": ahora(),
    }


@app.get("/api/solicitudes")
def listar_solicitudes(rut: str, codigo: str) -> dict[str, Any]:
    """La bandeja de una corredora. Solo con su codigo: son datos de personas."""
    arranque()
    rut = rut.strip()
    with Conexion() as cx:
        filas = cx.ejecutar("SELECT codigo FROM corredora WHERE rut = ?", (rut,))
        if not filas:
            raise HTTPException(404, "Esa corredora todavia no se registra")
        if filas[0][0] != codigo.strip().upper():
            raise HTTPException(403, "El codigo no corresponde a esa corredora")
        datos = cx.ejecutar(
            """SELECT id, fecha, rut, corredora, empresa, nombre, correo, tel, rubro,
                      lugar, seguros, asunto, cuerpo
               FROM solicitud WHERE rut = ? ORDER BY fecha DESC""",
            (rut,),
        )
    campos = [
        "id",
        "fecha",
        "rut",
        "corredora",
        "empresa",
        "nombre",
        "correo",
        "tel",
        "rubro",
        "lugar",
        "seguros",
        "asunto",
        "cuerpo",
    ]
    salida = []
    for fila in datos:
        d = dict(zip(campos, fila, strict=True))
        d["seguros"] = carga(d["seguros"], [])
        salida.append(d)
    return {"ok": True, "solicitudes": salida, "fuente": "guia-ruta/api", "as_of": ahora()}


@app.post("/api/clasificar")
def clasificar_relato(p: PedidoClasificar) -> dict[str, Any]:
    """Encasilla el relato de la pyme con un modelo, sobre la lista cerrada.

    **Clasifica, no redacta normativa**: devuelve etiquetas que ya existen en
    `normativa.js`, nunca el texto de un permiso. Los permisos y seguros salen
    despues de la base curada, con norma y fuente.

    Nunca tira 500 ni 503: si falta la llave o la API no contesta, responde
    `ok: false` con el motivo, y el navegador se queda con su deteccion por
    palabras clave. La demo no se puede caer por esto.
    """
    if not hay_modelo():
        return {
            "ok": False,
            "fuente": "sin_modelo",
            "motivo": "Falta ANTHROPIC_API_KEY en el servidor: la web usa palabras clave.",
            "as_of": ahora(),
        }
    try:
        salida = clasificar(p.relato, p.catalogo)
    except Exception as e:  # noqa: BLE001 — cualquier falla cae al fallback
        return {
            "ok": False,
            "fuente": "sin_modelo",
            "motivo": f"El modelo no contesto ({type(e).__name__}): la web usa palabras clave.",
            "as_of": ahora(),
        }
    return {
        "ok": True,
        "fuente": "modelo",
        "modelo": nombre_modelo(),
        **salida,
        "as_of": ahora(),
    }


@app.get("/api/entorno")
def entorno() -> dict[str, Any]:
    """Lo que el navegador necesita saber: si hay servidor, usa servidor."""
    return {
        "api": True,
        "persiste": persiste(),
        "en_vercel": en_vercel(),
        # Si no hay modelo, la web no pierde el viaje: encasilla con palabras clave.
        "clasifica": hay_modelo(),
        "as_of": ahora(),
    }


# ---------------------------------------------------------------------------
# El sitio lo sirve esta misma aplicacion.
#
# En Vercel todo entra por el servicio `app` (ver `vercel.json`), asi que si
# FastAPI no sirve `apps/web`, el jurado recibe un 404 en todo lo que no sea
# `/api/*`. Montarlo aca deja **un solo origen y un solo servicio**: sin CORS,
# sin repartir rutas entre lo estatico y la funcion, y sin la parte del deploy
# que no se podia probar desde el escritorio.
#
# Va al final a proposito: un `mount` en "/" atrapa todo lo que sobre, asi que
# las rutas de `/api/*` de mas arriba se resuelven primero.
WEB = RAIZ / "apps" / "web"
if WEB.is_dir():
    app.mount("/", StaticFiles(directory=WEB, html=True), name="web")
