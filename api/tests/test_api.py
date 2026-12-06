"""Tests de la API contra SQLite, para no descubrir los errores en el deploy.

Cada test corre sobre su propia base temporal: `_db` resuelve el archivo al
conectarse, asi que basta con mover `SQLITE_POR_DEFECTO`.
"""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from api import _db
from api.index import app

SOL = {
    "rut": "76.123.456-7",
    "corredora": "Corredora de Prueba",
    "empresa": "Fletes Victoria",
    "nombre": "Juana Perez",
    "correo": "juana@ejemplo.cl",
    "tel": "+56 9 1234 5678",
    "rubro": "transporte",
    "lugar": "Victoria, Araucania",
    "seguros": ["Responsabilidad civil", "Carga"],
    "asunto": "Cotizacion de seguros",
    "cuerpo": "Hola, necesito cotizar.",
    "consentimiento": True,
}


@pytest.fixture
def cliente(tmp_path, monkeypatch):
    monkeypatch.setattr(_db, "SQLITE_POR_DEFECTO", tmp_path / "prueba.sqlite3")
    for nombre in ("DATABASE_URL", "POSTGRES_URL", "NEON_DATABASE_URL", "VERCEL"):
        monkeypatch.delenv(nombre, raising=False)
    return TestClient(app)


def test_salud_dice_el_motor_y_que_persiste(cliente):
    r = cliente.get("/api/salud").json()
    assert r["ok"] is True
    assert r["motor"] == "sqlite"
    assert r["persiste"] is True  # fuera de Vercel, SQLite sirve
    assert r["solicitudes"] == 0
    assert r["as_of"]


def test_sqlite_en_vercel_avisa_que_no_persiste(cliente, monkeypatch):
    monkeypatch.setenv("VERCEL", "1")
    r = cliente.get("/api/salud").json()
    assert r["persiste"] is False
    assert "DATABASE_URL" in r["aviso"]


def test_el_perfil_vuelve_con_su_codigo(cliente):
    r = cliente.post("/api/perfil", json={"datos": {"rubro": "transporte"}}).json()
    codigo = r["codigo"]
    assert "-" in codigo
    leido = cliente.get("/api/perfil", params={"codigo": codigo}).json()
    assert leido["datos"] == {"rubro": "transporte"}


def test_el_perfil_se_actualiza_con_el_mismo_codigo(cliente):
    codigo = cliente.post("/api/perfil", json={"datos": {"a": 1}}).json()["codigo"]
    cliente.post("/api/perfil", json={"codigo": codigo, "datos": {"a": 2}})
    assert cliente.get("/api/perfil", params={"codigo": codigo}).json()["datos"] == {"a": 2}


def test_el_codigo_se_lee_sin_importar_mayusculas(cliente):
    codigo = cliente.post("/api/perfil", json={"datos": {"a": 1}}).json()["codigo"]
    assert cliente.get("/api/perfil", params={"codigo": codigo.lower()}).status_code == 200


def test_perfil_que_no_existe_da_404(cliente):
    assert cliente.get("/api/perfil", params={"codigo": "XXXX-XXXX"}).status_code == 404


def test_sin_consentimiento_no_se_guarda(cliente):
    r = cliente.post("/api/solicitudes", json={**SOL, "consentimiento": False})
    assert r.status_code == 400
    assert cliente.get("/api/salud").json()["solicitudes"] == 0


def test_la_solicitud_llega_a_la_bandeja_de_la_corredora(cliente):
    reg = cliente.post(
        "/api/corredora", json={"rut": SOL["rut"], "correo": "contacto@corredora.cl"}
    ).json()
    cliente.post("/api/solicitudes", json=SOL)
    r = cliente.get("/api/solicitudes", params={"rut": SOL["rut"], "codigo": reg["codigo"]}).json()
    assert len(r["solicitudes"]) == 1
    s = r["solicitudes"][0]
    assert s["empresa"] == "Fletes Victoria"
    assert s["seguros"] == ["Responsabilidad civil", "Carga"]  # vuelve como lista, no texto


def test_la_bandeja_no_se_lee_con_el_codigo_equivocado(cliente):
    cliente.post("/api/corredora", json={"rut": SOL["rut"], "correo": "c@c.cl"})
    cliente.post("/api/solicitudes", json=SOL)
    r = cliente.get("/api/solicitudes", params={"rut": SOL["rut"], "codigo": "AAAA-BBBB"})
    assert r.status_code == 403


def test_la_bandeja_de_una_corredora_no_registrada_da_404(cliente):
    assert (
        cliente.get(
            "/api/solicitudes", params={"rut": "77.000.000-0", "codigo": "AAAA-BBBB"}
        ).status_code
        == 404
    )


def test_una_corredora_no_ve_las_solicitudes_de_otra(cliente):
    a = cliente.post("/api/corredora", json={"rut": "76.1-1", "correo": "a@a.cl"}).json()
    cliente.post("/api/corredora", json={"rut": "76.2-2", "correo": "b@b.cl"})
    cliente.post("/api/solicitudes", json={**SOL, "rut": "76.2-2"})
    r = cliente.get("/api/solicitudes", params={"rut": "76.1-1", "codigo": a["codigo"]}).json()
    assert r["solicitudes"] == []


def test_la_solicitud_se_guarda_aunque_la_corredora_no_tenga_correo(cliente):
    r = cliente.post("/api/solicitudes", json=SOL).json()
    assert r["ok"] is True
    assert r["corredora_con_correo"] is False
    assert cliente.get("/api/salud").json()["solicitudes"] == 1


def test_el_correo_de_la_corredora_no_lo_cambia_cualquiera(cliente):
    cliente.post("/api/corredora", json={"rut": SOL["rut"], "correo": "buena@c.cl"})
    r = cliente.post("/api/corredora", json={"rut": SOL["rut"], "correo": "mala@c.cl"})
    assert r.status_code == 409


def test_el_correo_se_cambia_con_el_codigo(cliente):
    reg = cliente.post("/api/corredora", json={"rut": SOL["rut"], "correo": "vieja@c.cl"}).json()
    r = cliente.post(
        "/api/corredora",
        json={"rut": SOL["rut"], "correo": "nueva@c.cl", "codigo": reg["codigo"]},
    ).json()
    assert r["nuevo"] is False
    assert r["codigo"] == reg["codigo"]


def test_un_correo_invalido_se_rechaza(cliente):
    assert (
        cliente.post("/api/solicitudes", json={**SOL, "correo": "no-es-correo"}).status_code == 422
    )


def test_el_codigo_no_trae_caracteres_ambiguos(cliente):
    for _ in range(50):
        assert not (set(_db.codigo_nuevo()) & set("01OIL"))


def test_en_vercel_sin_postgres_responde_en_vez_de_reventar(cliente, monkeypatch):
    """El disco de Vercel es de solo lectura: escribir en cache/ tira OSError.

    Si falta DATABASE_URL, la API tiene que seguir en pie y decir que falta,
    no caerse con un 500 mudo diez minutos antes de la demo.
    """
    monkeypatch.setenv("VERCEL", "1")
    r = cliente.get("/api/salud").json()
    assert r["ok"] is True
    assert r["persiste"] is False
    assert "DATABASE_URL" in r["aviso"]


def test_el_sitio_lo_sirve_la_misma_app(cliente):
    """En Vercel todo entra por el servicio `app`: si no sirve apps/web, 404."""
    assert cliente.get("/").status_code == 200
    assert cliente.get("/data/almacen.js").status_code == 200
    assert cliente.get("/api/entorno").status_code == 200  # la API gana sobre el mount
