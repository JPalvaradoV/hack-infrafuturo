# Rúbrica de evaluación y qué implica para nosotros

Los cuatro criterios con que el jurado evalúa cada proyecto.

| Peso | Criterio | La pregunta del jurado |
|---|---|---|
| **35%** | **Impacto** | ¿Cuánto mejoraría la vida de las personas si este proyecto prospera? |
| **25%** | **Creatividad** | ¿Es novedosa, significativamente mejor, o una copia de herramientas que ya existen? |
| **25%** | **Funcionalidad** | ¿El flujo principal funciona de principio a fin, o se queda en promesas? |
| **15%** | **Complejidad técnica** | ¿Es una capa superficial sobre algo existente o un sistema real? |

## Lo que esto significa

**Impacto y Creatividad son el 60%, y ninguno se gana escribiendo más código.**
Se ganan con una historia concreta y con un diferenciador nítido. Complejidad
técnica es apenas 15%: es el criterio donde un equipo técnico sobre-invierte por
instinto, y acá sale caro hacerlo.

### Impacto (35%) — hay que bajar a personas, no a datos
"9.120 licitaciones analizadas" no es impacto, es volumen. Impacto es:
*en esta comuna se adjudicaron $X en condiciones sospechosas, y eso es plata que
no llegó al consultorio o a la escuela.*

El eje territorial ayuda justo acá: una comuna es donde vive gente concreta, y
un vecino puede verificar el dato. Hay que llegar con **un caso específico**,
con nombre de municipio y monto real, no con un agregado nacional.

### Creatividad (25%) — es nuestro mayor riesgo
Ya existen herramientas que muestran datos de Mercado Público, partiendo por
Mercado Público mismo. Si el jurado nos lee como "otro dashboard de compras
públicas", este criterio se cae y arrastra el 25%.

**Lo que sí es nuevo, y hay que decirlo explícitamente:**
- **Competencia aparente** (issue #3): cruzar `tenderer` contra `supplier` para
  detectar que se presentan varios oferentes pero siempre gana el mismo. Las
  herramientas existentes miran la *forma* de las bases; esta mira el
  *resultado*. Sale de un endpoint (`urlAward`) que el pipeline anterior ni
  consumía.
- **Explicación en lenguaje natural**, no un puntaje. Nadie entiende "score 87";
  todos entienden "plazo de 3 días para una obra de $108 millones".
- **Granularidad comunal**, no nacional ni regional.

**Riesgo a manejar de frente:** llegamos con LicitaCheck como base. Si el jurado
percibe que el proyecto ya existía, Creatividad se desploma. Hay que ser
explícitos en el pitch sobre qué se construyó en estas 24 horas —el endpoint de
adjudicaciones, la señal de competencia aparente, la dimensión comunal, los
agentes— y qué era el punto de partida.

### Funcionalidad (25%) — el cache es estrategia, no optimización
"¿Funciona de principio a fin o se queda en promesas?" valida directamente la
regla del `CLAUDE.md`: **la demo no depende de APIs en vivo**. Todo lo de
Firecrawl, Mercado Público y ElevenLabs se cachea. Una demo que se cae porque
una API tardó 8 segundos pierde 25 puntos en el peor momento posible.

El flujo completo tiene que correr de punta a punta, aunque cubra pocos casos.
Es mejor un camino que funciona siempre que cinco a medias.

### Complejidad técnica (15%) — no sobre-invertir
Ya tenemos de sobra para este criterio: pipeline real, API pública consumida,
scoring con 12 señales, servidor MCP, contrato tipado. **No hace falta más.**

Si en algún momento hay que elegir entre pulir la explicación de un hallazgo o
agregar otra pieza técnica, **gana la explicación**: vale 35% contra 15%.

## Las tres reglas que se desprenden

1. **No agregar más red flags.** Ya hay 12 y una nueva más fuerte. El cuello de
   botella no es cuántas señales detectas, sino cuán bien explicas una.
2. **Elegir el caso de la demo temprano**, no el domingo a las 9. Una comuna,
   una licitación, un monto, una explicación de una frase. Todo lo demás es
   contexto de esa historia.
3. **Cachear todo desde el principio.** El 25% de Funcionalidad depende de que
   nada dependa de la red el domingo a mediodía.
