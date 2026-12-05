# API segura del Centro de Control

Desplegar este Worker en Cloudflare desde la carpeta `centro-control-api`.

## Secrets obligatorios
- `GH_TOKEN`: Fine-grained PAT limitado a este repositorio con Contents: Read and write y Metadata: Read.
- `ADMIN_PASSWORD`: contraseña larga y única para el panel.

## Variables
Se incluyen en `wrangler.toml`: propietario/repositorio, rama base `main` y origen permitido. Ajustar ALLOWED_ORIGIN al dominio donde esté alojado el panel.

## Despliegue
1. Crear un Worker en Cloudflare y desplegar `worker.js`.
2. Configurar los dos secrets en Worker > Settings > Variables and Secrets.
3. Configurar CORS con el origen real del panel.
4. Copiar la URL del Worker en Centro de Control > GitHub y publicación.

La API crea una rama nueva `pruebas/centro-control/...` desde main y guarda cada propuesta como JSON en `contenido-gestor/noticias/` o `contenido-gestor/programas/`. Nunca escribe en main ni fusiona ramas. GitHub Actions valida los datos de cada rama.

**Límite de esta integración:** las propuestas quedan guardadas y validadas en su rama, pero todavía no se incorporan visualmente a la web ni generan una URL de previsualización desplegada. Para eso hay que conectar un despliegue de previews (Cloudflare Pages) con credenciales de tu cuenta. No se debe fusionar nada automáticamente.
