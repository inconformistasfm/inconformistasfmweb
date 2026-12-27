# Reproductor propio para audios de Archive.org

Rama de prueba `reproductor-propio-archive-2026-12-27`. **No está publicado**:
la web sigue saliendo de `main` hasta que Juanma apruebe fusionar.

## Qué hace

- Si un programa tiene campo `archive` en `datos/programas.js`, su botón
  **Reproducir / Escuchar ahora** abre el reproductor propio de la web
  (compacto, flotante, con los colores de Inconformistas FM): reproducir/pausa,
  barra de progreso, −15 s / +30 s, tiempo y duración, velocidad
  1× / 1,25× / 1,5× / 2× y recuerdo de la posición donde se dejó.
- Si no tiene `archive`, todo sigue como hasta ahora: iVoox, Spotify o enlace
  externo en la ventana flotante de siempre. Nada se rompe.
- El audio **solo se carga al pulsar Reproducir**: antes de ese clic el
  reproductor ni existe en la página y no se pide nada a Archive.org.
- La posición (y la velocidad elegida) se guardan en el propio navegador
  (`localStorage`). Sin cookies y sin analítica, como el resto de la web.
- Al cerrar el reproductor se guarda la posición y se descarga el audio;
  al volver a abrir ese programa sigue donde iba. Si el programa termina,
  la posición se borra y la próxima vez empieza de cero.
- Si se abre iVoox/Spotify, el reproductor propio se pausa (y al revés),
  para que no suenen dos cosas a la vez.

## Programa 215 conectado de verdad

El programa **215 (Balta Cano)** lleva ya su audio real de Archive.org
(`inconformistas-fm-215-balta-cano`, 53:49) sin marca de ejemplo: es el
primero de los que faltaban en la web. Al fusionar esta rama sonará con
el reproductor propio.

## Ejemplo incluido (fácil de quitar)

El programa **283** lleva `"archive"` con su audio real de Archive.org y
`"ejemplo":true`, por eso se ve la marca **EJEMPLO** en la lista, en su ficha
y en el reproductor. Para quitar el ejemplo basta borrar de su línea en
`datos/programas.js` estos dos campos:

```text
,"archive":"https://archive.org/download/inconformistas-fm-21-11-2026-audio-homogeneizado/InconformistasFM_21-11-2026_audio_homogeneizado.mp3","ejemplo":true
```

y regenerar las fichas (`node scripts/generar-programas.mjs`), o dejar el
`archive` sin el `ejemplo` si se quiere que el 283 se quede ya con el
reproductor propio de forma definitiva.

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
5. Comprueba los datos con `node scripts/comprobar-datos.mjs` y regenera
   las fichas con `node scripts/generar-programas.mjs` (o deja que lo haga
   la automatización de siempre) para que el botón de la ficha
   `/programa/NÚMERO/` también abra el reproductor propio.

## Dónde está el código

- `assets/app.js`: bloque «reproductor propio para audios de Archive.org»
  (`abrirReproductorPropio`, `reproducirPrograma` le da prioridad).
- `assets/estilos.css`: bloque `.rp` al final del archivo.
- `datos/programas.js`: campo `archive` (y `ejemplo`, solo para pruebas).
- `scripts/comprobar-datos.mjs` y `scripts/generar-programas.mjs` conocen
  el campo nuevo.
