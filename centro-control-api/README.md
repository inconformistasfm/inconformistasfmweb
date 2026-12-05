# Centro de Control Inconformistas FM

## Qué hay en esta rama
- Panel responsive/PWA: `centro-control/`
- API Worker para publicar propuestas en ramas independientes: `centro-control-api/worker.js`
- Workflow que comprueba la sintaxis del Worker: `.github/workflows/comprobar-centro-control.yml`
- Workflow de validación JSON para ramas `pruebas/centro-control/**`.

## Estado real
La interfaz prepara noticias, programas, agenda y textos de redes. Los borradores se guardan en el navegador; todavía no hay sincronización entre dispositivos. El envío a GitHub está implementado en el panel y el Worker, pero **no funcionará hasta desplegar el Worker y configurar sus secretos**.

Cada envío crea una rama nueva `pruebas/centro-control/...` desde `main` y guarda la propuesta JSON en `contenido-gestor/`. No escribe en `main`, no hace merge ni publica el contenido en la web pública.

## Despliegue seguro del Worker en Cloudflare
1. En Cloudflare, crea un Worker llamado `centro-control-inconformistas-api`.
2. Copia `centro-control-api/worker.js` como código del Worker y despliega.
3. En Settings > Variables and Secrets añade como **secrets**:
   - `GH_TOKEN`: Fine-grained Personal Access Token limitado al repositorio `inconformistasfm/inconformistasfmweb`, con Contents: Read and write y Metadata: Read.
   - `ADMIN_PASSWORD`: contraseña larga, exclusiva y difícil de adivinar.
4. Añade variables:
   - `GH_OWNER` = `inconformistasfm`
   - `GH_REPO` = `inconformistasfmweb`
   - `GH_BASE` = `main`
   - `ALLOWED_ORIGIN` = el origen exacto donde se aloje el panel (por ejemplo `https://inconformistasfm.es` si se publica allí).
5. Guarda y vuelve a desplegar. No pegues el token en el HTML, en GitHub como texto, ni en esta conversación.
6. En Centro de Control > GitHub y publicación, introduce la URL del Worker y la contraseña. La contraseña del panel queda en sessionStorage solo durante la sesión del navegador.

## Privacidad del panel
La API está protegida con contraseña y CORS. Eso **no oculta por sí solo la página HTML**: antes de publicar el panel en un dominio público, protégelo con Cloudflare Access (o equivalente) y permite únicamente tu correo/cuenta. No confíes en una contraseña escrita únicamente en JavaScript del navegador.

## Validación y vista previa
- GitHub Actions comprueba la estructura JSON en cada rama de propuesta.
- El Worker devuelve el nombre de la rama y un enlace a GitHub.
- Aún falta configurar un host de previews (por ejemplo Cloudflare Pages Preview Deployments) para abrir una versión renderizada de cada propuesta. El enlace de GitHub no es una vista previa de la web.
- Las propuestas son archivos de datos aislados; todavía no se integran en `datos/programas.js` ni en la portada. Eso requiere una fase de revisión y conversión adicional, también dentro de la rama.

## Imágenes
Se limita el envío a PNG/JPG/WebP de aproximadamente 600 KB para no superar los límites de la API de GitHub. Las imágenes se guardan como parte del JSON de propuesta; conviene migrarlas a un almacenamiento de objetos si se van a subir muchos carteles.
