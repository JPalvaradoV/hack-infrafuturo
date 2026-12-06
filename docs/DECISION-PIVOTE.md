
---

# Actualización — foco en logística (2026-12-06)

Martin ajustó el plan con Alfonso, mentor del staff con una startup de delivery
con drones. **Aprobado.** Reemplaza la condición 1 original por algo más
estrecho, que es mejor.

## El alcance se achica a UN rubro: logística

- **Terrestre es el núcleo:** fletes y última milla. Respuesta corta y con norma
  (giro 492300, guía de despacho, SOAP).
- **Drones como semáforo:** verde en faenas no pobladas, amarillo en delivery
  rural experimental (Walmart con Osiris en Laja), **rojo en delivery urbano**,
  que hoy no es legal por la DAN 151.
- **Marítimo queda fuera de la demo**, solo como diapositiva de expansión.

Un rubro bien hecho le gana a cuatro a medias. La rúbrica premia explicar
(Impacto 35%), no cubrir (Complejidad técnica 15%).

**Caso de apertura:** un fletero de Victoria a Temuco multado con **$2,4
millones y 6 días de clausura** por llevar carga sin guía de despacho. Es
territorial, concreto y de La Araucanía — la región con mayor informalidad
(66,1%).

## El mecanismo que faltaba: puntaje de corredores por ramo

La CMF publica **cuánta prima intermedia cada corredora por ramo**. Martin bajó
las 1.092 corredoras persona jurídica (811 con datos 2025) y construyó un
puntaje 0–100 por ramo.

Eso convierte "te conectamos con un corredor" en algo **medible, objetivo y con
fuente pública**: para cada seguro que la pyme necesita, se recomienda a quien
de verdad trabaja ese ramo.

**Decisión de integridad, y hay que decirla en el pitch:** *pagar no cambia el
puntaje*. El corredor paga por aparecer en una región y un ramo, no por
posición. Es la defensa contra la objeción más obvia de un jurado.

## Modelo de negocio

- **Gratis para la pyme.**
- **El corredor paga 3 UF/mes** por región y ramo.
- Patrocinio de aseguradoras de garantía.
- Sigue vigente el encuadre del **DFL 251**: derivamos a corredores inscritos en
  la CMF, suscripción, **no pago por lead**, no intermediamos.

## Cambia el contrato

J1 ahora incluye un cuarto modelo: **`PuntajeRamo`**, además de `Permiso`,
`Seguro` y `Corredor`.

## Dónde vive el puntaje de corredores

Martin preguntó si lo hace en `packages/core` o como script en
`packages/agents`. **Va en `core`** — es lógica de dominio sobre una fuente
curada, igual que `corredores_de_region`.

**Y Martin puede escribirlo**, con JP revisando el PR. La regla de no editar
carpetas ajenas se levanta acá de forma explícita: bloquear a Martin esperando a
JP cuesta más que la revisión. Queda autorizado para esta tarea puntual.
