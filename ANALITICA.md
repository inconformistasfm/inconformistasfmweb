# Analítica web (punto 4 de la auditoría)

La web no medía visitas ni clics. Esta rama deja todo preparado:

1. Entra en https://analytics.google.com con la cuenta del programa y crea una
   propiedad GA4 para `inconformistasfm.es` (flujo web).
2. Copia el ID de medición (empieza por `G-`).
3. Pégalo en `assets/analitica.js`, en la línea `var ID_GA4 = "";`.
4. Sube el cambio. A partir de ahí se medirán visitas, procedencia
   (Instagram, X, Google…) y eventos: `escuchar_directo`, `escuchar_ivoox`,
   `escuchar_spotify`, `clic_red_social` y `compartir_programa`.

Mientras el ID esté vacío no se carga ningún script ni se envía ningún dato.
Nota legal: GA4 usa cookies; conviene añadir un aviso de cookies/privacidad
antes de activarlo en la web publicada.
