# Competencia: qué existe y dónde están los huecos reales

> Investigado el 2026-12-05 verificando los sitios uno por uno.
> **Léelo antes de escribir el pitch.** Varias afirmaciones "obvias" sobre este
> mercado son falsas y un jurado las desarma en 30 segundos.

## El mercado está saturado: 17+ servicios activos

No son los 8 que creíamos. Hay al menos 17 plataformas chilenas de alertas y
match de licitaciones, en guerra de precios desde **$0** (GánalaFácil,
ChileCompra nativo) hasta **5 UF** (LicitaLAB Pro).

| Servicio | Precio/mes | Nota |
|---|---|---|
| [LicitaLAB](https://www.licitalab.cl/) | 2,2–5 UF | +1.500 empresas. El más completo |
| [Vendify](https://vendify.cl/) | $29.990–69.990 | +80 empresas. Match semántico |
| [SmarTenderAI](https://smartenderai.com/) | desde 1,25 UF | **Predice probabilidad de ganar** |
| [LicitaIA](https://licitaia.cl/) | Pro anual | "Precio para ganar", radar de rivales |
| [LicitaFácil](https://licitafacil.cl/) | $26.990–119.990 | "Veredicto de si te conviene competir" |
| [Licitados](https://licitados.cl/) | $14.990–44.990 | Semáforo legal, 38.169 adjudicaciones |
| [Postu](https://postu.cl/) | $21.990–49.990 | Análisis de ganadas/perdidas |
| [MiLicitaIA](https://milicitaia.cl/) | $24.990 | Consultas Ley 19.886 con cita legal |
| [AdjudicaPro](https://adjudicapro.cl/) | $5.990–19.990 | Ganadores previos y precios |
| [LicitaUno](https://www.licitauno.cl/home.php) | prueba gratis | **Filtra por comuna, con mapa** |
| [LicitaPyme](https://licitapyme.cl/) | demo | +200 empresas, BI de compradores |
| [LicitaFlix](https://licitaflix.cl/) | 1 UF + 1,5% éxito | Software + asesoría humana |
| [iAvance](https://iavance.cl/) | $29.000–119.000 | RADAR + COTIZA (arma APU con IA) |
| [LicitaAlerta](https://licitaalerta.cl/) | $9.990–19.990 | Alertas puras |
| [GánalaFácil](https://ganalafacil.cl/) | gratis / 0,3 UF | El más barato |
| **Mercado Público** | **gratis** | Alertas nativas por rubro y región |

## ❌ Lo que NO se puede decir (es falso y verificable)

1. **"Nadie estima la probabilidad de ganar."** SmarTenderAI publica *"47% de
   probabilidad de ganar, casi el triple que al azar"*, con un modelo entrenado
   sobre **1,98 millones de ofertas reales con su resultado**. LicitaIA,
   LicitaFácil y Licitados también lo hacen.
2. **"Nadie muestra quién ganó antes."** Es la feature estándar del tier medio,
   desde **$5.990/mes**. LicitaLAB lo textualiza: *"Quién ganó, a qué precio y
   con qué comprador"*. Vendify **admite en su propia tabla comparativa que no
   lo tiene**.
3. **"El mercado son unos pocos."** Son 17+, con guerra de precios declarada.
4. **"Nadie filtra por comuna."** LicitaUno lo hace, con vista en mapa.

## ✅ Los huecos reales (cero evidencia en 17 servicios)

### 🥇 1. Señal de direccionamiento — "no postules, esta ya tiene dueño"

**Ningún servicio orientado a proveedores lo ofrece.** Se buscó explícitamente
por "licitación dirigida", "amarrada" y "bases dirigidas".

Lo más cercano que existe apunta al **lado contrario del mostrador**: el
[Observatorio de ChileCompra](https://www.chilecompra.cl/2025/07/denuncia-investigada-por-el-observatorio-revela-posible-adjudicacion-dirigida/)
investiga denuncias de "posible adjudicación dirigida", y ChileCompra
[licitó en 2025 un sistema de IA anticorrupción](https://www.chilecompra.cl/2025/08/chilecompra-lanza-licitacion-inedita-para-aplicar-inteligencia-artificial-en-compras-publicas-y-fortalecer-lucha-anticorrupcion/).
La capacidad existe institucionalmente, **para el fiscalizador, nunca para la
pyme que decide si gastar 8 horas en una propuesta**.

**Por qué nadie lo hizo, y es nuestra mejor defensa narrativa:** las 17
plataformas cobran por mostrarte **más** oportunidades. Un producto que te dice
"no postules" destruye su propia métrica. Es un conflicto de interés
estructural, no un descuido.

**Señales computables con datos 100% públicos:** concentración histórica de
adjudicaciones en un mismo RUT; plazo anormalmente corto para el monto;
históricamente un solo oferente; requisitos de experiencia que solo cumple el
incumbente; reiteración del mismo ganador en renovaciones.

⚠️ **Riesgo a manejar:** es una acusación reputacional sobre terceros.
Presentarlo como **"baja contestabilidad"** o **"competencia cerrada"**, nunca
como "corrupción", y mostrando siempre las señales que lo explican.

### 🥈 2. La garantía dentro del flujo de la alerta

Dos industrias adyacentes que **no se tocan**:

- **Las plataformas de licitaciones** tratan la garantía como texto extraído del
  PDF. LicitaLAB: *"Garantía de seriedad: 3% del monto ofertado"*. Es
  informativo, **no transaccional** — ninguna te consigue la garantía.
- **Los emisores** sí la emiten pero no hacen descubrimiento.
  [Maxxa](https://www.gomaxxa.com/garantias/seriedad-oferta) declara emitir
  **más del 25% de todas las garantías presentadas al Mercado Público de Chile**
  y no tiene producto de alertas. [Himmel Go](https://www.himmelgo.cl/) muestra
  un panel de licitaciones pero no hace match.

**Es el hueco más limpio**, y el único con **modelo de ingresos propio**
(comisión de originación), en vez de otro SaaS de $29.990 peleando precio contra
17 rivales.

Datos de respaldo: la póliza **no congela fondos ni consume línea de crédito**,
a diferencia de la boleta bancaria. Y el Estado paga a **30 días corridos**
desde la factura, ampliable a 60 — el problema de capital de trabajo es
estructural.

### 🥉 3. Due diligence del comprador y de los rivales

Solo LicitaLAB cubre **una** dimensión: historial de pago del organismo.

Nadie cruza sanciones de ChileCompra, inhabilidad del Registro de Proveedores,
causas del Poder Judicial, multas de la Dirección del Trabajo, deuda fiscal ni
insolvencia. El due diligence existe como **categoría separada y desconectada**
(CausaCheck, whoapp, checkauditor consultan causas por RUT) y **nadie lo junta
con el flujo de licitaciones**.

La data es pública: la ficha de proveedor en mercadopublico.cl muestra por RUT
si está hábil o inhábil, su calificación y sus sanciones. ChileCompra
[publica las resoluciones de sanción](https://www.chilecompra.cl/2026/03/chilecompra-aplica-sanciones-a-39-proveedores-por-infracciones-al-reglamento-de-compras/).

**El ángulo menos obvio:** no solo "¿con quién compito?", sino **"¿este
comprador paga, o termina contratos anticipadamente?"**. Eso convierte la alerta
en una decisión de riesgo de cliente, que es lenguaje de pyme real.

### 4️⃣ Territorial — parcialmente ocupado, usar solo como refuerzo

LicitaUno ya filtra por comuna y tiene mapa. **No reclamar exclusividad.**

Lo que sigue vacío: nadie explota el **sesgo legal pro-proveedor-local** del
art. 97 del Reglamento — la Compra Ágil (≤100 UTM) se hace *"por regla general
con empresas de menor tamaño y proveedores locales"*. Un filtro comunal es
commodity; *"en tu comuna eres proveedor preferente por ley y compites contra 3
en vez de 14"* no lo es.

## La frase defendible frente al jurado

> Los 17 productos del mercado optimizan la misma variable —cuántas
> oportunidades ves— y ninguno optimiza la inversa: **en cuáles NO gastar tus 8
> horas**, y si al ganar vas a poder financiar la garantía. Nadie cruza
> direccionamiento, antecedentes judiciales ni acceso a garantía. Quienes emiten
> garantías no te muestran licitaciones; quienes te muestran licitaciones no te
> consiguen la garantía.
