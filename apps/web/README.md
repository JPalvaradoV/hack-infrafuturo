# apps/web — Guía de Ruta

Sitio de la demo: la pyme de transporte cuenta qué transporta y dónde, y recibe
su ruta — papeles para operar, seguros con el corredor mejor puntuado por ramo,
semáforo de drones y licitaciones de logística de su región — más el mapa de
dónde faltan especialistas.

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
| `data/normativa.js` | Base curada de permisos, seguros y drones, a mano, con norma y fuente |
| `data/generado.js` | Corredores (CMF) y licitaciones (seed). **Generado: no editar** |
| `scripts/build_data.py` | Produce `generado.js` desde `data/curated/` y `data/seed/` |

## Lo provisional

- **Puntaje de corredores:** usa 4 de los 6 componentes (falta acceso a
  aseguradoras y conducta) y reescala a 100. Cuando exista `PuntajeRamo` en
  `packages/core`, `build_data.py` debe leerlo en vez de calcularlo.
- **Asistente:** hoy reconoce palabras clave y dicta con la Web Speech API del
  navegador (Chrome y Edge). El agente de voz de ElevenLabs lo reemplaza después.
- **Licitaciones:** filtro por palabras clave sobre el nombre; quedan algunos
  falsos positivos.
