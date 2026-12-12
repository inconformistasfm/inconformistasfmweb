/* =====================================================================
   LA CANCIÓN DE LA SEMANA  (una línea por canción)
   ---------------------------------------------------------------------
   CADA LUNES: copia la línea de ejemplo de abajo, pégala justo debajo de
   "window.CANCION_SEMANA_LISTA=[" (arriba del todo, la más nueva primero) y cambia
   sus datos. Cada línea termina con una coma.

   desde    -> el lunes en que se publica, en formato AAAA-MM-DD
   titulo   -> título de la canción
   artista  -> quien la canta
   spotify  -> enlace de la canción en Spotify
   cartel   -> ruta del cartel de esa semana (sube la imagen a /img/), por ejemplo /img/cancion-1.jpg
   texto    -> (opcional) una frase tuya sobre por qué la has elegido

   La web enseña sola la más reciente cuya fecha "desde" ya haya llegado,
   y calcula sola el sábado en que suena en el programa. Todas las
   canciones (la nueva y las anteriores) salen con su cartel en el menú
   «Canción de la semana». Si una línea no tiene texto, enlace o
   imagen, déjalos vacíos con "" y no pasa nada.
   ===================================================================== */

/* Lunes en que empieza la sección (antes de esa fecha se enseña el aviso "Estad atentos"). */
window.CANCION_SEMANA_INICIO="2026-12-14";

window.CANCION_SEMANA_LISTA=[
  /* EJEMPLO (bórralo o cámbialo cuando tengas la primera):
  {desde:"2026-12-14",titulo:"Título de la canción",artista:"Artista",spotify:"https://open.spotify.com/track/…",cartel:"/img/cancion-1.jpg",texto:""},
  */
];
