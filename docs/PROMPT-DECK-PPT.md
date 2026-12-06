# Prompt para el chat que arma la presentación

> Escrito el **2026-12-06 a las 08:05 de Chile**. La presentación es **hoy a
> las 13:00**. Todas las cifras de acá están verificadas contra los datos del
> proyecto esa mañana; las que no se pudieron sostener están marcadas como
> prohibidas y no se usan.

Pega este documento completo en un chat nuevo de Claude. Está escrito para que
**no haga falta el repositorio**: todo lo que el deck necesita está adentro.

---

## Lo que tienes que hacer

Una presentación de **3 minutos** para el jurado de la hackathon **Hack Infra
Futuro 2026**, track **Sociedad, Ciudades y Territorio**.

**Entregable: un archivo `.pptx`.** Si tienes disponible la habilidad de
PowerPoint (pptx), úsala: queremos un archivo que se abra en el proyector de
la sala, no una página web. Si además quieres mostrarlo en pantalla mientras
trabajamos, un artefacto HTML sirve de vista previa, pero **el entregable que
importa es el .pptx**.

Pregunta antes de empezar solo si falta algo del branding (ver abajo). Todo lo
demás está decidido.

---

## PEGA AQUÍ EL BRANDING

```
<<< PEGAR ACÁ LO QUE MANDÓ MARTIN >>>
```

Lo que el deck necesita de ahí. Si algo **no viene**, no lo inventes: dilo en
una línea al entregar y usa lo que indico como respaldo.

| Qué | Si no viene |
|---|---|
| Colores, con su hex | Crema `#F1EFE9`, negro `#141414`, un solo acento `#5F5CF0` |
| Tipografías (título y texto) | Inter Tight para títulos, Inter para texto |
| Logo (archivo o descripción) | Solo el nombre en texto, bien tratado |
| Tono de voz | El que describo en "Cómo tiene que sonar" |

**Si el branding contradice algo de este documento, gana el branding** en lo
visual (colores, tipografías, formas) y gana este documento en lo que se dice
(cifras, estructura, lo prohibido).

---

## Qué es el proyecto, en corto

**Guía de Ruta** conecta pymes chilenas con los corredores de seguros que de
verdad saben de su seguro y están en su región.

La pyme cuenta qué hace y dónde —escribiendo o dictando— y recibe los permisos
que necesita para operar y los seguros que le sirven, **cada uno con su norma y
su fuente**; y con eso, las corredoras especialistas en esos seguros, cerca de
ella. Del otro lado, la corredora recibe las pymes que buscan lo que ella sabe
colocar.

**Por qué esto no existe hoy:** la Comisión para el Mercado Financiero (CMF)
**puede** subdividir su registro de corredores por ramos y **no lo hace** —el
artículo 58 del DFL 251 se lo permite—. Así que hoy una pyme no tiene cómo
saber quién sabe de su seguro. Nosotros lo calculamos con lo que cada corredora
intermedia de hecho en cada ramo, según la FECU que la CMF publica.

**El eje es territorial**, y eso es lo que conecta con el track: el dato baja a
nivel de comuna y región, y el mapa muestra dónde no hay ni un especialista.

---

## La frase que el jurado se tiene que llevar

> **Hoy una pyme no sabe qué corredor sabe de su seguro. Nosotros lo
> calculamos, comuna por comuna.**

Todo el deck existe para que esa frase quede. Aparece dos veces: insinuada al
principio, literal en el cierre.

---

## Las cifras. Verificadas, y son las únicas que se pueden usar

Cada una se comprobó el 6-dic contra el CSV de la CMF o contra el código.
**No agregues cifras que no estén acá.** Si una lámina pide un número que no
está en esta tabla, deja el espacio vacío o reformula.

### El dato que nos hace distintos

| Dato | Valor |
|---|---|
| Corredoras en el registro | **1.092** |
| Filas corredora × ramo | **18.362** |
| Ramos distintos | **57** |
| Fuente | FECU de corredores PJ de la CMF, periodo 202512, consultada el 5-dic-2026 |

### El hueco territorial (el argumento del track)

| Región | Corredoras |
|---|---|
| Metropolitana | **743** — el **68%** del país |
| Valparaíso | 92 |
| Biobío | 64 |
| **La Araucanía** | **32** |
| **Aysén** | **1** |

Dos advertencias que hay que poner en la lámina, chicas pero obligatorias:

1. Es el **domicilio registrado** de la corredora, no su cobertura: una
   corredora puede atender a distancia.
2. Una corredora del CSV no trae región, así que los porcentajes se calculan
   sobre 1.091.

### Lo que la pyme recibe

| Dato | Valor |
|---|---|
| Permisos y trámites distintos | **55** |
| — con la norma leída | 19 |
| — de fuente secundaria | 33 |
| — marcados para verificar | 3 |
| Seguros | **20** |
| Rubros | **10** |
| Actividades | **31** |
| Comunas, todas las del país | **346** |

**El desglose de verificación no es letra chica: es el argumento.** Decir "55
trámites, cada uno con su norma y su nivel de verificación" es más fuerte que
decir 55 a secas, y es la respuesta lista para el jurado que pregunte cómo
sabemos que esto es verdad. Que aparezca en pantalla.

### El puntaje de cada corredora

| Componente | Puntos |
|---|---|
| Experiencia en el ramo | 30 |
| Foco (cuánto pesa ese ramo en su cartera) | 25 |
| Cercanía | 15 en la misma región, 7 en una vecina |
| Trayectoria | 10 |
| **Pagar la suscripción** | **0** |
| Máximo | **80** |

Que el **0** se vea. Es la garantía de integridad del modelo y conviene que
esté en la misma lámina que el precio.

### El modelo de negocio

| Quién | Qué paga |
|---|---|
| La pyme | **$0**, siempre |
| La corredora | **3 UF al mes** por región y por ramo |

### El caso del hook

Un fletero de Victoria, en La Araucanía, lleva carga a Temuco. Lo paran sin
guía de despacho: **$2,4 millones de multa y 6 días de clausura.**

Es el caso que usa la demo. **Dilo como "un fletero", no le pongas nombre
propio**: no podemos sostener una persona real.

---

## Lo que NO se puede decir. Cada una es falsa y se verifica en 30 segundos

Esto es lo más importante del documento. Un jurado que pilla una de estas nos
hunde el resto.

- ❌ **"El 66% de los TRABAJADORES de La Araucanía son informales."** El número
  es correcto pero el sujeto no: son **personas microemprendedoras**, no
  trabajadores. Dicho de la primera forma es falso y se desarma en una
  búsqueda, porque la informalidad *laboral* de la región es ~37%. Ver la
  forma correcta más abajo.
- ❌ **"No hay competencia."** Existen Maxxa y Himmel (garantías), Simplee
  (seguros pyme), LicitaLAB. Lo correcto: **"nadie lo junta ni lo baja a la
  comuna"**.
- ❌ **"Nadie filtra por comuna."** LicitaUno lo hace, con mapa.
- ❌ **Citar el DS 250.** Está derogado; rige el **DS 661/2024**.
- ❌ **Decir "17 corredoras de transporte en La Araucanía" a secas mientras la
  pantalla muestra 3.** Los dos números son verdad y miden cosas distintas;
  decir solo el primero parece un error. Ver "El 17 y el 3" más abajo: bien
  contado, es el mejor momento del pitch.
- ❌ Porcentajes de pymes sin seguro de terceros (FEMA, Reale, PNUD): no los
  pudimos sostener.

---

## El 17 y el 3: el mejor momento del pitch

Los dos números son verdad y miden cosas distintas:

- **17** corredoras tienen inscrito el ramo *Transporte Terrestre* en La
  Araucanía, según el registro de la CMF.
- **3** quedan cuando miras lo que de verdad intermedian: la web aplica un
  filtro de prima mínima de M$20.000 al año en ese ramo. Son IM&A, Marco
  Abarzúa y Productora de Seguros Volcán.

Esa distancia **es el problema del que habla el pitch**, así que no se esconde:
se dice.

> *"El registro de la CMF dice que 17 corredoras tienen el ramo de transporte
> terrestre en La Araucanía. Cuando miras lo que de verdad intermedian, quedan
> **3**. Esa distancia entre 17 y 3 es exactamente lo que la pyme no puede ver,
> y es lo que nosotros calculamos."*

Contado así, la pantalla **confirma** la lámina en vez de contradecirla.

## La informalidad: el dato existe y es fuerte, pero el sujeto importa

**66,1% de las personas microemprendedoras de La Araucanía son informales**, la
cifra más alta del país, seguida de Tarapacá (64,3%), Atacama (61,7%) y Maule
(60,8%). El promedio nacional es 54,2%.

> Fuente: INE, *Síntesis de Resultados, VIII Encuesta de Microemprendimiento
> (EME)*, diciembre de 2025, p. 20.

El INE llama informal a quien no está registrado en el SII y además no lleva
contabilidad que separe los gastos del negocio de los de la casa.

**La trampa:** si se dice "trabajadores" en vez de "personas
microemprendedoras", el dato pasa a ser falso —la informalidad laboral de la
región ronda el 37%— y se desarma en una búsqueda. La palabra correcta no es
un detalle legal: es la diferencia entre un dato sólido y uno rebatible.

Forma segura de decirlo:

> *"En La Araucanía, **dos de cada tres microemprendedores son informales**: la
> cifra más alta de Chile."*

## Una lámina de competencia, corta

La rúbrica pone **Creatividad en 25%** y ahí es donde más fácil nos caemos. Un
jurado que conozca el rubro va a pensar en los competidores igual; mejor
nombrarlos nosotros primero y en nuestros términos.

Existen **Maxxa** y **Himmel** (garantías), **Simplee** (seguros pyme),
**LicitaLAB** y **LicitaUno** (licitaciones, con mapa). Ninguno es lo mismo.

La frase, que no se debe suavizar ni exagerar:

> *"Nadie lo junta ni lo baja a la comuna."*

---

## La estructura: 12 láminas, 3 minutos

Son ~420 palabras a 140 por minuto. **Una idea por lámina.** El tiempo grande
va al problema y a la demo; todo lo demás es rápido.

| # | Lámina | Qué dice | Tiempo |
|---|---|---|---|
| 1 | Portada | Nombre + una frase. No se lee en voz alta | 0 s |
| 2 | El hook | El fletero: la multa y la clausura. Puede cerrar con los dos de cada tres microemprendedores informales | 20 s |
| 3 | El problema | Más de mil corredoras y nadie te dice cuál sabe de tu seguro | 15 s |
| 4 | **El hueco legal** | Art. 58 DFL 251: la CMF **puede** y **no lo hace** | 10 s |
| 5 | La solución | Qué recibe la pyme, en una frase | 20 s |
| 6 | **Demo en vivo** | Lámina de paso. Casi sin texto | 50 s |
| 7 | De dónde sale el puntaje | La FECU, los 1.092, los pesos, el 0 de la suscripción | 15 s |
| 8 | **El mapa del hueco** | 743 en Santiago, 32 en La Araucanía, 1 en Aysén | 15 s |
| 9 | El modelo + competencia | $0 la pyme, 3 UF la corredora, pagar no sube el puntaje. Y: nadie lo junta ni lo baja a la comuna | 15 s |
| 10 | Hecho / próximo | Lo que ya corre y los tres pasos siguientes | 15 s |
| 11 | Equipo | Una línea | 10 s |
| 12 | Cierre | La frase + el pedido | 10 s |

Las láminas **4, 6 y 8** son las que tienen que quedar en la memoria. Dales el
mayor contraste visual del deck.

### Qué va en "hecho / próximo" (lámina 10)

**Ya corre, hoy, en producción:** los 10 rubros con sus permisos y seguros; un
modelo de lenguaje que lee el relato de la pyme y la encasilla —incluso cuando
no usa las palabras que esperábamos—; y la solicitud que le llega a la
corredora y que ella abre con su código desde otro dispositivo.

**Próximo:** que la corredora vea la demanda pyme por pyme; validar los seguros
con corredores reales; piloto en La Araucanía.

Ese detalle del modelo de lenguaje vale la pena decirlo bien: con búsqueda por
palabras clave, *"coso ropa para tiendas"* caía en transporte por la palabra
"tiendas". Ahora cae en manufactura, y la pantalla muestra por qué lo decidió.

### El cierre (lámina 12), que ya está decidido

El pedido es **una gremial**, no la CMF ni una aseguradora. La CMF es el hueco
del que habla el pitch, no un cliente, y pedirle algo suena a reproche. Una
aseguradora contradice el "pagar no sube el puntaje" que dijimos quince
segundos antes.

Concreto, no genérico:

> Pedro no necesitaba un abogado. Necesitaba saber a quién llamar.
> **Hoy una pyme no sabe qué corredor sabe de su seguro; nosotros lo
> calculamos, comuna por comuna.**
> Queremos pilotear en La Araucanía: una gremial que nos preste **veinte pymes
> y cinco corredores, por un mes**.

Y el remate, que gana a la CMF sin pedirle nada:

> Si funciona, el registro por ramo que la CMF puede hacer deja de ser una idea
> y pasa a ser evidencia.

---

## Cómo tiene que sonar

- **Chileno, directo, sin jerga de consultora.** Nada de "ecosistema",
  "sinergia", "empoderar", "disrupción", "democratizar el acceso".
- **Frases cortas.** Se va a leer en voz alta contra reloj.
- **Concreto antes que abstracto:** "una corredora en Aysén" le gana a "baja
  densidad de intermediarios en regiones extremas".
- **Honesto sobre los límites.** Lo que no sabemos se dice. Es lo que nos
  distingue en una sala llena de demos que afirman de más.
- Se habla de **corredoras** (femenino, la corredora de seguros) y de **pymes**.

---

## Cómo tiene que verse

- **Una idea por lámina.** Si una lámina necesita tres viñetas para
  entenderse, son tres láminas o es una idea mal elegida.
- **Legible desde el fondo de la sala.** Título grande de verdad; nada bajo
  ~18 pt. Asume un proyector malo y una sala con luz.
- **Nada de párrafos.** El orador habla; la lámina ancla. Si el texto de la
  lámina se puede leer completo en voz alta, sobra.
- **Un número grande por lámina**, cuando hay número. El 743, el 1, el 0 de la
  suscripción: enormes.
- **Contraste alto.** Nada de texto gris claro sobre crema.
- Las notas del orador van en el campo de notas de cada lámina, con su tiempo.

---

## Antes de entregar, revisa esto

1. Ninguna cifra fuera de la tabla de cifras verificadas.
2. Ninguna de las frases prohibidas, ni una versión suavizada.
3. El desglose 19 / 33 / 3 aparece en pantalla.
4. El **0** de la suscripción está en la misma lámina que las 3 UF.
5. La lámina del mapa dice que es domicilio registrado, no cobertura.
6. El cierre pide la gremial, con las veinte pymes y los cinco corredores.
6b. Si aparece el 66,1%, dice **microemprendedores**, nunca "trabajadores".
6c. Si aparece el 17, aparece también el 3, y en ese orden.
7. Las 12 láminas suman 3:00 con las notas leídas en voz alta a ritmo normal.
8. El archivo abre en PowerPoint sin fuentes rotas: si el branding usa una
   tipografía rara, deja una de respaldo declarada.

Al entregar, di en dos líneas qué faltó del branding y qué pusiste en su lugar.
