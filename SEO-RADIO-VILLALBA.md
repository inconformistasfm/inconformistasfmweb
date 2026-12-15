# Propuesta SEO: Radio Villalba

Esta propuesta está preparada en la rama `seo/radio-villalba-2026-12`. No se ha modificado `main`, no se ha fusionado ninguna rama y no se ha publicado ningún cambio en la web.

## Cambios preparados

- Nueva página `/radio-villalba/`, con contenido original y visible sobre Radio Villalba 107.4 FM e Inconformistas FM.
- Título y descripción de la portada orientados a la búsqueda «Radio Villalba 107.4 FM».
- Enlace interno desde la portada a la nueva página.
- Datos estructurados JSON-LD de `Organization`, `WebSite` y `WebPage`, con enlaces a los perfiles oficiales conocidos.
- Inclusión de la nueva URL en `sitemap.xml`.
- Actualización del generador de sitemap para conservar la nueva URL en futuras regeneraciones.

## Elementos que ya estaban bien

- `robots.txt` permite el rastreo y declara el sitemap.
- Las páginas de programa tienen título, descripción, URL canónica y datos estructurados `PodcastEpisode`.
- La portada ya identificaba Inconformistas FM como programa de Radio Villalba.

## Pendiente fuera del repositorio

1. Verificar que la propiedad de dominio `inconformistasfm.es` está dada de alta en Google Search Console.
2. En Search Console, enviar o volver a enviar `https://inconformistasfm.es/sitemap.xml`.
3. Inspeccionar `https://inconformistasfm.es/radio-villalba/` y solicitar indexación después de publicar.
4. Revisar el informe de indexación y las consultas de rendimiento durante las semanas siguientes.
5. Mantener coherentes el nombre, la frecuencia, los horarios y los enlaces oficiales en los perfiles y menciones externas.

## Importante

- La optimización no garantiza la primera posición. Google decide el orden de los resultados.
- No se ha creado ni modificado ningún perfil externo ni cuenta de Google.
- La nueva página no debe publicarse hasta revisar y aprobar los cambios.
- No fusionar esta rama ni activar un despliegue manual mientras se quiera mantener intacta la web pública.
