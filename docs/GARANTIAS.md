# Garantías en compras públicas: el marco legal y dónde está el hueco

> Investigado el 2026-12-05 contra el texto legal vigente y los emisores reales.
> Contiene **seis advertencias para el pitch**: datos que parecen correctos y no
> lo son. Léelas antes de citar cualquier cifra.

## ⚠️ El DS 250 está derogado

El reglamento de la Ley 19.886 **ya no es el DS 250/2004**. Rige el
**[DS 661/2024](https://www.chilecompra.cl/wp-content/uploads/2025/02/Decreto-661_12-DIC-2024.pdf)**
del Ministerio de Hacienda, vigente desde el **12 de diciembre de 2024**, tras la
reforma de la Ley 21.634. Citar el DS 250 es un error verificable en segundos.

## Qué garantía se exige y cuándo

**Art. 52 — Garantía de seriedad.** Se requiere *"**excepcionalmente por razones
de interés público** y tratándose de licitaciones **superiores a las 5.000
UTM**"*, y *"no excederá de un **tres por ciento**"* del monto.

**Art. 121 — Garantía de cumplimiento.** Se exige *"en las contrataciones
**superiores a las 1.000 UTM**"* y alcanza *"un **cinco por ciento** del precio
final neto"*. Bajo 1.000 UTM la entidad *"podrá fundadamente requerir"* la
garantía según el riesgo.

**Art. 125 — Garantía por anticipo.** Por el **100% del anticipo**, **sin umbral
UTM y sin techo porcentual**. Es el instrumento que nadie está mirando.

| Tipo | Rango UTM | Seriedad | Fiel cumplimiento |
|---|---|---|---|
| L1 | < 100 | No | No |
| LE | 100 – 1.000 | No | No (salvo fundada) |
| LP | 1.000 – 5.000 | No | **Sí** |
| LR | ≥ 5.000 | **Sí** (excepcional) | **Sí** |

### Dimensionado con nuestros propios datos

Clasificando las 9.120 licitaciones del seed por el código canónico en el ID:

| Tramo | N | % | Garantía exigible |
|---|---|---|---|
| L1 < 100 UTM | 1.038 | 11,4% | ninguna |
| LE 100–1.000 | 4.876 | 53,5% | ninguna (salvo fundada) |
| LP 1.000–5.000 | 1.921 | 21,1% | **fiel cumplimiento** |
| LR ≥ 5.000 | 780 | **8,6%** | seriedad + fiel cumplimiento |
| otros (MOP, convenios) | 505 | 5,5% | — |

**Conclusión de modelo:** un producto centrado en **garantía de seriedad está
muerto por diseño** — su mercado direccionable es ~8,6% del volumen, es
discrecional, y vive en contratos grandes donde el proveedor ya tiene corredor y
línea bancaria. El volumen real está en **fiel cumplimiento sobre 1.000 UTM,
≈29,6%** (LP+LR), más la cola discrecional.

UTM diciembre 2026 = **$72.802**. Entonces 1.000 UTM = $72,8M y 5.000 UTM = $364M.

## Neutralidad de instrumento: el cuello de botella no es legal

El DS 661 **no nombra ningún instrumento** — cero ocurrencias de "póliza",
"boleta de garantía", "vale vista" o "caución" en sus 68 páginas. En cambio
impone neutralidad obligatoria:

> Art. 52: *"las Bases **no podrán establecer restricciones respecto a un
> instrumento en particular**, debiendo aceptar cualquiera que cumpla con las
> condiciones"*.

Los únicos requisitos sustantivos: **pagaderas a la vista, irrevocables y a
primer requerimiento**. Cualquier instrumento conforme no puede ser rechazado.
**El cuello de botella es de suscripción, no legal.**

## La fricción real

El "100% online en 5 minutos" existe, pero **solo dentro de un sobre
pre-aprobado y chico**:

| Emisor | Tope del autoservicio |
|---|---|
| [Simplee](https://simplee.cl/seguros/garantia) | UF 300 seriedad / UF 500 fiel cumplimiento |
| [AVLA](https://www.avla.com/cl/subcategorias/fiel-cumplimiento) | $2.000.000 seriedad / $15.000.000 fiel cumplimiento |
| [Finservice](https://www.finservice.cl/servicios/poliza-garantia/) | 2–5 días hábiles recurrente, 5–10 primera vez |

$15.000.000 son ~206 UTM. **El autoservicio cubre la cola chica donde la
garantía ni se exige legalmente, y se cae justo donde pasa a ser obligatoria.**

Lo que piden fuera de ese sobre: carpeta tributaria completa (F22 y F29 de 12
meses), balances de dos ejercicios, escritura de constitución y poderes,
respaldo de experiencia técnica.

**La prueba más fuerte de que hay fricción:** existe un negocio entero
(Finservice) cuyo producto es **corregir carpetas y adivinar qué aseguradora
aprueba**. Eso no existe en mercados resueltos.

## 🎯 El hueco: nadie tarifica con el riesgo del comprador

**Todo el pricing documentado es lado-proveedor:** solvencia, comportamiento
comercial y experiencia técnica del solicitante. El organismo comprador aparece
únicamente como *"individualización del beneficiario"* — un campo de
identificación, **no una variable de riesgo**.

Y sin embargo el riesgo del comprador es real, grande, y **ChileCompra lo
publica gratis**:

| Organismo | Días promedio de pago |
|---|---|
| **Municipalidades** | **43** |
| Salud | 40 |
| FF.AA. | 30 |
| Gobierno central | 29 |
| Empresas estatales | 29 |

La obligación legal son **30 días corridos**. Las municipalidades la incumplen
por 13 días en promedio.

**La tesis, y hay que defenderla así:** el atraso del comprador no gatilla la
garantía directamente, pero mueve dos probabilidades que la aseguradora hoy
tarifica a ciegas.

1. **P(incumplimiento del proveedor) sube** cuando el mandante paga a 43 días en
   vez de 30. Una pyme sin capital de trabajo que financia 43 días de obra tiene
   más probabilidad de fallar. **El atraso del comprador causa el siniestro que
   la póliza cubre.**
2. **P(cobro de la garantía | incumplimiento) varía por organismo.** Un
   municipio litigioso cobra; otro renegocia. Es siniestralidad por comprador, y
   es observable desde Mercado Público.

Hoy dos pólizas idénticas sobre el mismo contrato de $100M **cuestan lo mismo**
si el mandante es el Gobierno Central o una municipalidad que paga a 43 días.
Eso es un mispricing, y se cierra con datos públicos y gratuitos.

Los dos habilitadores están presentes: **libertad tarifaria** legal, y **datos
abiertos** (`datos-abiertos.chilecompra.cl` responde 200).

⚠️ **Honestidad sobre el límite:** esto es ausencia de evidencia, no evidencia
de ausencia. Los modelos de suscripción de AVLA, Orsan, Coface y Solunion no son
públicos. Lo afirmable es que **ninguno lo declara como diferenciador**, y en un
mercado de ~US$270M con precios presionados, un diferenciador real se
publicitaría. Preparar la respuesta a *"AVLA ya lo hace internamente"*.

## Seis advertencias para el pitch

1. **No citen el DS 250.** Derogado desde el 12-dic-2024. Citen DS 661/2024, arts. 52 y 121–125.
2. **No usen "el 77% está bajo 1.000 UTM".** Nuestro propio dataset da 64,8% por código y 75,5% por etiqueta de texto. Usen el **8,6% de LR**, que es robusto y es el número decisivo.
3. **No reutilicen los porcentajes de Finservice** (1–5% seriedad, 5–10% fiel cumplimiento): contradicen los topes legales de 3% y 5%. Se refieren a contratos privados.
4. **No afirmen "7 días hábiles" ni "aprobación en 24h" de Simplee.** No se pudieron verificar en fuente primaria.
5. **"Corredora LS" no existe** con ese nombre en lo que se pudo encontrar. Verificar antes de nombrarla.
6. **Mencionen la garantía por anticipo** (art. 125): 100% del anticipo, sin umbral ni techo. Es el instrumento que nadie mira.
