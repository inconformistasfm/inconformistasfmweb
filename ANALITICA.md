# Analítica de Inconformistas FM (Google Analytics 4)

Funcionamiento exacto de `assets/analitica.js`:

- ID de medición: `G-CWN7FVK70K` (propiedad GA4 de inconformistasfm.es).
- Solo funciona en `inconformistasfm.es` y `www.inconformistasfm.es`. En vistas previas (Codespaces, local) no carga nada ni muestra aviso.
- Al entrar por primera vez muestra un aviso con **Aceptar** y **Rechazar**, con enlace a la privacidad de Google.
- Google Analytics **no se carga** y no se ponen cookies de seguimiento hasta que la persona acepta. Si rechaza, no se carga nada.
- La elección se guarda en `localStorage` con la clave `inconformistas-consentimiento-analitica` (`aceptado`/`rechazado`), sin cookies de seguimiento para recordar la elección.
- Botón permanente **«Cookies»** abajo a la izquierda en todas las páginas: reabre el aviso para cambiar la elección en cualquier momento. Si se pasa de aceptar a rechazar, se borran las cookies `_ga*` y la página se recarga sin Analytics.
- Con consentimiento aceptado se carga gtag.js, se configura GA4 con `anonymize_ip: true` y se registran visitas automáticamente.
- Eventos registrados tras aceptar: `escuchar_ivoox`, `escuchar_spotify`, `escuchar_archive`, `clic_red_social` (Instagram, TikTok, Facebook, X/Twitter, YouTube), `compartir_programa` y `escuchar_directo` (reproducción del audio en directo).
- Está incluido en la portada, las secciones y las 285 fichas individuales `/programa/NÚMERO/`.
