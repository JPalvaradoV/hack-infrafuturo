# Decisión: el producto son los seguros, no las licitaciones

**Fecha:** 2026-12-06 · **Decide:** JP · **Reemplaza el rumbo de:**
`docs/DECISION-PIVOTE.md` (que sigue siendo válido para el modelo de negocio)

## Lo que se decidió

**Nos concentramos 100% en conectar pymes y startups con corredores de seguros.**
Las licitaciones dejan de ser una pata del producto.

La razón es de valor, no de esfuerzo: mostrar licitaciones públicas es
**reinventar algo que ya existe**. Mercado Público las publica, y LicitaUno,
SmarTenderAI y LicitaLAB ya las filtran, puntúan y mapean mejor que nosotros
(ver `docs/COMPETENCIA.md`). En cambio, **nadie conecta a una pyme con el
corredor que de verdad sabe de su seguro y está en su región**, porque el dato
para hacerlo no existe en ninguna parte: la CMF **puede** subdividir su registro
por ramos y no lo hace (art. 58 del DFL 251, ver `inv-9` §22). Eso lo
calculamos nosotros, y es lo único del proyecto que no se puede copiar en una
tarde.

## El flujo que se construye

**Dos lados que se alimentan entre sí.**

### La pyme

1. Se inscribe y **cuenta qué hace y dónde**, en sus palabras.
2. La página le dice **qué permisos necesita** para operar, con su norma y su
   fuente.
3. Le dice **qué seguros le sirven**, separando los que son **de vital
   importancia** para su actividad de los que son convenientes. Hoy esto es
   criterio del equipo y la web lo dice; falta que un corredor lo revise.
4. Le muestra **qué corredoras son especialistas en esos seguros** y están en su
   región, con el puntaje y sus componentes a la vista.

### La corredora

Recibe **las pymes que están buscando un seguro que ella sabe colocar**: qué
hacen, dónde están, qué seguros necesitan. Eso es lo que hoy no tiene de
ninguna fuente, y es lo que justifica que pague.

La vista de corredora que ya existe (puntaje por ramo, dónde faltan
especialistas, qué cuesta aparecer) se queda; lo que se agrega es **la demanda
real, pyme por pyme**, en vez de solo el agregado de mercado.

## Lo que esto implica, y hay que decidir antes de construir

Tres cosas que no están resueltas y que no decido solo:

1. **Hace falta guardar datos entre los dos lados.** Hoy la web **no tiene
   backend**: el perfil de la pyme vive en `localStorage` del navegador y la
   interfaz lo dice. Para que una corredora vea las pymes que se inscribieron,
   esa información tiene que salir del navegador de la pyme. Las opciones son
   un backend de verdad, o dejar la demo con pymes de ejemplo sembradas y
   decirlo. **Mi recomendación: sembrar casos y decirlo**, porque un backend a
   medias arriesga el 25% de Funcionalidad, que premia que el flujo corra de
   punta a punta.
2. **Datos personales.** Una pyme que se inscribe entrega su nombre, su rubro y
   su ubicación, y la corredora los ve. Antes de que eso sea real hay que
   decidir qué se guarda y qué se muestra. Para la demo, con casos sembrados,
   el problema no existe.
3. **Qué pasa con la póliza de garantía.** Es uno de los seguros del catálogo y
   **solo tiene sentido por las licitaciones**: es lo que reemplaza la boleta
   bancaria para postular. O sea que las licitaciones dejan de ser una pata del
   producto, pero **no desaparecen del todo**: siguen siendo la razón por la que
   una pyme necesita ese seguro, y son la fuente de "cuánta demanda hay por
   territorio" en la vista de corredora. **Mi recomendación: dejar de mostrar
   la lista de licitaciones para postular, y conservar el dato como contexto**
   de la garantía y de la demanda.

## El eje territorial sigue en pie

`CLAUDE.md` dice que ante cualquier duda gana la opción que haga más legible el
dato a nivel de comuna y región, y el track es Sociedad, Ciudades y Territorio.
Esto no cambia: **la cercanía de la corredora es territorio**, y el mapa de
dónde faltan especialistas por región y ramo es exactamente el argumento del
track. Las licitaciones no eran el eje territorial, eran una de sus
demostraciones.

## Lo que queda construido y no se tira

- El contrato (`Permiso`, `Seguro`, `Corredor`, `PuntajeRamo`) y la base curada:
  son la columna del nuevo foco.
- El puntaje de corredores por ramo, con sus componentes: es el núcleo.
- El perfil territorial de la pyme y el mapa de especialistas por región.
- La vista de corredora.
- Los scripts de licitaciones (`fetch_abiertas.py`, `clasificar_rubros.py`) y su
  caché: quedan para el dato de contexto de garantías y demanda. No se borran
  mientras esa decisión no esté tomada.
