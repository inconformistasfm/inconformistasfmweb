# Reproductor propio para audios de Archive.org

## Qué hace

- Si un programa tiene campo `archive` en `datos/programas.js`, abre el
  reproductor propio de la web (barra baja y compacta, parecida a la
  de iVoox, que se puede arrastrar por el título) desde **todos** sus
  botones de escucha:
  - la tarjeta de **Programas** («▶ Escuchar ahora»), en Todos y en
    Solo entrevistas;
  - el botón **Reproducir** de Entrevistas top;
  - los programas recientes de **Radio online**;
  - su ficha `/programa/NÚMERO/`.
  Vale para cualquier programa que se suba a Archive: basta añadirle el
  campo `archive`, sin tocar el código.
- El reproductor lleva reproducir/pausa, barra de progreso arrastrable
  con ratón y dedo, −15 s / +30 s, tiempo y duración, velocidad
  1× / 1,25× / 1,5× / 2× y recuerdo de la posición donde se dejó.
- Si no tiene `archive`, todo sigue como hasta ahora: iVoox, Spotify o enlace
  externo en la ventana flotante de siempre. Nada se rompe.
- Para que suene cuanto antes, al **pasar el ratón, tocar o enfocar**
  el botón de escucha se precarga solo el principio del audio (conexión
  con Archive y primer tramo, acotado a unos 45 s por delante, sin
  descargar el MP3 entero). Antes de ese gesto no se pide nada a
  Archive.org.
- La posición (y la velocidad elegida) se guardan en el propio navegador
  (`localStorage`). Sin cookies y sin analítica, como el resto de la web.
- Al cerrar el reproductor se guarda la posición y se descarga el audio;
  al volver a abrir ese programa sigue donde iba. Si el programa termina,
  la posición se borra y la próxima vez empieza de cero.
- Si se abre iVoox/Spotify, el reproductor propio se pausa (y al revés),
  para que no suenen dos cosas a la vez.

## Programas conectados

- **143 (Elisa Mishelle Dávalos)**:
  `inconformistas-fm-143-2014-09-20-elisa-mishelle-davalos`, 54:13.
- **144 (Laura Ordoñez)**:
  `inconformistas-fm-144-2014-09-27-laura-ordonez-2`, 55:17.
- **145 (Javier Calle)**: desconectado, su audio subido era en realidad
  el 144 de Laura Ordoñez; pendiente de encontrar el audio bueno.
- **146 (Martín Maez)**:
  `inconformistas-fm-146-2014-10-11-martin-maez`, 54:57.
- **147 (Ana Estaca)**:
  `inconformistas-fm-147-2014-10-18-ana-estaca`, 59:08.
- **148 (Speed Limit Cruise)**:
  `inconformistas-fm-148-2014-10-25-speed-limit-cruise`, 53:34.
- **149 (Mama Ladilla)**:
  `inconformistas-fm-149-2014-11-08-mama-ladilla`, 55:05.
- **150 (Luz Iglesias)**:
  `inconformistas-fm-150-2014-11-15-luz-iglesias`, 40:39.
- **151 (El Combate)**:
  `inconformistas-fm-151-2014-11-22-el-combate`, 53:50.
- **152 (Olaya Alcázar)**:
  `inconformistas-fm-152-2014-12-11-olaya-alcazar`, 49:14.
- **153 (Microteatro)**:
  `inconformistas-fm-153-2014-12-19-microteatro`, 59:36.
- **154 (Metro)**:
  `inconformistas-fm-154-2014-12-20-metro`, 55:41.
- **155 (Lucía Moro)**:
  `inconformistas-fm-155-2015-01-17-lucia-moro`, 55:47.
- **156 (El Sueño de Rocío)**:
  `inconformistas-fm-156-2015-01-23-el-sueno-de-rocio`, 56:37.
- **157 (La Herida del Tiempo)**:
  `inconformistas-fm-157-2015-01-27-la-herida-del-tiempo`, 28:37.
- **158 (Lara Morello)**:
  `inconformistas-fm-158-2015-01-30-lara-morello`, 54:53.
- **159 (Coppel y Vidas)**:
  `inconformistas-fm-159-2015-02-06-coppel-y-vidas`, 55:30.
- **160 (Lucía Moro y el Síndrome de Woyzeck)**:
  `inconformistas-fm-160-2015-02-17-lucia-moro-y-el-sindrome-de-woyzeck`,
  55:44.
- **161 (Blondays)**:
  `inconformistas-fm-161-2015-03-07-blondays`, 55:41.
- **162 (Nonno)**:
  `inconformistas-fm-162-2015-03-13-nonno`, 54:59.
- **163 (Patricia Develasco)**:
  `inconformistas-fm-163-2015-04-09-patricia-develasco`, 55:29.
- **215 (Balta Cano)**: `inconformistas-fm-215-balta-cano`, 53:49.
- **283 (Programa especial de cine)**: su audio real de Archive, ya sin
  marca de ejemplo.

## Cómo activarlo con audios reales de Archive

1. Sube el MP3 del programa a Archive.org.
2. En `datos/programas.js`, añade a la línea de ese programa el campo
   `archive`. Formato preferido, el enlace directo al archivo:

   ```json
   {"n":287,"titulo":"...","archive":"https://archive.org/download/IDENTIFICADOR/archivo.mp3"}
   ```

   El enlace directo se consigue en la ficha del item en Archive.org,
   en las opciones de descarga, copiando el enlace del MP3.
3. También valen `https://archive.org/details/IDENTIFICADOR` y
   `https://archive.org/embed/IDENTIFICADOR`: en ese caso la web busca el
   MP3 del item al pulsar Reproducir (una petición extra a Archive, solo
   en ese momento). El directo es más rápido y no depende de esa búsqueda.
4. Puedes dejar el campo `ivoox` como estaba: con `archive` presente manda
   el reproductor propio, y el enlace de iVoox queda de reserva.
5. **Sube la versión de la web** para que ningún navegador reutilice los
   datos o el código viejos de su caché (sin esto, la tarjeta puede seguir
   apuntando a iVoox y no abrir el reproductor, como pasó con el 215):

   ```text
   node scripts/subir-version-web.mjs 2026-12-28-archive2
   ```

   Usa una versión distinta cada vez (fecha y número de tanda vale).
   Hay que hacerlo también cuando cambien `assets/app.js`,
   `assets/estilos.css` o `datos/cancion-semana.js`.
6. Comprueba los datos con `node scripts/comprobar-datos.mjs` y regenera
   las fichas con `node scripts/generar-programas.mjs` (o deja que lo haga
   la automatización de siempre). Las fichas heredan la versión de la
   plantilla de `/programas/`, así que el orden 5 → 6 deja todo igual.

## Dónde está el código

- `assets/app.js`: bloque «reproductor propio para audios de Archive.org»
  (`abrirReproductorPropio`, `reproducirPrograma` le da prioridad) y las
  tarjetas de Programas/Radio online, que llaman a `reproducirPrograma`
  cuando el programa tiene `archive`.
- `assets/estilos.css`: bloque `.rp` al final del archivo.
- `datos/programas.js`: campo `archive` (y `ejemplo`, solo para pruebas).
- `scripts/comprobar-datos.mjs` y `scripts/generar-programas.mjs` conocen
  el campo nuevo.
- `scripts/subir-version-web.mjs`: pone la misma versión (`?v=...`) a app,
  datos y estilos en todas las páginas, contra la caché vieja.
