# Pruebas rama mejora/analitica-y-sitemap-programas (2026-12-09)

Main y web publicada no modificadas.

## Consentimiento (prueba automática con Node, DOM simulado, dominio real)
- Elección «aceptado»: carga gtag.js con G-CWN7FVK70K, gtag disponible, escuchas de clic y play activas. OK
- Elección «rechazado»: no se añade ningún script, gtag no existe, sin cookies de seguimiento. OK
- Sin elección: solo aparece el aviso, Analytics no carga. OK
- Botón permanente «Cookies» para cambiar la elección; al rechazar tras aceptar se borran cookies _ga* y se recarga sin Analytics.

## Las 285 fichas /programa/1/ … /programa/285/
Comprobadas una a una: todas incluyen analitica.js, app.js y estilos.css, navegación a /programas/, enlace de audio (iVoox/Archive.org/Spotify), fotografía y canonical propio. Ninguna usa abrirIvoox con Archive.org. OK 285/285

## Sitemap y generador
- 294 URLs, sin duplicadas, 285 programas, sin huecos 1–285.
- Automatización: en PR solo comprueba; diaria/manual genera y, si un programa alcanza su fecha, sube rama auto/sitemap-programas y abre PR. Nunca escribe en main.

## Otros
- JSON-LD PodcastEpisode válido y og:image/viewport en fichas 1/100/283/285; 29 media queries.
- Archive.org (programa 283) responde 200 con enlace directo.
- Pendiente tras fusionar: comprobar eventos en GA4 en tiempo real aceptando cookies en el dominio real, y prueba visual móvil/tablet.

## Última auditoría (2026-12-09 tarde)
Superadas: sintaxis JS app.js/analitica.js; consentimiento aceptado/rechazado/sin elección; 285 fichas sin huecos; sitemap 294 sin duplicadas; título de programa enlaza a su ficha; Instagram en pie de 295 páginas.
Pendientes (no probadas aún): ejecución manual del workflow — el token de Muse no tiene permiso Actions (403 al lanzar workflow_dispatch), debe lanzarla Juanma desde GitHub Actions o ampliar el permiso del token; eventos GA4 en producción; prueba visual móvil/tablet (solo vista previa Chromebook de Juanma y CSS responsive comprobado).

## Modalidades del workflow
- Validación manual (workflow_dispatch): ejecuta el generador desde la rama seleccionada, comprueba sitemap y fichas, permisos contents: read, sin push, sin PR, sin publicar.
- Automatización diaria (schedule): parte de main, y si un programa alcanza su fecha propone cambios en auto/sitemap-programas mediante PR. Nunca escribe en main.
- Pull requests: solo comprobación, contents: read.
