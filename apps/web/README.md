# apps/web — Guía de Ruta

Sitio de la demo: el emprendedor elige su área (10 rubros más "Otro"), cuenta a
qué se dedica y dónde, y recibe su ruta: papeles para operar, seguros con el
corredor mejor puntuado por ramo y licitaciones de su rubro en su región, más
el mapa de dónde faltan especialistas.

**Dos niveles de profundidad.** Todos los rubros tienen lo que sale de datos
(seguros y corredores de la CMF, licitaciones del seed, papeles comunes con
fuente). Solo transporte tiene la guía completa de permisos, multas y el
semáforo de drones: es el caso con que se explica el mecanismo. Los demás
dicen "guía detallada en preparación" en vez de inventar requisitos.

HTML, CSS y JavaScript sin build. [Motion](https://motion.dev) se carga desde
jsDelivr solo para animar; sin red el sitio funciona igual, sin animación.

## Correr

```bash
uv run python apps/web/scripts/build_data.py         # regenera data/generado.js
uv run python -m http.server 5173 --directory apps/web
```

Abrir <http://localhost:5173>. También funciona abriendo `index.html` con doble
clic: los datos van como `.js`, no `.json`, para no depender de `fetch`.

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | Estructura y textos fijos |
| `styles.css` | Tokens y estilos. Verde = marca y acción; amarillo = lo que pide atención; rojo = sanciones |
| `app.js` | Interpreta el relato, arma la ruta, puntúa corredores y dibuja el mapa |
| `data/normativa.js` | Base curada a mano: rubros, papeles, seguros y drones, cada permiso con norma, fuente y nivel de verificación |
| `data/generado.js` | Corredores (CMF) y licitaciones (seed). **Generado: no editar** |
| `scripts/build_data.py` | Produce `generado.js` desde `data/curated/` y `data/seed/` |

## Verificación de los datos

Cada permiso lleva `v`, con los valores del enum `Verificacion` de
`packages/core` (`texto_leido`, `secundaria`, `no_confirmado`), y la web lo
muestra con una etiqueta distinta. Un `no_confirmado` no se presenta como
exigencia: va sin casilla y con fondo amarillo. Los niveles salen de las
etiquetas [CONFIRMADO] / [SECUNDARIA] / [NO CONFIRMADO] de los informes de
`docs/investigacion-pivote/` y de `docs/GARANTIAS.md`.

## Lo provisional

- **Puntaje de corredores:** usa 4 de los 6 componentes (falta acceso a
  aseguradoras y conducta) y reescala a 100. Cuando exista `PuntajeRamo` en
  `packages/core`, `build_data.py` debe leerlo en vez de calcularlo.
- **Asistente:** hoy reconoce palabras clave y dicta con la Web Speech API del
  navegador (Chrome y Edge). El agente de voz de ElevenLabs lo reemplaza después.
- **Licitaciones por rubro:** se asignan por categoría de Mercado Público
  (`nivel1`); transporte y pesca usan además palabras clave sobre el nombre.
  Quedan falsos positivos.
- **Seguros típicos por rubro:** criterio del equipo, no exigencia legal, y la
  web lo dice. Conviene que un corredor lo revise.
- **Rubros:** los ids de la web (`construccion`, `gastronomia`…) no existen
  todavía en el enum `Rubro` de `packages/core`, que solo tiene logística.
