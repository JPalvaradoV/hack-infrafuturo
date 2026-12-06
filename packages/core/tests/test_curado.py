"""
La base curada tiene que cumplir sus propias reglas, fila por fila.

El issue #12 dice "listo cuando los dos YAML cubren los 4 rubros y cada fila
tiene norma y URL verificables". Esto es lo que verifica esa frase, y lo hace
recorriendo **todas** las filas, no una muestra: si manana alguien agrega un
permiso sin articulo o promueve un `no_confirmado` a obligacion, el test cae.

Las reglas que se hacen cumplir aqui son las dos de docs/ESTADO.md:
1. Todo dato lleva fuente_url, as_of y verificacion, y la norma es citable.
2. Lo que no esta confirmado nunca se presenta como exigencia.
"""

from __future__ import annotations

from datetime import date

import pytest
from core.curado import (
    cargar_permisos,
    cargar_seguros,
    permisos_de,
    ramos_cmf_de,
    seguros_de,
    tiene_guia_completa,
)
from core.schemas import AREAS, ARQUETIPOS_J2, Obligatoriedad, Permiso, Rubro, Seguro, Verificacion

# Fecha de investigacion de inv-4. Toda la base sale de ese informe, asi que
# ninguna fila puede decir que se consulto antes.
AS_OF_INV4 = date(2026, 12, 5)

PERMISOS = cargar_permisos()
SEGUROS = cargar_seguros()

IDS_PERMISOS = [p.codigo for p in PERMISOS]
IDS_SEGUROS = [s.codigo for s in SEGUROS]


# --------------------------------------------------------------------------
# Que la base carga y cubre lo que el issue pide
# --------------------------------------------------------------------------


def test_los_dos_yaml_cargan_y_validan_contra_el_contrato() -> None:
    """Si una fila no valida, revienta al importar este modulo, no en la demo."""
    assert PERMISOS and SEGUROS
    assert all(isinstance(p, Permiso) for p in PERMISOS)
    assert all(isinstance(s, Seguro) for s in SEGUROS)


@pytest.mark.parametrize("rubro", ARQUETIPOS_J2, ids=lambda r: r.value)
def test_los_cuatro_arquetipos_tienen_permisos_y_seguros_propios(rubro: Rubro) -> None:
    """El alcance congelado del issue #12: los cuatro, con normativa propia."""
    assert permisos_de(rubro, incluir_transversales=False), f"{rubro.value} sin permisos propios"
    assert seguros_de(rubro, incluir_transversales=False), f"{rubro.value} sin seguros propios"
    assert tiene_guia_completa(rubro)


def test_hay_tramites_transversales_y_valen_para_cualquier_rubro() -> None:
    transversales = [p for p in PERMISOS if p.rubro is Rubro.TRANSVERSAL]
    assert transversales, "la seccion 0 de inv-4 tiene que estar transcrita"
    for area in AREAS:
        codigos = {p.codigo for p in permisos_de(area)}
        assert {t.codigo for t in transversales} <= codigos, area.value


def test_los_codigos_no_se_repiten() -> None:
    """El codigo es la vuelta a la fila del informe: dos filas iguales lo rompen."""
    assert len(IDS_PERMISOS) == len(set(IDS_PERMISOS))
    assert len(IDS_SEGUROS) == len(set(IDS_SEGUROS))


# --------------------------------------------------------------------------
# Regla 1: norma citable, fuente y fecha en cada fila
# --------------------------------------------------------------------------


@pytest.mark.parametrize("permiso", PERMISOS, ids=IDS_PERMISOS)
def test_cada_permiso_confirmado_cita_norma_con_articulo_y_url(permiso: Permiso) -> None:
    """
    Lo confirmado tiene que ser citable. Lo `no_confirmado` queda exento a
    proposito: si no encontramos la norma, exigirle la URL nos empujaria a
    inventarla, que es justo lo que no se hace.
    """
    if permiso.verificacion is Verificacion.NO_CONFIRMADO:
        return
    assert permiso.norma.nombre.strip(), permiso.codigo
    assert permiso.norma.articulo.strip(), f"{permiso.codigo} no cita articulo"
    assert permiso.norma.url is not None, f"{permiso.codigo} no trae URL de la norma"


@pytest.mark.parametrize("permiso", PERMISOS, ids=IDS_PERMISOS)
def test_cada_permiso_declara_organismo_y_fuente_del_dia_del_informe(permiso: Permiso) -> None:
    assert permiso.organismo.strip(), permiso.codigo
    assert str(permiso.fuente_url).startswith("http"), permiso.codigo
    assert permiso.as_of == AS_OF_INV4, f"{permiso.codigo}: la base sale de inv-4"


@pytest.mark.parametrize("seguro", SEGUROS, ids=IDS_SEGUROS)
def test_cada_seguro_explica_que_cubre_y_de_donde_salio(seguro: Seguro) -> None:
    assert seguro.cubre.strip(), seguro.codigo
    assert str(seguro.fuente_url).startswith("http"), seguro.codigo
    assert seguro.as_of == AS_OF_INV4, f"{seguro.codigo}: la base sale de inv-4"


@pytest.mark.parametrize("seguro", SEGUROS, ids=IDS_SEGUROS)
def test_cada_seguro_obligatorio_cita_la_norma_con_url(seguro: Seguro) -> None:
    """
    El contrato ya exige norma para lo obligatorio. Aca se exige **la URL**:
    "la ley lo exige" sin link es lo que no podemos decirle a una pyme.
    """
    if seguro.obligatoriedad is not Obligatoriedad.OBLIGATORIO:
        return
    assert seguro.norma is not None, seguro.codigo
    assert seguro.norma.url is not None, f"{seguro.codigo} se declara obligatorio sin URL"


# --------------------------------------------------------------------------
# Regla 2: lo no confirmado nunca se presenta como exigencia
# --------------------------------------------------------------------------


@pytest.mark.parametrize("seguro", SEGUROS, ids=IDS_SEGUROS)
def test_ningun_seguro_no_confirmado_se_declara_obligatorio(seguro: Seguro) -> None:
    if seguro.verificacion is Verificacion.NO_CONFIRMADO:
        assert seguro.obligatoriedad is not Obligatoriedad.OBLIGATORIO, seguro.codigo


@pytest.mark.parametrize("permiso", PERMISOS, ids=IDS_PERMISOS)
def test_lo_no_confirmado_dice_en_notas_que_no_esta_confirmado(permiso: Permiso) -> None:
    """
    Una fila `no_confirmado` sin explicacion obliga a la interfaz a inventar
    el matiz. El matiz va en el dato, que es donde esta la fuente.
    """
    if permiso.verificacion is not Verificacion.NO_CONFIRMADO:
        return
    assert "no confirmado" in permiso.notas.lower(), permiso.codigo


def test_los_pendientes_de_la_seccion_f_quedaron_marcados() -> None:
    """
    inv-4 cierra con 12 cosas que no se pudieron confirmar. Las que tocan a
    una fila tienen que quedar dichas en esa fila, no solo en el informe.
    """
    notas = " ".join(p.notas.lower() for p in PERMISOS)
    for pendiente in ("seccion f", "no se confirmo", "no se verific"):
        assert pendiente in notas, pendiente


# --------------------------------------------------------------------------
# Lo que NO esta: las areas sin normativa propia
# --------------------------------------------------------------------------

AREAS_SIN_GUIA = tuple(a for a in AREAS if not tiene_guia_completa(a))


def test_las_areas_sin_normativa_propia_no_mienten() -> None:
    """
    Siete de las once areas no tienen guia, y eso es correcto: se amplio la
    cobertura de datos, no la de normativa. Lo que no puede pasar es que una
    de ellas aparezca con permisos propios sin que nadie haya leido la norma.
    """
    assert AREAS_SIN_GUIA, "si todas tuvieran guia, alguien agrego normativa sin informe"
    for area in AREAS_SIN_GUIA:
        assert not permisos_de(area, incluir_transversales=False), area.value


@pytest.mark.parametrize("area", AREAS_SIN_GUIA, ids=lambda r: r.value)
def test_un_area_sin_guia_igual_recibe_los_papeles_comunes(area: Rubro) -> None:
    """Sin guia propia no es sin nada: los transversales valen para todos."""
    assert permisos_de(area), area.value
    assert not tiene_guia_completa(area)


# --------------------------------------------------------------------------
# La bisagra con el puntaje de corredores (J3)
# --------------------------------------------------------------------------


def test_el_rubro_de_la_demo_puntea_por_el_ramo_17() -> None:
    """
    El fletero de Temuco se deriva por carga terrestre, ramo 17. Si este test
    cae, la demo recomienda al corredor por el ramo equivocado.
    """
    assert 17 in ramos_cmf_de(Rubro.LOGISTICA_TERRESTRE)
    carga = next(s for s in seguros_de(Rubro.LOGISTICA_TERRESTRE) if s.codigo == "C-carga")
    assert carga.ramos_cmf == [17]
    assert not carga.ramos_son_proxy, "el ramo 17 es directo, no un proxy"


@pytest.mark.parametrize("seguro", SEGUROS, ids=IDS_SEGUROS)
def test_un_seguro_sin_ramos_no_se_marca_como_proxy(seguro: Seguro) -> None:
    """Marcar como proxy una lista vacia confundiria a la interfaz."""
    if not seguro.ramos_cmf:
        assert not seguro.ramos_son_proxy, seguro.codigo


@pytest.mark.parametrize("seguro", SEGUROS, ids=IDS_SEGUROS)
def test_los_ramos_proxy_explican_por_que_lo_son(seguro: Seguro) -> None:
    """
    Si punteamos al corredor por un ramo que no es el del seguro, la razon
    tiene que viajar con el dato: la interfaz tiene que poder decirlo.
    """
    if seguro.ramos_son_proxy:
        assert "proxy" in seguro.notas.lower(), seguro.codigo


@pytest.mark.parametrize("seguro", SEGUROS, ids=IDS_SEGUROS)
def test_los_ramos_son_codigos_cmf_plausibles(seguro: Seguro) -> None:
    """Los ramos del catalogo CMF que usa el proyecto van de 1 a 210."""
    for ramo in seguro.ramos_cmf:
        assert 1 <= ramo <= 210, f"{seguro.codigo}: ramo {ramo}"


def test_los_drones_marcan_su_ramo_como_proxy() -> None:
    """
    inv-9 §9.1: no hay ramo "drones" en el catalogo CMF y el 12 mezcla
    aviacion tripulada. Es el proxy mas debil de la base y tiene que decirlo.
    """
    for seguro in seguros_de(Rubro.LOGISTICA_DRONES, incluir_transversales=False):
        if 12 in seguro.ramos_cmf:
            assert seguro.ramos_son_proxy, seguro.codigo


# --------------------------------------------------------------------------
# Lo que no se puede decir frente al jurado (docs/ESTADO.md)
# --------------------------------------------------------------------------


def test_las_garantias_citan_el_ds_661_y_no_el_ds_250() -> None:
    """
    El DS 250/2004 esta derogado por el DS 661/2024 y citarlo es verificable en
    30 segundos. Lo que se prohibe es **citarlo como norma aplicable**: la nota
    de T-garantia si lo nombra, para advertir que no rige, y eso es lo que
    queremos que diga.
    """
    garantia = next(s for s in SEGUROS if s.codigo == "T-garantia")
    assert garantia.norma is not None
    assert "661" in garantia.norma.nombre

    for seguro in SEGUROS:
        if seguro.norma is not None:
            assert "250" not in seguro.norma.nombre, seguro.codigo
    for permiso in PERMISOS:
        assert "DS 250" not in permiso.norma.nombre, permiso.codigo


def test_el_soap_dice_que_no_cubre_danos_materiales() -> None:
    """
    Es el malentendido mas caro del rubro de la demo, y explicar el hueco de
    cobertura es la mitad del producto.
    """
    for seguro in SEGUROS:
        if "SOAP" in seguro.nombre:
            assert "materiales" in seguro.no_cubre, seguro.codigo


def test_el_delivery_con_drones_queda_explicado_como_no_viable_hoy() -> None:
    """El semaforo rojo: la DAN 151 Ed. 3 prohibe descargar objetos sin permiso."""
    descarga = next(p for p in PERMISOS if p.codigo == "D5")
    assert descarga.verificacion is Verificacion.TEXTO_LEIDO
    assert "no es viable" in descarga.notas.lower()


def test_no_hay_registro_nacional_de_transporte_de_carga() -> None:
    """
    El hallazgo que sorprende y que hay que contar bien: para fletar basta el
    inicio de actividades.
    """
    giro = next(p for p in PERMISOS if p.codigo == "C1")
    assert "no existe un registro nacional" in giro.notas.lower()


# --------------------------------------------------------------------------
# Senal territorial
# --------------------------------------------------------------------------


def test_hay_permisos_que_cambian_por_comuna_y_estan_marcados() -> None:
    """
    El eje del proyecto es territorial: si nada estuviera marcado, la
    interfaz daria datos nacionales como si fueran locales.
    """
    por_comuna = [p.codigo for p in PERMISOS if p.varia_por_comuna]
    assert por_comuna
    assert "T4" in por_comuna, "la patente municipal varia por comuna"
    assert "A3" in por_comuna, "el permiso de BNUP se pide en cada comuna"


def test_la_clausura_esta_marcada_donde_la_norma_la_permite() -> None:
    """
    Para una pyme la clausura pesa mas que la multa. La demo abre con seis
    dias de clausura, asi que el dato tiene que estar en la base.
    """
    con_clausura = [p.codigo for p in PERMISOS if p.sancion and p.sancion.incluye_clausura]
    assert "T3" in con_clausura, "el art. 97 N°10 es el unico con clausura"
    assert "B4" in con_clausura, "operar sin autorizacion sanitaria permite clausurar"
