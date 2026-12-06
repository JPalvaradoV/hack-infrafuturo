# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Dueños de pymes chilenas, personas no expertas en normativa, que dicen qué negocio tienen y dónde. Caso de referencia: un fletero de Victoria a Temuco multado con $2,4 millones y 6 días de clausura por llevar carga sin guía de despacho. Usan la web desde el celular y por texto o voz. El jurado de la hackathon ve la demo, pero se diseña para la pyme.

## Product Purpose
Capa de orientación territorial (Hack Infra Futuro 2026, track Sociedad, Ciudades y Territorio). La pyme indica rubro y comuna y recibe los permisos, seguros y garantías que necesita, con la norma y la URL de cada uno. Gratis para la pyme; paga el corredor de seguros (3 UF/mes por región y ramo). Éxito: que una pyme sepa qué le falta y a quién acudir antes de que la multen.

## Positioning
Maxxa, Simplee y LicitaLAB existen, pero nadie junta permisos, seguros, garantías y licitaciones, ni los baja a la comuna. El eje es territorial: región y comuna siempre legibles.

## Operating Context
Datos reales de Mercado Público (9.120 licitaciones, 882 organismos) y base curada de normativa, siempre desde `cache/`; la demo no depende de APIs en vivo. Dictado por voz con la Web Speech API del navegador (ElevenLabs previsto).

## Capabilities and Constraints
- Grilla de 10 áreas (transporte, construcción, comercio, gastronomía, agro, pesca, manufactura, turismo, servicios profesionales, salud) más "Otro".
- Todos los rubros: seguros típicos con el corredor mejor puntuado, licitaciones del rubro en su región y papeles comunes con fuente.
- Solo transporte: guía completa de permisos, multas y semáforo de drones (rojo en delivery urbano, DAN 151). Los otros rubros dicen "guía detallada en preparación"; no se agregan permisos sin fuente verificada.
- Toda respuesta con datos incluye fuente y timestamp.
- Abierto: el puntaje de corredores en la web es provisional.

## Evidence on Hand
Seed real en `data/seed/` y datos de la web en `apps/web/data`. Señal territorial: Maule 15,3% y Araucanía 11,2% de licitaciones con riesgo MEDIO+ (contra ~9% del resto); Araucanía con 66,1% de informalidad y 17 corredoras de Transporte Terrestre. No hay testimonios ni clientes reales: no inventarlos.

## Product Principles
- Fuente y norma visibles: ningún dato ni permiso sin su origen.
- Lenguaje simple, sin jerga legal ni técnica.
- Territorio al centro: región y comuna legibles antes que cualquier otro detalle.
- Celular y voz como caminos principales, no extras.
- Decir "en preparación" antes que afirmar sin fuente.

## Accessibility & Inclusion
Pensado para personas no expertas y de uso móvil: texto claro, voz como alternativa al teclado.
