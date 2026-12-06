# Borrador: respuesta a Martin (para que la mande JP)

> No está enviado. Revísalo y mándalo tú por el hilo
> "PR #17 listo para revisar + lo que necesitas para el prompt de J3".

---

Asunto: **PR #27 mergeado + ya tienes el servidor (PR #28). Reparto para las 13:00**

Martin,

Mergeé tu PR #27. Tenía un conflicto solo en `docs/STATUS.md` (las dos líneas
iban juntas, era de añadir) y lo resolví yo para no hacerte esperar. Quedó
precioso: la tipografía y el flujo de la pyme a la corredora cambian el nivel
de la demo.

**El servidor que pediste ya está: PR #28.** Lo hice sobre tu flujo, sin tocarte
nada más.

**Lo único que cambié de tu `app.js`** son tus dos funciones y la bandeja:

- `leerSolicitudes()` y `guardarSolicitud(s)` ahora delegan en `ALMACEN`
  (`apps/web/data/almacen.js`). El objeto de la solicitud es **exactamente el
  tuyo**, no le cambié un campo.
- `bandeja(f)` pinta lo local al instante y **repinta cuando el servidor
  contesta**, así que sigue devolviendo su nodo de forma síncrona y no te
  cambia el flujo de render.
- Le agregué dentro un `<details>` para que la corredora registre su correo y
  reciba su código. **Está sin estilar a propósito: es tuyo.** Si lo quieres en
  otro lado o con otra forma, muévelo.

**Cómo funciona, en tres líneas:**

- Con servidor, la solicitud sale del navegador y la corredora la ve **desde
  otro dispositivo**. Probado así, no en la misma pestaña.
- La bandeja de una corredora **solo se lee con su código**. Son datos de
  personas, y tu `TERMINOS-BORRADOR.md` me hizo tomarlo en serio: sin
  consentimiento explícito la API no guarda nada.
- **Sin contraseñas.** Cada lado recibe un código tipo `7K2M-BQXT`. No hay
  sesiones ni "olvidé mi clave".
- Si la API no responde (sin red, `file://`, deploy caído), el sitio **sigue
  funcionando contra `localStorage` y lo dice en pantalla**. La demo no se
  puede morir.

**El correo todavía no se manda de verdad.** La solicitud se guarda y aparece en
la bandeja con `mailto:` para responder. Mandarlo de verdad agrega llave,
entregabilidad y spam a dos horas de presentar; lo dejo para después.

## Lo que te toca a ti, si te parece

1. **El campo de correo de la corredora**, estilado a tu gusto.
2. **Los adjudicatarios por `urlAward`**, que es tuyo y es buen argumento para
   la póliza de garantía.
3. **El peso de la cercanía:** vamos con la (b), como dijiste. Dos
   recomendaciones parejas, "la más especialista" y "la más cercana", sin
   mezclar la cercanía dentro del número.

## Dos cosas que te quiero preguntar

- **Sacaste el mapa territorial de las dos vistas.** En la de corredora queda
  "Regiones sin especialistas", que cubre el argumento. Pero la demo se quedó
  **sin ningún mapa**, y el track es *Sociedad, Ciudades y Territorio*. Lo
  dejaste con `hidden`, así que vuelve con una línea. ¿Lo devolvemos solo en la
  vista de la pyme?
- **Hay que refrescar las licitaciones antes de la demo.** Las 587 abiertas se
  vencen y la primera cierra hoy. Son los tres scripts, ~20 min.

Nos vemos a las 13:00.

JP
