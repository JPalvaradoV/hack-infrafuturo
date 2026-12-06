"""
El contrato del pivote tiene que validar datos reales, no inventados.

Cada ejemplo de este archivo sale de una fuente que alguien del equipo abrio:
los permisos y seguros de docs/investigacion-pivote/inv-6-terrestre.md, y el
corredor y su puntaje de data/curated/corredores_pj_ramos_202512.csv, que es
la descarga de la CMF con 18.362 filas.
"""

from __future__ import annotations

import csv
from datetime import date
from pathlib import Path

import pytest
from core.schemas import (
    AREA_DE_RUBRO,
    AREAS,
    ARQUETIPOS_J2,
    FRAGMENTOS_PROHIBIDOS,
    PESOS_PUNTAJE,
    Corredor,
    Norma,
    Obligatoriedad,
    Permiso,
    PuntajeRamo,
    Region,
    Rubro,
    Sancion,
    Seguro,
    Verificacion,
)
from pydantic import ValidationError

CSV_CORREDORES = Path(__file__).parents[3] / "data" / "curated" / "corredores_pj_ramos_202512.csv"

# La corredora de la demo: Temuco, region 9, ramo 17 Transporte Terrestre.
RUT_IMA = "76892710"
RAMO_TRANSPORTE_TERRESTRE = 17
# Periodo del dato de la CMF. **No es la fecha de consulta**: el CTR tiene
# rezago, se consulto en dic-2026 y el periodo publicado es dic-2025.
PERIODO_CMF = "202512"

# Registro de auxiliares del comercio de seguros de la CMF. Verificado en inv-9.
URL_REGISTRO_CMF = "https://www.cmfchile.cl/institucional/mercados/consulta_busqueda.php?mercado=S"


# --------------------------------------------------------------------------
# Permisos y seguros reales (inv-6-terrestre.md)
# --------------------------------------------------------------------------


def _autorizacion_sanitaria() -> Permiso:
    """Art. 68 del DS 977/1996 MINSAL, vigencia de 3 anos. [CONFIRMADO en inv-6]"""
    return Permiso(
        codigo="T-sanitaria",
        rubro=Rubro.LOGISTICA_TERRESTRE,
        nombre="Autorización sanitaria para vehículo de transporte de alimentos",
        organismo="SEREMI de Salud del domicilio del propietario",
        norma=Norma(
            nombre="DS 977/1996 MINSAL (Reglamento Sanitario de los Alimentos)",
            articulo="art. 68",
            url="https://iura.cl/dto-977-minsal/68",
        ),
        costo_descripcion="no publicado en la ficha del trámite",
        vigencia_meses=36,
        vigencia_descripcion="3 años, con visita inspectiva previa",
        varia_por_comuna=True,
        fuente_url=(
            "https://www.chileatiende.gob.cl/fichas/"
            "16583-autorizacion-sanitaria-para-vehiculos-de-transporte-de-alimentos"
        ),
        as_of=date(2026, 12, 5),
        verificacion=Verificacion.TEXTO_LEIDO,
    )


def _giro_492300() -> Permiso:
    """No hay permiso sectorial para fletar carga: basta el inicio de actividades."""
    return Permiso(
        codigo="T-giro",
        rubro=Rubro.LOGISTICA_TERRESTRE,
        nombre="Inicio de actividades con giro 492300 (transporte de carga por carretera)",
        organismo="Servicio de Impuestos Internos",
        norma=Norma(nombre="Código Tributario", articulo="art. 68"),
        costo_clp=0,
        costo_descripcion="gratuito",
        plazo_dias=1,
        vigencia_descripcion="indefinida mientras no cambie el giro",
        varia_por_comuna=False,
        fuente_url=(
            "https://www.sii.cl/documentos/normativa_ddrr/2025/antofagasta/reso819_80453.pdf"
        ),
        as_of=date(2026, 12, 5),
        verificacion=Verificacion.TEXTO_LEIDO,
    )


def _seguro_bienes_personales() -> Seguro:
    """Cobertura minima anual de 50 UF. Art. 152 quinquies F letra c). [CONFIRMADO]"""
    return Seguro(
        codigo="T-bienes",
        rubro=Rubro.LOGISTICA_TERRESTRE,
        nombre="Seguro de daños de los bienes personales del trabajador de plataforma",
        obligatoriedad=Obligatoriedad.OBLIGATORIO,
        cubre="Los bienes personales del repartidor: celular, casco, mochila",
        no_cubre="No cubre accidentes del trabajo; eso es la Ley 16.744, aparte",
        norma=Norma(
            nombre="Código del Trabajo (Ley 21.431)",
            articulo="art. 152 quinquies F letra c)",
        ),
        monto_uf=50.0,
        monto_descripcion="cobertura mínima anual",
        ramos_cmf=[31],
        fuente_url=(
            "https://www.isl.gob.cl/beneficios/"
            "ley-n21-431-para-empresas-y-trabajadores-as-de-plataformas-digitales-de-servicios/"
        ),
        as_of=date(2026, 12, 5),
        verificacion=Verificacion.TEXTO_LEIDO,
    )


def _seguro_rc_150_uf() -> Seguro:
    """
    El caso que justifica todo el campo `verificacion`.

    El seguro de responsabilidad civil de 150 UF aparece en la tramitacion de
    la ley, pero **no esta en el texto publicado**. Afirmarlo como obligatorio
    seria exactamente el error que nos hunde.
    """
    return Seguro(
        codigo="T-rc150",
        rubro=Rubro.LOGISTICA_TERRESTRE,
        nombre="Seguro de responsabilidad civil de 150 UF para plataformas",
        obligatoriedad=Obligatoriedad.NO_DETERMINADO,
        cubre="Responsabilidad civil frente a terceros",
        no_cubre="",
        monto_uf=150.0,
        monto_descripcion="aparece en la Historia de la Ley, no en el texto publicado",
        fuente_url="https://www.bcn.cl/historiadelaley/historia-de-la-ley/vista-expandida/7981/",
        as_of=date(2026, 12, 5),
        verificacion=Verificacion.NO_CONFIRMADO,
    )


@pytest.mark.parametrize(
    "arma",
    [_autorizacion_sanitaria, _giro_492300],
    ids=["autorizacion_sanitaria", "giro_492300"],
)
def test_los_permisos_reales_validan(arma) -> None:
    permiso = arma()
    assert permiso.norma.articulo
    assert permiso.as_of == date(2026, 12, 5)
    assert permiso.verificacion is Verificacion.TEXTO_LEIDO


@pytest.mark.parametrize(
    "arma",
    [_seguro_bienes_personales, _seguro_rc_150_uf],
    ids=["bienes_personales_50uf", "rc_150uf_no_confirmado"],
)
def test_los_seguros_reales_validan(arma) -> None:
    seguro = arma()
    assert seguro.cubre
    assert str(seguro.fuente_url).startswith("https://")


def test_un_seguro_obligatorio_sin_norma_no_valida() -> None:
    """La regla de fondo: si no podemos citar la norma, no lo llamamos obligatorio."""
    with pytest.raises(ValidationError, match="citar la norma"):
        Seguro(
            codigo="T-carga",
            rubro=Rubro.LOGISTICA_TERRESTRE,
            nombre="Seguro de carga",
            obligatoriedad=Obligatoriedad.OBLIGATORIO,
            cubre="La mercadería en tránsito",
            norma=None,
            fuente_url="https://www.example.cl/ficha",
            as_of=date(2026, 12, 5),
            verificacion=Verificacion.TEXTO_LEIDO,
        )


def test_lo_no_determinado_queda_rotulado_como_no_confirmado() -> None:
    with pytest.raises(ValidationError, match="no_confirmado"):
        Seguro(
            codigo="T-rc150b",
            rubro=Rubro.LOGISTICA_TERRESTRE,
            nombre="Seguro de responsabilidad civil de 150 UF para plataformas",
            obligatoriedad=Obligatoriedad.NO_DETERMINADO,
            cubre="Responsabilidad civil frente a terceros",
            fuente_url="https://www.bcn.cl/historiadelaley/historia-de-la-ley/"
            "vista-expandida/7981/",
            as_of=date(2026, 12, 5),
            verificacion=Verificacion.TEXTO_LEIDO,
        )


def test_un_permiso_sin_costo_no_valida() -> None:
    with pytest.raises(ValidationError, match="el costo tiene que estar"):
        Permiso(
            codigo="T-sincosto",
            rubro=Rubro.LOGISTICA_TERRESTRE,
            nombre="Permiso sin costo declarado",
            organismo="Municipalidad",
            norma=Norma(nombre="Ley de Rentas Municipales"),
            varia_por_comuna=True,
            fuente_url="https://www.example.cl/ficha",
            as_of=date(2026, 12, 5),
            verificacion=Verificacion.SECUNDARIA,
        )


# --------------------------------------------------------------------------
# Corredor y puntaje, desde el CSV real de la CMF
# --------------------------------------------------------------------------


def _fila_ima() -> dict[str, str]:
    """La fila de IM&A en Transporte Terrestre, leida del CSV del repo."""
    with CSV_CORREDORES.open(encoding="utf-8") as f:
        for fila in csv.DictReader(f):
            if fila["rut"] == RUT_IMA and int(fila["ramo_codigo"]) == RAMO_TRANSPORTE_TERRESTRE:
                return fila
    raise AssertionError(f"no esta la fila de {RUT_IMA} en el ramo {RAMO_TRANSPORTE_TERRESTRE}")


@pytest.mark.skipif(not CSV_CORREDORES.exists(), reason="falta el CSV curado de corredores")
def test_el_corredor_real_del_csv_valida() -> None:
    fila = _fila_ima()
    dia, mes, anio = (int(x) for x in fila["fecha_doc_nombramiento"].split("/"))

    corredor = Corredor(
        rut=fila["rut"],
        razon_social=fila["nombre"],
        comuna=fila["comuna"],
        region=Region(int(fila["region"])),
        fecha_nombramiento=date(anio, mes, dia),
        vigencia=fila["vigencia"],
        fuente_url=URL_REGISTRO_CMF,
        as_of=date.fromisoformat(fila["consultado"]),
        verificacion=Verificacion.TEXTO_LEIDO,
    )

    assert corredor.razon_social == "IM&A CORREDORES DE SEGUROS LIMITADA"
    assert corredor.region is Region.ARAUCANIA
    assert corredor.region.nombre == "La Araucanía"
    assert corredor.comuna == "TEMUCO"
    assert corredor.fecha_nombramiento == date(2007, 9, 13)
    # El pago no es parte de lo que medimos: por defecto, nadie es suscriptor.
    assert corredor.suscriptor is False


@pytest.mark.skipif(not CSV_CORREDORES.exists(), reason="falta el CSV curado de corredores")
def test_el_puntaje_real_del_csv_valida_y_se_explica() -> None:
    fila = _fila_ima()
    prima = int(fila["prima_M$"])

    puntaje = PuntajeRamo(
        corredor_rut=fila["rut"],
        ramo_codigo=int(fila["ramo_codigo"]),
        ramo_nombre=fila["ramo_nombre"],
        prima_intermediada=prima,
        comision=int(fila["comision_M$"]),
        puntaje=78.0,
        componentes={
            "experiencia_ramo": 26.0,
            "foco": 14.0,
            "cercania_territorial": 15.0,
            "acceso_aseguradoras": 12.0,
            "trayectoria": 10.0,
            "conducta": 1.0,
        },
        periodo=PERIODO_CMF,
        fuente_url=URL_REGISTRO_CMF,
        as_of=date.fromisoformat(fila["consultado"]),
        verificacion=Verificacion.TEXTO_LEIDO,
    )

    assert puntaje.ramo_nombre == "Transporte Terrestre"
    assert puntaje.prima_intermediada == 305910
    assert puntaje.corredor_rut == RUT_IMA
    assert PERIODO_CMF in fila["fuente"], "el CSV cambio de periodo; actualizar PERIODO_CMF"
    assert puntaje.as_of > date(2026, 1, 1) and puntaje.periodo < "202601"
    # Sin componentes no hay explicacion, y la explicacion es el producto.
    assert sum(puntaje.componentes.values()) == pytest.approx(puntaje.puntaje)
    assert set(puntaje.componentes) <= set(PESOS_PUNTAJE)


@pytest.mark.skipif(not CSV_CORREDORES.exists(), reason="falta el CSV curado de corredores")
def test_el_csv_trae_la_region_como_codigo_y_la_comuna_sucia() -> None:
    """
    Dos trampas verificadas de la fuente, que el contrato tiene que aguantar:
    la region viene como numero y las comunas vienen truncadas ('ANGO' por
    Angol). Si esto falla, alguien asumio nombres de region y nada va a calzar.
    """
    codigos: set[int] = set()
    comunas: set[str] = set()
    with CSV_CORREDORES.open(encoding="utf-8") as f:
        for fila in csv.DictReader(f):
            if fila["region"]:
                codigos.add(int(fila["region"]))
            comunas.add(fila["comuna"])

    assert codigos <= {r.value for r in Region}
    assert 9 in codigos and 13 in codigos
    assert "ANGO" in comunas, "la comuna truncada de la CMF desaparecio; revisar el CSV"


def test_la_comuna_no_se_corrige_sola() -> None:
    """El contrato normaliza espacios y mayusculas, nada mas. No adivina territorio."""
    corredor = Corredor(
        rut="76892710",
        razon_social="Ejemplo",
        comuna="  ango ",
        region=Region.ARAUCANIA,
        fuente_url=URL_REGISTRO_CMF,
        as_of=date(2026, 12, 5),
        verificacion=Verificacion.TEXTO_LEIDO,
    )
    assert corredor.comuna == "ANGO"


def test_el_rut_se_guarda_en_una_sola_forma() -> None:
    """El CSV trae '76892710' y la ficha '76.892.710-5'. Tienen que cruzar."""
    corredor = Corredor(
        rut="76.892.710-5",
        razon_social="IM&A CORREDORES DE SEGUROS LIMITADA",
        comuna="TEMUCO",
        region=Region.ARAUCANIA,
        fuente_url=URL_REGISTRO_CMF,
        as_of=date(2026, 12, 5),
        verificacion=Verificacion.TEXTO_LEIDO,
    )
    assert corredor.rut == RUT_IMA


def test_el_corredor_sin_region_se_acepta_pero_hay_que_declararlo() -> None:
    """La CMF tiene una ficha sin region. Pasarla como None es explicito, omitirla no."""
    corredor = Corredor(
        rut="99999999",
        razon_social="Corredora sin región en la ficha CMF",
        comuna="SIN COMUNA",
        region=None,
        fuente_url=URL_REGISTRO_CMF,
        as_of=date(2026, 12, 5),
        verificacion=Verificacion.TEXTO_LEIDO,
    )
    assert corredor.region is None

    with pytest.raises(ValidationError):
        Corredor(
            rut="99999999",
            razon_social="Corredora sin región en la ficha CMF",
            comuna="SIN COMUNA",
            fuente_url=URL_REGISTRO_CMF,
            as_of=date(2026, 12, 5),
            verificacion=Verificacion.TEXTO_LEIDO,
        )


# --------------------------------------------------------------------------
# Regla 1: nadie entra al contrato sin fuente, fecha y verificacion
# --------------------------------------------------------------------------


def _minimo_permiso() -> dict[str, object]:
    return {
        "codigo": "T-minimo",
        "rubro": Rubro.LOGISTICA_TERRESTRE,
        "nombre": "Inicio de actividades",
        "organismo": "SII",
        "norma": Norma(nombre="Código Tributario", articulo="art. 68"),
        "costo_descripcion": "gratuito",
        "varia_por_comuna": False,
    }


def _minimo_seguro() -> dict[str, object]:
    return {
        "codigo": "T-minimo-seguro",
        "rubro": Rubro.LOGISTICA_TERRESTRE,
        "nombre": "Seguro de carga",
        "obligatoriedad": Obligatoriedad.RECOMENDADO,
        "cubre": "La mercadería en tránsito",
    }


def _minimo_corredor() -> dict[str, object]:
    return {
        "rut": RUT_IMA,
        "razon_social": "IM&A CORREDORES DE SEGUROS LIMITADA",
        "comuna": "TEMUCO",
        "region": Region.ARAUCANIA,
    }


def _minimo_puntaje() -> dict[str, object]:
    return {
        "corredor_rut": RUT_IMA,
        "ramo_codigo": RAMO_TRANSPORTE_TERRESTRE,
        "ramo_nombre": "Transporte Terrestre",
        "prima_intermediada": 305910,
        "puntaje": 10.0,
        "componentes": {"foco": 10.0},
        "periodo": PERIODO_CMF,
    }


MODELOS_DEL_PIVOTE = [
    (Permiso, _minimo_permiso),
    (Seguro, _minimo_seguro),
    (Corredor, _minimo_corredor),
    (PuntajeRamo, _minimo_puntaje),
]
IDS_MODELOS = ["Permiso", "Seguro", "Corredor", "PuntajeRamo"]

FUENTE_COMPLETA: dict[str, object] = {
    "fuente_url": "https://www.example.cl/ficha",
    "as_of": date(2026, 12, 5),
    "verificacion": Verificacion.TEXTO_LEIDO,
}


@pytest.mark.parametrize(("modelo", "arma"), MODELOS_DEL_PIVOTE, ids=IDS_MODELOS)
@pytest.mark.parametrize("falta", ["fuente_url", "as_of", "verificacion"])
def test_los_cuatro_modelos_exigen_fuente_fecha_y_verificacion(modelo, arma, falta: str) -> None:
    """
    El riesgo numero uno del proyecto es dar un requisito legal equivocado.
    Por eso los tres campos no tienen default: faltar uno falla ruidosamente.
    """
    campos = arma() | {k: v for k, v in FUENTE_COMPLETA.items() if k != falta}
    with pytest.raises(ValidationError) as e:
        modelo(**campos)
    assert falta in str(e.value)


@pytest.mark.parametrize(("modelo", "arma"), MODELOS_DEL_PIVOTE, ids=IDS_MODELOS)
def test_as_of_no_puede_venir_en_blanco(modelo, arma) -> None:
    """El pipeline heredado emite '' en vez de null. No se acepta como fecha."""
    with pytest.raises(ValidationError, match="as_of es obligatorio"):
        modelo(**(arma() | FUENTE_COMPLETA | {"as_of": ""}))


@pytest.mark.parametrize(("modelo", "arma"), MODELOS_DEL_PIVOTE, ids=IDS_MODELOS)
def test_los_cuatro_modelos_validan_con_la_fuente_completa(modelo, arma) -> None:
    objeto = modelo(**(arma() | FUENTE_COMPLETA))
    assert objeto.as_of == date(2026, 12, 5)
    assert objeto.verificacion is Verificacion.TEXTO_LEIDO


# --------------------------------------------------------------------------
# Regla 2: el pago del corredor no altera el puntaje
# --------------------------------------------------------------------------


def test_la_rubrica_del_puntaje_suma_100() -> None:
    assert sum(PESOS_PUNTAJE.values()) == 100


def test_el_puntaje_no_acepta_campos_nuevos() -> None:
    """Primer candado: nadie cuela un campo de pago en el modelo del puntaje."""
    with pytest.raises(ValidationError, match="extra"):
        PuntajeRamo(**(_minimo_puntaje() | FUENTE_COMPLETA | {"suscriptor": True}))


@pytest.mark.parametrize(
    "clave",
    [
        "suscripcion",
        "es_suscriptor",
        "pago_mensual",
        "plan_premium",
        "patrocinio",
        "destacado",
        "aporte_comercial",
    ],
)
def test_ningun_componente_del_puntaje_puede_ser_un_pago(clave: str) -> None:
    """
    Segundo candado, y el que importa en el pitch: el corredor paga por
    aparecer en una region y un ramo, nunca por posicion.
    """
    with pytest.raises(ValidationError, match="parece un pago"):
        PuntajeRamo(
            **(
                _minimo_puntaje()
                | FUENTE_COMPLETA
                | {"puntaje": 20.0, "componentes": {"foco": 10.0, clave: 10.0}}
            )
        )


def test_los_fragmentos_prohibidos_cubren_el_vocabulario_del_pago() -> None:
    assert "suscrip" in FRAGMENTOS_PROHIBIDOS
    assert "patrocin" in FRAGMENTOS_PROHIBIDOS
    # Y ninguno choca con la rubrica legitima.
    for componente in PESOS_PUNTAJE:
        assert not any(f in componente for f in FRAGMENTOS_PROHIBIDOS), componente


def test_los_componentes_tienen_que_sumar_el_puntaje() -> None:
    """Tercer candado: nada se suma por fuera de lo que la interfaz muestra."""
    with pytest.raises(ValidationError, match="los componentes suman"):
        PuntajeRamo(
            **(
                _minimo_puntaje()
                | FUENTE_COMPLETA
                | {"puntaje": 87.0, "componentes": {"foco": 25.0}}
            )
        )


def test_un_puntaje_sin_componentes_no_valida() -> None:
    with pytest.raises(ValidationError, match="no se puede explicar"):
        PuntajeRamo(**(_minimo_puntaje() | FUENTE_COMPLETA | {"componentes": {}}))


def test_un_componente_no_puede_restar() -> None:
    with pytest.raises(ValidationError, match="no puede restar"):
        PuntajeRamo(
            **(
                _minimo_puntaje()
                | FUENTE_COMPLETA
                | {"puntaje": 10.0, "componentes": {"foco": 15.0, "conducta": -5.0}}
            )
        )


def test_el_puntaje_vive_en_0_100() -> None:
    with pytest.raises(ValidationError):
        PuntajeRamo(
            **(
                _minimo_puntaje()
                | FUENTE_COMPLETA
                | {"puntaje": 101.0, "componentes": {"foco": 101.0}}
            )
        )


def test_la_prima_puede_ser_negativa() -> None:
    """La CMF reporta ajustes: IM&A tiene -3 en Transporte Aéreo. No es un error."""
    puntaje = PuntajeRamo(
        **(
            _minimo_puntaje()
            | FUENTE_COMPLETA
            | {"ramo_codigo": 19, "ramo_nombre": "Transporte Aéreo", "prima_intermediada": -3}
        )
    )
    assert puntaje.prima_intermediada == -3


@pytest.mark.parametrize("malo", ["2025-12", "202513", "20251", "diciembre", "2025120"])
def test_el_periodo_tiene_que_ser_aaaamm(malo: str) -> None:
    with pytest.raises(ValidationError, match="AAAAMM"):
        PuntajeRamo(**(_minimo_puntaje() | FUENTE_COMPLETA | {"periodo": malo}))


# --------------------------------------------------------------------------
# El contrato exporta
# --------------------------------------------------------------------------


def test_el_contrato_exporta_los_cuatro_modelos_en_un_solo_bundle() -> None:
    from core.schemas.contrato import MODELOS, bundle

    contrato = bundle()
    assert set(contrato["modelos"]) == {m.__name__ for m in MODELOS}
    assert "GraphData" in contrato["$defs"]
    for nombre in ("Permiso", "Seguro", "Corredor", "PuntajeRamo"):
        assert nombre in contrato["$defs"], nombre
        requeridos = contrato["$defs"][nombre]["required"]
        assert {"fuente_url", "as_of", "verificacion"} <= set(requeridos), nombre


# --------------------------------------------------------------------------
# Rubro: las areas de la web y los sub-rubros con normativa
# --------------------------------------------------------------------------

# Los ids que apps/web/data/normativa.js usa en la grilla del primer paso,
# en su orden. Si este test se cae, el contrato y la web volvieron a tener
# dos vocabularios, que es justo lo que el cambio vino a eliminar.
IDS_DE_LA_GRILLA_WEB = (
    "transporte",
    "construccion",
    "comercio",
    "gastronomia",
    "agro",
    "pesca",
    "manufactura",
    "turismo",
    "servicios",
    "salud",
    "otro",
)


def test_las_areas_del_contrato_son_las_de_la_grilla_de_la_web() -> None:
    assert tuple(a.value for a in AREAS) == IDS_DE_LA_GRILLA_WEB


def test_los_cuatro_arquetipos_de_j2_existen_en_el_enum() -> None:
    """Food truck, comida desde la casa, fletes y drones: el alcance del issue #12."""
    assert len(ARQUETIPOS_J2) == 4
    assert all(isinstance(r, Rubro) for r in ARQUETIPOS_J2)


@pytest.mark.parametrize(
    ("sub", "area"),
    [
        (Rubro.GASTRONOMIA_FOOD_TRUCK, Rubro.GASTRONOMIA),
        (Rubro.GASTRONOMIA_DOMICILIO, Rubro.GASTRONOMIA),
        (Rubro.LOGISTICA_TERRESTRE, Rubro.TRANSPORTE),
        (Rubro.LOGISTICA_DRONES, Rubro.TRANSPORTE),
        (Rubro.LOGISTICA_MARITIMA, Rubro.TRANSPORTE),
    ],
)
def test_cada_sub_rubro_cuelga_de_un_area_de_la_grilla(sub: Rubro, area: Rubro) -> None:
    assert sub.area is area
    assert area in AREAS


def test_un_area_es_su_propia_area() -> None:
    """Para que la interfaz pueda llamar .area sin preguntar de que nivel es."""
    for area in AREAS:
        assert area.area is area


def test_transversal_no_cuelga_de_ningun_area() -> None:
    """
    Lo transversal aplica a cualquier negocio. Si colgara de un area, los
    papeles comunes apareceran solo en esa, que es exactamente el bug que
    el perchero evita.
    """
    assert Rubro.TRANSVERSAL not in AREAS
    assert Rubro.TRANSVERSAL not in AREA_DE_RUBRO
    assert Rubro.TRANSVERSAL.area is Rubro.TRANSVERSAL


def test_cada_sub_rubro_tiene_area_declarada() -> None:
    """Un valor nuevo que no sea area ni transversal tiene que declarar la suya."""
    for rubro in Rubro:
        if rubro in AREAS or rubro is Rubro.TRANSVERSAL:
            continue
        assert rubro in AREA_DE_RUBRO, f"{rubro.value} no declara su area en AREA_DE_RUBRO"
        assert AREA_DE_RUBRO[rubro] in AREAS


# --------------------------------------------------------------------------
# Sancion
# --------------------------------------------------------------------------


def test_la_sancion_real_del_codigo_sanitario_valida() -> None:
    """Art. 174 del Codigo Sanitario: 0,1 a 1.000 UTM, mas clausura. [texto leido]"""
    sancion = Sancion(
        descripcion="Multa, clausura del establecimiento y decomiso de los alimentos",
        norma=Norma(nombre="Código Sanitario", articulo="art. 174", url="https://iura.cl/csan/174"),
        monto_min_utm=0.1,
        monto_max_utm=1000,
        incluye_clausura=True,
    )
    assert sancion.incluye_clausura


def test_una_sancion_con_el_rango_al_reves_no_valida() -> None:
    with pytest.raises(ValidationError, match="no puede ser mayor"):
        Sancion(descripcion="Multa", monto_min_utm=1000, monto_max_utm=1)


def test_la_sancion_puede_no_tener_monto_en_utm() -> None:
    """El Codigo Aeronautico la fija en ingresos minimos mensuales, no en UTM."""
    sancion = Sancion(
        descripcion="Multa y cancelación definitiva de licencias",
        monto_descripcion="5 a 500 ingresos mínimos mensuales",
    )
    assert sancion.monto_min_utm is None


# --------------------------------------------------------------------------
# extra="forbid": un typo en el YAML tiene que fallar, no perderse
# --------------------------------------------------------------------------


@pytest.mark.parametrize(
    ("modelo", "minimo"),
    [(Permiso, _minimo_permiso), (Seguro, _minimo_seguro)],
    ids=["Permiso", "Seguro"],
)
def test_un_campo_que_no_existe_no_entra_en_silencio(modelo: type, minimo: object) -> None:
    """
    Antes un `sancion_utm:` mal escrito en el YAML se ignoraba y la fila
    quedaba sin sancion sin que nadie se enterara. Ahora revienta.
    """
    with pytest.raises(ValidationError, match="Extra inputs|extra_forbidden"):
        modelo(**(minimo() | FUENTE_COMPLETA | {"campo_que_no_existe": 1}))
