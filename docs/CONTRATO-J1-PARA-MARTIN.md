# J1 mergeado — el contrato cambió. Qué significa para tu trabajo

> Commit `fa70888` en `main`. 63 tests pasando.
> **Carga este archivo en tu Claude antes de seguir con M1/M4.**

## Lo primero: `docs/contrato.json` cambió de forma

Antes exportaba **solo** `GraphData` en la raíz. Ahora es un **bundle**: todos
los modelos viven bajo `$defs`.

```
Antes:  { "title": "GraphData", "properties": {...} }
Ahora:  { "title": "Contrato de datos — Hack Infra Futuro 2026",
          "$defs": { "GraphData": {...}, "Permiso": {...}, ... } }
```

Lo que estaba en la raíz ahora está en `$defs/GraphData`. Si generas tipos de
TypeScript desde este archivo, apunta a `$defs`.

**Se hizo ahora a propósito**, mientras nada lo consume. Cambiarlo después de
que M4 lo use habría sido mucho peor.

## Los 16 modelos disponibles

Nuevos del pivote: `Permiso`, `Seguro`, `Corredor`, `PuntajeRamo`, `Norma`.
Enums: `Verificacion`, `Obligatoriedad`, `Rubro`, `Region`.
Se mantienen los de licitaciones: `GraphData`, `Licitacion`, `Organismo`,
`Stats`, `Conteo`, `RedFlag`, `NivelRiesgo`.

### `Verificacion` — lo más importante para la interfaz

```
texto_leido | secundaria | no_confirmado
```

**Los tres modelos lo llevan obligatorio**, junto con `fuente_url` y `as_of`.
Es la defensa contra el riesgo #1 del proyecto: dar un requisito legal
equivocado.

**La web tiene que mostrarlo.** Un permiso con `no_confirmado` no se puede
presentar como exigencia: se muestra como "no confirmado, verifica acá" con el
link. Un dato marcado `secundaria` tampoco se afirma con la misma fuerza que uno
`texto_leido`.

Si la interfaz muestra los tres igual, perdemos la protección entera.

### `Permiso`

Obligatorios: `rubro`, `nombre`, `organismo`, `norma`, `varia_por_comuna`,
más los tres de trazabilidad.

El costo viene en **cuatro campos** —`costo_clp`, `costo_uf`,
`costo_descripcion`, y los plazos aparte— porque el mapa regulatorio mezcla
pesos, UTM, "por mil del capital" y "variable". Forzar un número único habría
inventado precisión que no existe. **Muestra `costo_descripcion` cuando los
numéricos vengan vacíos.**

`varia_por_comuna: true` es la señal de que ese permiso cambia según dónde
opere — es justo el caso del fletero que sale de una comuna y entrega en otra.

### `Seguro`

Trae `cubre` y **`no_cubre`**. Ese segundo campo es de los más útiles para el
relato: *"el SOAP no cubre daños materiales"* es exactamente lo que un fletero
no sabe.

Y trae **`ramos_cmf: array`** — es el puente entre un seguro y los ramos de la
CMF. Ahí conectas "necesitas Transporte Terrestre" con el corredor que más
intermedia ese ramo.

### `Corredor` y `PuntajeRamo`

`Corredor` tiene un campo `suscriptor: bool`. **`PuntajeRamo` no lo tiene.**

Eso no es un olvido: **el invariante quedó garantizado por estructura**. El
puntaje no puede verse afectado por el pago porque el dato del pago no existe en
el modelo que lo calcula. Si alguna vez `suscriptor` aparece dentro del cálculo,
es un bug.

`PuntajeRamo.componentes` es un **dict** (`{código: aporte}`), no seis campos
fijos. Así puedes ajustar la fórmula en J3 sin tocar el contrato ni esperar a
JP. Las claves de referencia están en `PESOS_PUNTAJE`.

**Muestra los componentes, no solo el número.** "87 puntos" no convence a nadie;
"87 porque intermedia M$305.910 en Transporte Terrestre y está en tu región"
sí. La explicación es lo que la rúbrica premia (Impacto 35%).

## Dos trampas del CSV de corredores, verificadas

`data/curated/corredores_pj_ramos_202512.csv`, 18.362 filas:

1. **`region` viene como código numérico**, no como nombre. 9 = La Araucanía,
   13 = Metropolitana, 5 = Valparaíso, 8 = Biobío. Buscar "Araucanía" como texto
   devuelve **cero**.
2. **Las comunas vienen sucias.** Aparece `ANGO` por Angol. Hay que normalizar
   antes de agrupar.

## Datos listos para la demo de Temuco

Medidos sobre el CSV real:

- La Araucanía: **32 corredoras**, **17 con ramo Transporte Terrestre**
- Comunas con corredoras: Temuco, Villarrica, Pucón, Padre Las Casas,
  Curarrehue, Angol
- La de mayor prima en Transporte Terrestre: **IM&A Corredores de Seguros**,
  Temuco, **M$305.910** — casi ocho veces la siguiente

Eso cierra el relato: fletero de Victoria a Temuco → necesita Transporte
Terrestre → acá está quién más lo trabaja en su región, con fuente CMF.

## Lo que sigue

- **J3 es tuya**, autorizada a escribirse en `packages/core` con JP revisando el
  PR. El insumo es el CSV.
- **J2** (base curada de logística) parte de `docs/investigacion-pivote/inv-6-terrestre.md`.
- **M1 y M4** ya pueden construir contra los tipos: están en `main`.

## Un detalle de GitHub

`Cierra #11` en el mensaje del commit **no cerró el issue**. GitHub solo
reconoce palabras clave en inglés: `Closes`, `Fixes`, `Resolves`. Úsalas en tus
PR o los issues quedan abiertos.
