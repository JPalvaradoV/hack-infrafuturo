"""Guardado de las solicitudes, los perfiles y las corredoras.

Dos motores detras de la misma interfaz, porque el destino y el escritorio no
son el mismo sitio:

- **Postgres** (`DATABASE_URL`): el de produccion. En Vercel es obligatorio.
  Las funciones de Vercel tienen el disco en solo lectura salvo `/tmp`, que es
  efimero y por instancia, asi que **SQLite no persiste alla**: lo dice la
  documentacion de Vercel. Si falta `DATABASE_URL` en produccion, la API lo
  grita en `/api/salud` en vez de perder datos en silencio.
- **SQLite** (`cache/solicitudes.sqlite3`): solo para desarrollo y tests, sin
  pedirle una base a nadie.

El esquema es el mismo en los dos. Los campos que son listas o diccionarios se
guardan como texto JSON a proposito, para no depender de `JSONB`.
"""

from __future__ import annotations

import json
import os
import secrets
import sqlite3
from pathlib import Path
from typing import Any

# Sin vocales ni parecidos (0/O, 1/I/L): el codigo se dicta por telefono.
ALFABETO = "23456789BCDFGHJKMNPQRSTVWXYZ"
RAIZ = Path(__file__).resolve().parent.parent
SQLITE_POR_DEFECTO = RAIZ / "cache" / "solicitudes.sqlite3"

ESQUEMA = [
    """
    CREATE TABLE IF NOT EXISTS pyme_perfil (
        codigo      TEXT PRIMARY KEY,
        creado      TEXT NOT NULL,
        actualizado TEXT NOT NULL,
        datos       TEXT NOT NULL
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS corredora (
        rut    TEXT PRIMARY KEY,
        codigo TEXT NOT NULL UNIQUE,
        correo TEXT NOT NULL,
        creado TEXT NOT NULL
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS solicitud (
        id             TEXT PRIMARY KEY,
        fecha          TEXT NOT NULL,
        rut            TEXT NOT NULL,
        corredora      TEXT NOT NULL,
        empresa        TEXT NOT NULL,
        nombre         TEXT NOT NULL,
        correo         TEXT NOT NULL,
        tel            TEXT NOT NULL DEFAULT '',
        rubro          TEXT NOT NULL DEFAULT '',
        lugar          TEXT NOT NULL DEFAULT '',
        seguros        TEXT NOT NULL DEFAULT '[]',
        asunto         TEXT NOT NULL DEFAULT '',
        cuerpo         TEXT NOT NULL DEFAULT '',
        consentimiento TEXT NOT NULL
    )
    """,
    "CREATE INDEX IF NOT EXISTS solicitud_rut ON solicitud (rut)",
]


def url_postgres() -> str | None:
    """La cadena de conexion, con los nombres que usan Vercel y Neon."""
    for nombre in ("DATABASE_URL", "POSTGRES_URL", "NEON_DATABASE_URL"):
        valor = os.environ.get(nombre, "").strip()
        if valor:
            return valor
    return None


def en_vercel() -> bool:
    return bool(os.environ.get("VERCEL"))


def motor() -> str:
    return "postgres" if url_postgres() else "sqlite"


def persiste() -> bool:
    """Si lo que se guarda va a seguir ahi en el request siguiente."""
    return motor() == "postgres" or not en_vercel()


def ruta_sqlite() -> Path:
    """Donde va el SQLite de respaldo.

    En Vercel el disco es de solo lectura salvo `/tmp`, asi que escribir en
    `cache/` revienta con un error de permisos. Si falta `DATABASE_URL` alla,
    esto NO salva los datos —`/tmp` es efimero— pero deja la API en pie para
    que `/api/salud` pueda decir que falta la variable, en vez de un 500 mudo
    diez minutos antes de la demo.
    """
    if en_vercel():
        return Path("/tmp") / "solicitudes.sqlite3"
    return SQLITE_POR_DEFECTO


def codigo_nuevo(largo: int = 8) -> str:
    """Un codigo tipo `7K2M-BQXT`, facil de dictar y de escribir a mano."""
    bruto = "".join(secrets.choice(ALFABETO) for _ in range(largo))
    return f"{bruto[: largo // 2]}-{bruto[largo // 2 :]}"


class Conexion:
    """Lo minimo para que el mismo SQL corra en Postgres y en SQLite.

    La unica diferencia que nos importa es el marcador de parametro: `%s` en
    psycopg y `?` en sqlite3. El SQL se escribe con `?` y se traduce al vuelo.
    """

    def __init__(self) -> None:
        self.url = url_postgres()
        if self.url:
            import psycopg  # import tardio: en local no hace falta

            self.cx = psycopg.connect(self.url, autocommit=True)
            self.marcador = "%s"
        else:
            archivo = ruta_sqlite()
            archivo.parent.mkdir(parents=True, exist_ok=True)
            self.cx = sqlite3.connect(archivo, isolation_level=None)
            self.marcador = "?"

    def __enter__(self) -> Conexion:
        return self

    def __exit__(self, *_: object) -> None:
        self.cx.close()

    def ejecutar(self, sql: str, params: tuple[Any, ...] = ()) -> list[tuple[Any, ...]]:
        if self.marcador != "?":
            sql = sql.replace("?", self.marcador)
        cur = self.cx.cursor()
        try:
            cur.execute(sql, params)
            if cur.description is None:
                return []
            return [tuple(fila) for fila in cur.fetchall()]
        finally:
            cur.close()

    def crear_esquema(self) -> None:
        for sql in ESQUEMA:
            self.ejecutar(sql)


def dump(valor: Any) -> str:
    return json.dumps(valor, ensure_ascii=False)


def carga(texto: str, por_defecto: Any) -> Any:
    try:
        return json.loads(texto)
    except (TypeError, ValueError):
        return por_defecto
