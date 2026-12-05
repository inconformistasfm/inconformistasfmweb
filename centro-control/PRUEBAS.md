# Vista previa aislada del Centro de Control

Esta rama contiene una preparación de prueba independiente. No modifica `main`, no despliega GitHub Pages y no cambia la web pública.

## Cómo se genera la prueba
Cada cambio en `centro-control/**` de esta rama ejecuta el workflow **Preparar vista previa del Centro de Control**. El workflow:
- comprueba que existen la interfaz, el manifiesto PWA, el service worker y el logotipo;
- busca patrones habituales de tokens incrustados;
- empaqueta la aplicación en un ZIP como artefacto descargable durante 14 días.

## Cómo abrir el paquete
1. En GitHub, entra en **Actions**.
2. Abre la ejecución más reciente de **Preparar vista previa del Centro de Control**.
3. En **Artifacts**, descarga `centro-control-preview`.
4. Descomprime el ZIP y abre `centro-control/index.html`.

La vista previa descargable no es todavía una URL pública ejecutable desde Pages. Para tener una URL de pruebas online sin tocar el despliegue actual hace falta habilitar un segundo alojamiento o un flujo de despliegue de previsualización independiente. No se debe utilizar `actions/deploy-pages` en esta rama porque podría sustituir el sitio publicado.

## Límites funcionales actuales
La interfaz guarda borradores en el almacenamiento local del navegador. La conexión de publicación necesita un backend seguro; no se debe introducir un token personal de GitHub en el HTML o JavaScript del navegador. El botón de envío a rama solo funcionará cuando se configure ese backend.


Última revisión: se comprueba la sintaxis del JavaScript del panel y del Worker antes de empaquetar el ZIP.
