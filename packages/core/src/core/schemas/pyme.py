"""
Contrato de datos del pivote — permisos, seguros y corredores para la pyme.

Complementa `licitacion.py`. Mientras ese archivo describe *lo que el Estado
compra*, este describe *lo que una pyme necesita para operar legalmente*: que
permisos le exige la ley, que seguros debe o deberia tomar, y a que corredor
conviene derivarla.

REGLA DE EQUIPO: para cambiar algo de este archivo, avisar al otro humano
antes. Todo lo demas depende de estos tipos.

Dos reglas no negociables, y las dos son defensas contra el riesgo numero uno
del proyecto, que es afirmar un requisito legal equivocado:

1. **Todo dato trae fuente, fecha y nivel de verificacion.** `ConFuente` deja
   los tres campos obligatorios, sin default. Si falta uno, el modelo no
   valida. La interfaz tiene que poder decir "no confirmado" en vez de
   afirmar algo falso.
2. **El pago del corredor no altera su puntaje.** Ver `PuntajeRamo`.

Alcance: la plataforma cubre las once areas de la grilla, pero la normativa
verificada cubre solo los cuatro arquetipos de J2 (food truck, comida desde la
casa, fletes y drones). Son dos cosas distintas y el contrato las separa:
`Rubro` tiene los catorce valores, `data/curated/` tiene cuatro. Un area sin
filas curadas sale como "guia detallada en preparacion", nunca como "no
necesitas permisos". Ver docs/ESTADO.md y docs/DECISION-PIVOTE.md.
"""

from __future__ import annotations

import math
from enum import IntEnum, StrEnum
from typing import Annotated

from pydantic import (
    BaseModel,
    BeforeValidator,
    ConfigDict,
    Field,
    HttpUrl,
    field_validator,
    model_validator,
)

from core.schemas.licitacion import Fecha

# --------------------------------------------------------------------------
# Fuente, fecha y verificacion
# --------------------------------------------------------------------------


class Verificacion(StrEnum):
    """
    Que tan firme es el dato. Hereda la convencion de evidencia de las
    investigaciones del pivote (docs/investigacion-pivote/).

    La interfaz **tiene que mostrar la diferencia**. Un `no_confirmado`
    presentado como requisito legal es exactamente el error que nos hunde.
    """

    TEXTO_LEIDO = "texto_leido"
    """Abrimos la norma o el registro y leimos el texto. Equivale a [CONFIRMADO]."""

    SECUNDARIA = "secundaria"
    """Lo dice un tercero confiable (dictamen resumido, prensa, ficha de tramite),
    sin que hayamos leido la norma original. Equivale a [SECUNDARIA] / [T]."""

    NO_CONFIRMADO = "no_confirmado"
    """Lo buscamos y no pudimos confirmarlo en la fuente primaria. Se muestra
    con la etiqueta a la vista y nunca como obligacion."""


class ConFuente(BaseModel):
    """
    Base de los cuatro modelos del pivote: nadie entra al contrato sin decir
    de donde salio, cuando y con que nivel de verificacion.

    Los tres campos son obligatorios a proposito, sin default. Olvidarlos
    falla ruidosamente al validar, que es mucho mejor que pasar inadvertido.
    """

    fuente_url: HttpUrl = Field(description="URL exacta de donde salio el dato")
    as_of: Fecha = Field(description="Fecha de consulta de la fuente (ISO 8601)")
    verificacion: Verificacion = Field(description="Que tan firme es el dato. Ver Verificacion")

    @field_validator("as_of")
    @classmethod
    def _as_of_no_puede_ser_nulo(cls, v: object) -> object:
        if v is None:
            raise ValueError("as_of es obligatorio: todo dato lleva fecha de consulta")
        return v


class Norma(BaseModel):
    """La norma que respalda un permiso o un seguro, con articulo citable."""

    nombre: str = Field(description="Ej: 'Codigo Tributario', 'Ley 18.490', 'DS 977/1996 MINSAL'")
    articulo: str = Field("", description="Ej: 'art. 97 N°17', 'art. 152 quinquies F letra c)'")
    url: HttpUrl | None = Field(None, description="Texto de la norma, si lo tenemos")


class Sancion(BaseModel):
    """
    Que te pasa si no lo tienes. El issue #12 la pide fila por fila, y es
    media demo: el fletero de Temuco no llega por curiosidad regulatoria,
    llega porque le costo $2,4 millones y seis dias de clausura.

    Los montos van en UTM porque asi los escriben las normas chilenas
    (Codigo Sanitario art. 174: 0,1 a 1.000 UTM). Convertir a pesos aca seria
    congelar el valor de la UTM dentro del dato; lo convierte la interfaz, con
    el valor del mes a la vista.
    """

    descripcion: str = Field(description="En una linea legible. Ej: 'multa y clausura del local'")
    norma: Norma | None = Field(None, description="La norma que fija la sancion, si la leimos")

    monto_min_utm: float | None = Field(None, ge=0, description="Piso del rango en UTM")
    monto_max_utm: float | None = Field(None, ge=0, description="Techo del rango en UTM")
    monto_descripcion: str = Field(
        "",
        description="Para lo que no es UTM. Ej: '5 a 500 ingresos minimos mensuales', "
        "'decomiso de la mercaderia'",
    )

    incluye_clausura: bool = Field(
        False,
        description="True si la sancion puede cerrar el negocio. Se separa del monto "
        "porque para una pyme la clausura pesa mas que la multa: seis dias sin "
        "operar no se recuperan",
    )

    @model_validator(mode="after")
    def _el_rango_tiene_que_ir_en_orden(self) -> Sancion:
        if (
            self.monto_min_utm is not None
            and self.monto_max_utm is not None
            and self.monto_min_utm > self.monto_max_utm
        ):
            raise ValueError(
                f"el minimo ({self.monto_min_utm}) no puede ser mayor que el "
                f"maximo ({self.monto_max_utm})"
            )
        return self


class Rubro(StrEnum):
    """
    Rubro de la pyme, en dos niveles.

    **Nivel 1 - las areas de la grilla.** Son las once opciones que la web
    muestra como primer paso (`apps/web/data/normativa.js`). Antes el contrato
    tenia tres valores de logistica y la web sus propios ids: dos vocabularios
    para la misma cosa, y alguien iba a traducir mal entre ellos. Ahora el id
    del contrato y el de la web son el mismo string.

    **Nivel 2 - los sub-rubros con normativa propia.** Un area es demasiado
    gruesa para colgarle permisos: el food truck y la cocina en la casa son
    los dos gastronomia, pero no comparten ni un tramite. Los sub-rubros son
    los arquetipos que de verdad tienen base curada (los cuatro de J2), y
    `AREA_DE_RUBRO` dice a que area pertenece cada uno.

    **`TRANSVERSAL` no es un rubro**, es el perchero de lo que aplica a
    cualquier negocio: inicio de actividades, boletas, patente municipal. Se
    guarda una sola vez y la interfaz lo suma a lo que muestre. Duplicar esas
    filas en cada rubro era garantizar que se desincronizaran.

    Agregar un valor aca **no agrega normativa**. Un area sin filas en
    `data/curated/` sale como "guia detallada en preparacion", que es la
    verdad. Ver la regla 1 de docs/ESTADO.md.
    """

    # Nivel 1: las areas de la grilla de la web.
    TRANSPORTE = "transporte"
    CONSTRUCCION = "construccion"
    COMERCIO = "comercio"
    GASTRONOMIA = "gastronomia"
    AGRO = "agro"
    PESCA = "pesca"
    MANUFACTURA = "manufactura"
    TURISMO = "turismo"
    SERVICIOS = "servicios"
    SALUD = "salud"
    OTRO = "otro"

    # Nivel 2: sub-rubros con normativa verificada propia.
    LOGISTICA_TERRESTRE = "logistica_terrestre"
    LOGISTICA_DRONES = "logistica_drones"
    LOGISTICA_MARITIMA = "logistica_maritima"
    GASTRONOMIA_FOOD_TRUCK = "gastronomia_food_truck"
    GASTRONOMIA_DOMICILIO = "gastronomia_domicilio"

    # Lo que aplica a cualquier negocio. Ver el docstring.
    TRANSVERSAL = "transversal"

    @property
    def area(self) -> Rubro:
        """El area de la grilla a la que pertenece. Un area se devuelve sola."""
        return AREA_DE_RUBRO.get(self, self)


# Sub-rubro -> area de la grilla. Solo los sub-rubros entran: un area no
# necesita mapeo, y `Rubro.area` la devuelve tal cual.
#
# TRANSVERSAL queda fuera a proposito. No pertenece a ninguna area porque
# pertenece a todas, y meterlo aca lo haria aparecer bajo un area sola.
AREA_DE_RUBRO: dict[Rubro, Rubro] = {
    Rubro.LOGISTICA_TERRESTRE: Rubro.TRANSPORTE,
    Rubro.LOGISTICA_DRONES: Rubro.TRANSPORTE,
    Rubro.LOGISTICA_MARITIMA: Rubro.TRANSPORTE,
    Rubro.GASTRONOMIA_FOOD_TRUCK: Rubro.GASTRONOMIA,
    Rubro.GASTRONOMIA_DOMICILIO: Rubro.GASTRONOMIA,
}

# Las once areas, en el orden en que la web las muestra.
AREAS: tuple[Rubro, ...] = (
    Rubro.TRANSPORTE,
    Rubro.CONSTRUCCION,
    Rubro.COMERCIO,
    Rubro.GASTRONOMIA,
    Rubro.AGRO,
    Rubro.PESCA,
    Rubro.MANUFACTURA,
    Rubro.TURISMO,
    Rubro.SERVICIOS,
    Rubro.SALUD,
    Rubro.OTRO,
)

# Los cuatro arquetipos del alcance congelado de J2 (issue #12), que son los
# unicos con permisos y seguros verificados fila por fila en inv-4.
ARQUETIPOS_J2: tuple[Rubro, ...] = (
    Rubro.GASTRONOMIA_FOOD_TRUCK,
    Rubro.GASTRONOMIA_DOMICILIO,
    Rubro.LOGISTICA_TERRESTRE,
    Rubro.LOGISTICA_DRONES,
)


# --------------------------------------------------------------------------
# Territorio
# --------------------------------------------------------------------------


class Region(IntEnum):
    """
    Region por **codigo numerico**, no por nombre.

    El CSV de la CMF (data/curated/corredores_pj_ramos_202512.csv) entrega la
    region como numero: `9`, no `'La Araucania'`. Un enum de nombres no calzaria
    con la fuente. Son los codigos estandar de 1 a 16.

    Ojo, verificado en inv-9: hay fichas con region y comuna inconsistentes
    (region 7 con comuna Providencia) y una sin region. El contrato no lo
    arregla; lo arregla la curaduria de J2.
    """

    TARAPACA = 1
    ANTOFAGASTA = 2
    ATACAMA = 3
    COQUIMBO = 4
    VALPARAISO = 5
    OHIGGINS = 6
    MAULE = 7
    BIOBIO = 8
    ARAUCANIA = 9
    LOS_LAGOS = 10
    AYSEN = 11
    MAGALLANES = 12
    METROPOLITANA = 13
    LOS_RIOS = 14
    ARICA_Y_PARINACOTA = 15
    NUBLE = 16

    @property
    def nombre(self) -> str:
        """Nombre para mostrar, con tildes. El codigo es el dato; esto es presentacion."""
        return NOMBRES_REGION[self]


NOMBRES_REGION: dict[Region, str] = {
    Region.TARAPACA: "Tarapacá",
    Region.ANTOFAGASTA: "Antofagasta",
    Region.ATACAMA: "Atacama",
    Region.COQUIMBO: "Coquimbo",
    Region.VALPARAISO: "Valparaíso",
    Region.OHIGGINS: "O'Higgins",
    Region.MAULE: "Maule",
    Region.BIOBIO: "Biobío",
    Region.ARAUCANIA: "La Araucanía",
    Region.LOS_LAGOS: "Los Lagos",
    Region.AYSEN: "Aysén",
    Region.MAGALLANES: "Magallanes",
    Region.METROPOLITANA: "Metropolitana de Santiago",
    Region.LOS_RIOS: "Los Ríos",
    Region.ARICA_Y_PARINACOTA: "Arica y Parinacota",
    Region.NUBLE: "Ñuble",
}


def _comuna_cruda(v: object) -> object:
    """
    Normaliza solo espacios y mayusculas. **No corrige la ortografia.**

    La CMF escribe las comunas sucias y truncadas: 'ANGO' por Angol, 'NUNOA'
    sin tilde, 'MAIPU' sin tilde. Inventar la correccion aca seria adivinar
    sobre un dato territorial, y el eje del proyecto es justamente el
    territorio. El mapeo a comuna oficial es trabajo explicito de J2, con su
    propia tabla y su propia fuente.
    """
    if isinstance(v, str):
        return " ".join(v.split()).upper()
    return v


Comuna = Annotated[str, BeforeValidator(_comuna_cruda)]


# --------------------------------------------------------------------------
# Permiso
# --------------------------------------------------------------------------


class Permiso(ConFuente):
    """
    Un permiso, habilitacion o tramite que la ley exige para operar en un rubro.

    Ejemplo real (inv-6, [CONFIRMADO]): la autorizacion sanitaria del vehiculo
    que transporta alimentos, que da la SEREMI de Salud del domicilio del
    propietario, art. 68 del DS 977/1996 MINSAL, vigencia de 3 anos.
    """

    model_config = ConfigDict(extra="forbid")

    codigo: str = Field(
        description="Id de la fila en el informe de origen, para poder volver a "
        "ella. Ej: 'A1' es el food truck en inv-4, 'T1' un tramite transversal"
    )
    rubro: Rubro
    nombre: str = Field(description="Ej: 'Autorización sanitaria del vehículo'")
    organismo: str = Field(description="Quien lo otorga. Ej: 'SEREMI de Salud', 'SII'")
    norma: Norma = Field(description="La norma que lo exige, con articulo")

    costo_clp: int | None = Field(None, ge=0, description="Costo en pesos, si es un monto fijo")
    costo_uf: float | None = Field(None, ge=0, description="Costo en UF, si esta fijado en UF")
    costo_descripcion: str = Field(
        "",
        description="Para lo que no es un numero: 'gratuito', 'depende del avalúo'. "
        "Obligatorio si no hay costo_clp ni costo_uf",
    )

    plazo_dias: int | None = Field(
        None, ge=0, description="Dias habiles estimados para obtenerlo; None si no esta publicado"
    )
    vigencia_meses: int | None = Field(
        None, ge=0, description="Meses de vigencia; None si es indefinida o no esta publicada"
    )
    vigencia_descripcion: str = Field(
        "", description="Ej: 'indefinida mientras no cambie el giro', 'se renueva en marzo'"
    )

    varia_por_comuna: bool = Field(
        description="True si el costo, el plazo o el tramite cambian segun la comuna. "
        "Es la senal territorial del modelo: obliga a la interfaz a no dar un "
        "dato nacional como si fuera local"
    )

    sancion: Sancion | None = Field(None, description="Que pasa si no lo tienes. Ver Sancion")
    notas: str = Field(
        "",
        description="Lo que la pyme necesita saber y no cabe en los otros campos: "
        "el matiz, la excepcion, o que parte del dato quedo sin confirmar. Aca va "
        "lo que de otro modo se afirmaria de mas",
    )

    @model_validator(mode="after")
    def _el_costo_tiene_que_decir_algo(self) -> Permiso:
        if self.costo_clp is None and self.costo_uf is None and not self.costo_descripcion.strip():
            raise ValueError(
                "el costo tiene que estar: costo_clp, costo_uf o costo_descripcion "
                "(usa 'no publicado' si de verdad no esta)"
            )
        return self


# --------------------------------------------------------------------------
# Seguro
# --------------------------------------------------------------------------


class Obligatoriedad(StrEnum):
    """Si la ley lo exige, si solo lo recomendamos, o si no pudimos determinarlo."""

    OBLIGATORIO = "obligatorio"
    RECOMENDADO = "recomendado"
    NO_DETERMINADO = "no_determinado"
    """Encontramos la mencion pero no la obligacion en el texto publicado.
    Va siempre con verificacion=no_confirmado. Nunca se muestra como exigencia."""


class Seguro(ConFuente):
    """
    Un seguro que la pyme del rubro debe o deberia tomar.

    Ejemplo real (inv-6, [CONFIRMADO]): el seguro de danos de los bienes
    personales del trabajador de plataforma, cobertura minima de 50 UF,
    art. 152 quinquies F letra c) del Codigo del Trabajo.

    `ramos_cmf` es la bisagra con `PuntajeRamo`: conecta "este seguro" con
    "quien de verdad intermedia este ramo". El mapeo de inv-9 §9.1 tiene
    proxies imperfectos (RC del transportista usa el ramo 15, drones el 12) y
    la interfaz tiene que decirlo.
    """

    model_config = ConfigDict(extra="forbid")

    codigo: str = Field(
        description="Id estable del seguro dentro del rubro, para que la interfaz "
        "pueda referenciarlo. Ej: 'A-soap', 'C-carga'"
    )
    rubro: Rubro
    nombre: str = Field(description="Ej: 'SOAP', 'Seguro de carga y mercadería en tránsito'")
    obligatoriedad: Obligatoriedad
    cubre: str = Field(description="Que cubre, en una linea legible para la pyme")
    no_cubre: str = Field(
        "",
        description="El hueco de cobertura, cuando lo conocemos. Ej: el SOAP cubre "
        "personas, no la carga ni los danos materiales. Explicar el hueco es "
        "la mitad del producto",
    )
    norma: Norma | None = Field(None, description="La norma que lo exige; None si es recomendado")

    monto_uf: float | None = Field(None, ge=0, description="Cobertura o prima fijada en UF")
    monto_clp: int | None = Field(None, ge=0, description="Cobertura o prima fijada en pesos")
    porcentaje: float | None = Field(
        None, ge=0, le=100, description="Si la norma lo fija como porcentaje"
    )
    monto_descripcion: str = Field("", description="Ej: 'lo fija la aseguradora según la carga'")

    ramos_cmf: list[int] = Field(
        default_factory=list,
        description="Codigos de ramo CMF con que se puntea al corredor para este "
        "seguro. Ver inv-9 §9.1. Ej: [17] para carga terrestre",
    )
    ramos_son_proxy: bool = Field(
        False,
        description="True cuando el ramo no corresponde al seguro y se usa como "
        "aproximacion. Verificado en inv-9 §9.1: la RC del transportista usa el "
        "ramo 15 y los drones el 12, que mezcla aviacion tripulada. **La interfaz "
        "tiene que decirlo**, porque si no estamos puntuando a un corredor por un "
        "ramo que no es el del seguro que le vamos a derivar",
    )
    notas: str = Field(
        "",
        description="El matiz que la pyme necesita. Ej: que la poliza de hogar "
        "puede excluir el uso comercial de la vivienda",
    )

    @model_validator(mode="after")
    def _lo_obligatorio_necesita_norma(self) -> Seguro:
        if self.obligatoriedad is Obligatoriedad.OBLIGATORIO and self.norma is None:
            raise ValueError(
                "un seguro obligatorio tiene que citar la norma que lo exige; "
                "si no la tenemos, no es obligatorio para nosotros"
            )
        if (
            self.obligatoriedad is Obligatoriedad.NO_DETERMINADO
            and self.verificacion is not Verificacion.NO_CONFIRMADO
        ):
            raise ValueError(
                "obligatoriedad=no_determinado exige verificacion=no_confirmado: "
                "si no sabemos si obliga, el dato no esta confirmado"
            )
        return self


# --------------------------------------------------------------------------
# Corredor
# --------------------------------------------------------------------------


def _rut_normalizado(v: object) -> object:
    """
    Deja el RUT como lo entrega la CMF: solo el cuerpo, sin puntos ni digito
    verificador. El CSV trae `76892710`, la ficha muestra `76.892.710-5`.
    Guardamos una sola forma para poder cruzar las dos fuentes.
    """
    if isinstance(v, str):
        cuerpo = v.strip().replace(".", "").replace(" ", "").split("-")[0]
        return cuerpo
    return v


Rut = Annotated[str, BeforeValidator(_rut_normalizado)]


class Corredor(ConFuente):
    """
    Un corredor de seguros inscrito en el registro de la CMF.

    Ejemplo real: IM&A Corredores de Seguros Limitada, RUT 76.892.710, Temuco,
    region 9, inscrita el 13/09/2007.

    Derivamos a corredores inscritos; no intermediamos ni cotizamos polizas.
    Es el encuadre del DFL 251 que nos deja operar sin estar inscritos como
    corredora. Ver docs/DECISION-PIVOTE.md.
    """

    rut: Rut = Field(description="Cuerpo del RUT sin puntos ni digito verificador. Ej: '76892710'")
    razon_social: str
    comuna: Comuna = Field(description="Como la escribe la CMF, sin corregir. Ver _comuna_cruda")
    region: Region | None = Field(
        description="Codigo de region de la casa matriz. None solo para la unica "
        "ficha de la CMF que viene sin region (verificado en inv-9). "
        "Es obligatorio pasarlo, aunque sea None"
    )
    telefono: str = Field("", description="Como lo publica la CMF, sin normalizar")

    fecha_nombramiento: Fecha = Field(
        None,
        description="Fecha del documento de nombramiento, que la CMF usa como "
        "proxy de la fecha de inscripcion. Alimenta el componente de "
        "trayectoria del puntaje",
    )
    vigencia: str = Field(
        "",
        description="Texto literal de la CMF. Ej: 'Corredor No Previs. Con "
        "Registro Vigente'. Solo separa previsional de no previsional",
    )

    suscriptor: bool = Field(
        False,
        description="Si paga la suscripcion de la plataforma. **Es solo un "
        "rotulo para la interfaz.** Vive en Corredor, lejos de PuntajeRamo, "
        "y no puede entrar al calculo del puntaje por ningun camino. "
        "Ver el invariante de PuntajeRamo",
    )


# --------------------------------------------------------------------------
# PuntajeRamo
# --------------------------------------------------------------------------

# Rubrica de referencia del puntaje, de inv-9 §9.3. Suma 100.
#
# Es una constante aparte y no campos del modelo: `PuntajeRamo.componentes` es
# un dict, asi que J3 puede ajustar la formula sin volver a tocar el contrato.
PESOS_PUNTAJE: dict[str, int] = {
    "experiencia_ramo": 30,  # percentil nacional de log(prima del ramo)
    "foco": 25,  # prima del ramo / prima total de la corredora
    "cercania_territorial": 15,  # misma region 15, contigua 7, otra 0
    "acceso_aseguradoras": 15,  # n.o de companias en el cuadro por compania
    "trayectoria": 10,  # anos inscrita + continuidad del ramo
    "conducta": 5,  # sanciones de la CMF
}

# Un componente cuyo nombre contenga uno de estos fragmentos no entra al
# puntaje. Es el invariante de integridad escrito en el codigo, no una regla
# de estilo. Ver PuntajeRamo.
FRAGMENTOS_PROHIBIDOS: frozenset[str] = frozenset(
    {
        "suscrip",
        "suscriptor",
        "pago",
        "paga",
        "plan",
        "patrocin",
        "sponsor",
        "destacad",
        "comercial",
        "premium",
        "promo",
    }
)


class PuntajeRamo(ConFuente):
    """
    Cuanto sabe un corredor de un ramo, medido con datos publicos de la CMF.

    **INVARIANTE: el pago del corredor no altera el puntaje.** El corredor
    paga por aparecer en una region y un ramo, nunca por posicion. Si alguna
    vez un campo de suscripcion entra al calculo, **es un bug**, no una
    decision de producto. Es la defensa contra la objecion mas obvia del
    jurado y esta sostenida por tres candados en este modelo:

    1. `extra="forbid"`: no se puede colar un campo nuevo tipo `suscriptor`.
    2. `componentes` rechaza cualquier clave con nombre de pago
       (`FRAGMENTOS_PROHIBIDOS`).
    3. Los componentes tienen que sumar el puntaje. Nada puede sumarse por
       fuera de lo que la interfaz muestra.

    `componentes` es lo que de verdad vende: "87 puntos" no vale nada,
    "87 porque intermedia M$305.910 en Transporte Terrestre y esta en tu
    region" es el producto. La rubrica premia explicar, no calcular.

    Ejemplo real (CMF FECU corredores PJ, CTR, periodo 202512): IM&A, RUT
    76.892.710, ramo 17 Transporte Terrestre, prima intermediada M$305.910.
    """

    model_config = ConfigDict(extra="forbid")

    corredor_rut: Rut = Field(description="Cuerpo del RUT, igual que Corredor.rut")
    ramo_codigo: int = Field(description="Codigo de ramo de la CMF. Ej: 17 = Transporte Terrestre")
    ramo_nombre: str = Field(description="Nombre del ramo tal como lo publica la CMF")

    prima_intermediada: int = Field(
        description="Prima intermediada en M$ (miles de pesos), como la publica "
        "la CMF. **Puede ser negativa**: la CMF reporta ajustes, y hay "
        "fichas con -3 en un ramo"
    )
    comision: int | None = Field(None, description="Comision del ramo en M$, si viene en el cuadro")

    puntaje: float = Field(ge=0, le=100, description="Puntaje 0-100 del corredor en este ramo")
    componentes: dict[str, float] = Field(
        description="Codigo de componente -> aporte en puntos. Tiene que sumar "
        "`puntaje`. Las claves de referencia estan en PESOS_PUNTAJE, pero el "
        "dict acepta otras para que J3 pueda ajustar la formula sin cambiar "
        "el contrato. Lo que no acepta es una clave de pago"
    )

    periodo: str = Field(
        description="Periodo del dato de la CMF, formato AAAAMM. Ej: '202512'. "
        "El dato es anual y con hasta 12 meses de rezago"
    )

    @field_validator("periodo")
    @classmethod
    def _periodo_es_aaaamm(cls, v: str) -> str:
        if len(v) != 6 or not v.isdigit() or not 1 <= int(v[4:]) <= 12:
            raise ValueError(f"periodo tiene que ser AAAAMM, llego {v!r}")
        return v

    @field_validator("componentes")
    @classmethod
    def _ningun_componente_puede_ser_un_pago(cls, v: dict[str, float]) -> dict[str, float]:
        for clave in v:
            plano = clave.strip().lower()
            if not plano:
                raise ValueError("un componente sin nombre no se puede explicar en la interfaz")
            sucio = sorted(f for f in FRAGMENTOS_PROHIBIDOS if f in plano)
            if sucio:
                raise ValueError(
                    f"el componente {clave!r} parece un pago ({', '.join(sucio)}). "
                    "El pago del corredor no altera el puntaje: si esto no es un "
                    "pago, renombralo; si lo es, es un bug"
                )
        return v

    @model_validator(mode="after")
    def _los_componentes_suman_el_puntaje(self) -> PuntajeRamo:
        if not self.componentes:
            raise ValueError(
                "un puntaje sin componentes no se puede explicar, y explicar es el producto"
            )
        for clave, valor in self.componentes.items():
            if valor < 0:
                raise ValueError(f"el componente {clave!r} no puede restar puntos ({valor})")
        total = math.fsum(self.componentes.values())
        if abs(total - self.puntaje) > 0.01:
            raise ValueError(
                f"los componentes suman {total:.2f} y el puntaje dice {self.puntaje:.2f}. "
                "Nada puede sumarse por fuera de lo que la interfaz muestra"
            )
        return self
