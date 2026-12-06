# Estado

## Hecho
- [sáb --:--] JP setup inicial del repo, contrato y comandos compartidos
- [#11] JP contrato del pivote: Permiso, Seguro, Corredor y PuntajeRamo en `packages/core/src/core/schemas/pyme.py`, con fuente_url/as_of/verificacion obligatorios. `uv run contrato` ahora exporta todo en un bundle con `$defs`: **cambia la forma de docs/contrato.json**, avisar a Martin
- [sáb 05-dic] Martin primera versión de apps/web (Guía de Ruta): asistente, ruta de papeles/seguros/corredores, semáforo de drones y mapa territorial
- [dom 06-dic] Martin apps/web abierta a 10 rubros con grilla de áreas; transporte sigue con guía completa; verificación y componentes del puntaje visibles
- [dom 06-dic] Martin apps/web con perfil territorial: lugares con rol (registrada, local, opera, vende), lista oficial de 346 comunas (CUT) en `data/curated/comunas_cut.json`, papeles agrupados por dónde aplican (`aplica`), cercanía contra varias regiones y licitaciones por región; el perfil queda en localStorage
- [dom 06-dic] JP apps/web con los arreglos de la revisión del PR #17 (autorizado por Martin): el puntaje del corredor deja de reescalarse a 100 y se muestra **sobre 80** con el umbral en 40, y sus componentes suman exactamente el titular; cada papel muestra la fecha en que se revisó el dato; los papeles sin enlace a la norma dejan de decir `texto_leido`; `garantia()` ya no afirma que no se exige garantía cuando no reconoce el tramo; las tres luces del semáforo de drones citan su fuente

- [dom 06-dic] JP apps/web deja de inferir actividades que nadie dijo: los permisos que dependen de la carga llevan `si` y se preguntan con un toque en vez de mostrarse como exigencia; "camiones 3/4" ya no activa carga mayor y el tonelaje se pregunta; el dictado por voz explica por qué falla (sin API, `file://`, permiso o red) en vez de quedarse callado

## En curso
-

## Bloqueado
-
