# Centro de Control — Inconformistas FM

Aplicación web adaptable a ordenador y móvil (PWA). Se sirve desde `/centro-control/` y utiliza el logotipo existente en `/img/logo.png`.

## Estado de esta primera entrega
- Interfaz responsive con navegación lateral y barra móvil.
- Formularios de noticias y programas, agenda y generador de textos para redes.
- Vista previa de noticia.
- Borradores guardados en el almacenamiento local del navegador.
- Preparada para instalarse como aplicación web (PWA).

## Importante: publicación GitHub todavía no conectada
Esta versión **no crea ramas ni publica cambios**. La pantalla GitHub explica el flujo previsto. Para habilitarlo de forma segura hace falta un backend (por ejemplo, Cloudflare Worker) con credenciales guardadas como secretos. Nunca se debe guardar un token de GitHub en el JavaScript del navegador.

Flujo previsto al completar la integración:
1. Enviar el contenido al backend autenticado.
2. Crear una rama nueva desde `main` para cada propuesta.
3. Guardar contenido y medios en esa rama.
4. Ejecutar validaciones y generar una vista previa aislada.
5. Esperar aprobación expresa antes de abrir/fusionar una PR. No se toca `main` automáticamente.

Los datos de esta primera versión permanecen en el navegador donde se crearon; todavía no se sincronizan entre dispositivos.
