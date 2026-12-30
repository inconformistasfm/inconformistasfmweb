var EMISORA="https://srv7041.dns-lcinternet.com/8042/stream";
var PLAYER_RADIO="http://player.lcinternet.es/v9/cc439_id695/";
var BLOG="https://inconformistasfm.blogspot.com/";
var IVOOX="https://www.ivoox.com/podcast-inconformistas-fm_sq_f166496_1.html";
var SPOTIFY="https://open.spotify.com/show/033ZIDvFkeMDc9u050J6yr";
/* Recursos locales: la web busca automáticamente archivos con nombres
   cancion1.mp3, cancion2.mp3... y foto1.jpg, foto2.jpg...
   No hace falta modificar este HTML al añadir más archivos. */
var CANCIONES=Array.from({length:50},function(_,i){return "audio/cancion"+(i+1)+".mp3";});
var GALERIA=[];
var GALERIA_CARGADA=false;
var RECURSOS_INICIADOS=false;
var RECURSOS_CARGADOS=false;
var MAX_RECURSOS=50;


/* Los programas viven en /datos/programas.js (una línea por programa, ver instrucciones allí).
   Aquí se convierten al formato interno
   [nº, título, iVoox, audio antiguo, blog, Spotify, Archive, ejemplo].
   Los que tienen "desde" en el futuro quedan pendientes y aparecen solos a esa hora. */
var P=[], P_PENDIENTES=[];
(function(){
  var datos=Array.isArray(window.PROGRAMAS)?window.PROGRAMAS:[];
  if(!datos.length && window.console) console.error("No se han cargado los programas: revisa /datos/programas.js");
  var ahora=new Date();
  datos.forEach(function(d){
    if(!d || typeof d.n!=="number") return;
    var fila=[d.n,d.titulo,d.ivoox||null,d.audio||null,d.blog||null,d.spotify||null,d.archive||null,!!d.ejemplo];
    if(d.desde && new Date(d.desde)>ahora) P_PENDIENTES.push({fila:fila,cuando:new Date(d.desde)});
    else P.push(fila);
  });
  P.sort(function(a,b){return b[0]-a[0];});
  if(P_PENDIENTES.length){
    var relojProgramas=window.setInterval(function(){
      var ya=new Date(), salieron=false;
      P_PENDIENTES=P_PENDIENTES.filter(function(x){
        if(x.cuando>ya) return true;
        P.push(x.fila); salieron=true; return false;
      });
      if(!salieron) return;
      P.sort(function(a,b){return b[0]-a[0];});
      if(document.getElementById("lista") && typeof pintarProgramas==="function"){
        var q=document.getElementById("q"); pintarProgramas(q?q.value:"");
      }
      var cifra=document.querySelector(".cifras div b"); if(cifra) cifra.textContent=String(P.length);
      if(!P_PENDIENTES.length) window.clearInterval(relojProgramas);
    },15000);
  }
})();


var FOTO_BAREI="/img/barei.jpg";
var FOTO_CHENOA="/img/chenoa.jpg";
var FOTO_MERCHE="/img/merche.jpg";
var FOTO_NATALIA="/img/natalia.jpg";
var FOTO_VILLALON="/img/villalon.jpg";

var COLAB=[
  ["Barei","http://www.bareimusic.com/","Música",FOTO_BAREI],
  ["María Villalón","https://mariavillalon.org/","Música",FOTO_VILLALON],
  ["Natalia","http://nataliaoficial.com/","Música",FOTO_NATALIA],
  ["Merche","https://www.youtube.com/user/MercheCanalOficial","Música",FOTO_MERCHE],
  ["Chenoa","http://chenoa.net/","Música",FOTO_CHENOA]
];

function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}

function dias(){var h=new Date();h.setHours(0,0,0,0);return Math.round((new Date(2026,9,3)-h)/86400000);}
function saludo(){
  var d=dias();
  if(d>1) return "Quedan <b>"+d+" días</b> para el estreno de la nueva temporada";
  if(d===1) return "<b>Mañana</b> arranca la nueva temporada";
  if(d===0) return "<b>¡Hoy!</b> arranca la nueva temporada";
  return "Nueva temporada <b>en antena</b>";
}

var vistas={};

/* ---------- LA CANCIÓN DE LA SEMANA (datos en /datos/cancion-semana.js) ---------- */
function csEsc(t){return String(t==null?"":t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function csFecha(iso){var p=String(iso).slice(0,10).split("-");return new Date(+p[0],+p[1]-1,+p[2]);}
function csLarga(d,conAnio){return d.toLocaleDateString("es-ES",{weekday:"long",day:"numeric",month:"long",year:conAnio?"numeric":undefined}).replace(",","");}
function csHoyMadrid(){
  try{
    var p=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Madrid",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
    var v={};p.forEach(function(x){v[x.type]=x.value;});
    return v.year+"-"+v.month+"-"+v.day;
  }catch(e){var h=new Date();return h.getFullYear()+"-"+String(h.getMonth()+1).padStart(2,"0")+"-"+String(h.getDate()).padStart(2,"0");}
}
function csDatos(){
  var hoyClave=csHoyMadrid(),hoy=csFecha(hoyClave);
  var lista=(window.CANCION_SEMANA_LISTA||[]).filter(function(c){return c&&c.titulo&&c.desde&&String(c.desde).slice(0,10)<=hoyClave;})
    .sort(function(a,b){return String(b.desde).localeCompare(String(a.desde));});
  return {hoy:hoy,lista:lista};
}
function csYoutubeId(c){var m=String(c&&c.youtube||"").match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);return m?m[1]:"";}
function csSuena(c,hoy){var sab=csFecha(c.desde);sab.setDate(sab.getDate()+5);return sab>=hoy?"Suena el "+csLarga(sab)+" a las 19:30":"Sonó el "+csLarga(sab);}
function cancionSemanaHTML(){
  var d=csDatos();
  if(!d.lista.length){
    var hoy=csHoyMadrid();
    if(hoy>="2026-12-14")return "";
    return '<aside class="cancion-mini cancion-mini-poster" aria-label="Nueva sección: la canción de la semana">'+
      '<img class="cm-poster" src="/img/cancion-semana-original.webp" alt="Nueva sección: La canción de la semana. Cada lunes, una canción. Cada sábado, suena en el programa." loading="eager" decoding="async">'+
      '</aside>';
  }
  var c=d.lista[0],img=c.cartel||c.imagen,url=c.spotify||c.enlace,yt=csYoutubeId(c),destino=yt?("https://www.youtube.com/watch?v="+yt):url;
  return '<aside class="cancion-mini cancion-mini-poster" aria-label="Canción de la semana">'+
    (img?'<a class="cm-poster-link" href="'+csEsc(destino||'#')+'" onclick="'+(yt?("return abrirYoutube('"+yt+"')"):"return abrirSpotify(this.href)")+'" aria-label="'+(yt?"Ver el vídeo de ":"Escucha ")+csEsc(c.titulo)+' de '+csEsc(c.artista)+(yt?" y oírla entera":"")+'"><img class="cm-poster" src="'+csEsc(img)+'" alt="Cartel de '+csEsc(c.titulo)+' — '+csEsc(c.artista)+'"></a>':'<div class="cm-disco" aria-hidden="true">♪</div>')+
    (!img?'<h2 id="titulo-cancion-semana" class="cm-titulo cm-cancion">'+csEsc(c.titulo)+'</h2>':'')+
    (!img&&c.artista?'<p class="cm-artista">'+csEsc(c.artista)+'</p>':'')+
    (img&&(url||yt)?'<p class="cm-instruccion">'+(yt?"Pulsa en la imagen para ver el vídeo y oírla entera":"Pulsa en la imagen para escuchar")+'</p>':'')+
    '<a class="btn rosa cm-proponer" href="/cancion-de-la-semana/?proponer=1">🎵 Elige la canción de la semana</a>'+
    '</aside>';
}
function csSugerenciasHTML(){
  return '<section class="cs-sugerencias" aria-labelledby="cs-sugerencias-titulo">'+
    '<h2 id="cs-sugerencias-titulo" class="cs-sugerencias-sr">Propón la canción de la semana</h2>'+
    '<button class="btn rosa cs-sugerencias-toggle" id="csSugerenciasToggle" type="button" aria-expanded="false" aria-controls="csSugerenciasPanel">🎵 Elige la canción de la semana</button>'+
    '<div class="cs-sugerencias-panel" id="csSugerenciasPanel" hidden>'+
    '<p class="cs-sugerencias-intro">¿Y si la próxima la eliges tú? Propón un artista y una canción para una próxima semana. Leemos todas las propuestas y elegimos una; no es una votación, así que convéncenos.</p>'+
    '<form class="form cs-sugerencias-form" id="csSugerenciasForm" novalidate>'+
      '<div class="cs-campo"><label for="csNombre">Tu nombre</label><input id="csNombre" name="nombre" type="text" maxlength="80" autocomplete="name" placeholder="¿Cómo te llamas?"></div>'+
      '<div class="cs-campo"><label for="csEmail">Tu correo electrónico <span aria-hidden="true">*</span></label><input id="csEmail" name="email" type="email" maxlength="120" autocomplete="email" placeholder="tu@correo.com" required></div>'+
      '<div class="cs-campo"><label for="csArtista">Artista <span aria-hidden="true">*</span></label><input id="csArtista" name="artista" type="text" maxlength="100" placeholder="Nombre del artista o grupo" required></div>'+
      '<div class="cs-campo"><label for="csCancion">Canción <span aria-hidden="true">*</span></label><input id="csCancion" name="cancion" type="text" maxlength="120" placeholder="Título de la canción" required></div>'+
      '<div class="cs-campo cs-campo-ancho"><label for="csEnlace">Enlace a la canción <span class="cs-opcional">(opcional)</span></label><input id="csEnlace" name="enlace" type="url" maxlength="300" inputmode="url" placeholder="Spotify, YouTube…"></div>'+
      '<div class="cs-campo cs-campo-ancho"><label for="csMotivo">¿Por qué propones esta canción? <span aria-hidden="true">*</span></label><textarea id="csMotivo" name="motivo" rows="4" maxlength="800" placeholder="Cuéntanos qué tiene esta canción…" required></textarea></div>'+
      '<div class="cs-trampa" aria-hidden="true"><label for="csEmpresa">Empresa</label><input id="csEmpresa" name="empresa" type="text" tabindex="-1" autocomplete="off"></div>'+
      '<div class="cs-sugerencias-acciones"><button class="btn rosa" id="csEnviar" type="submit">Enviar propuesta</button></div>'+
      '<p class="pistanota cs-sugerencias-aviso" id="csAviso" role="status" aria-live="polite">Al enviar, tu propuesta llegará a nuestro correo mediante EmailJS. Solo usaremos tus datos para leerla y, si hace falta, responderte. <a href="/privacidad/">Privacidad</a></p>'+
    '</form></div></section>';
}
vistas["cancion-de-la-semana"]=function(){
  var d=csDatos(),todas=(window.CANCION_SEMANA_LISTA||[]).filter(function(c){return c&&c.titulo&&c.desde;}).sort(function(a,b){return String(b.desde).localeCompare(String(a.desde));});
  var actual=d.lista.length?d.lista[0]:(todas.length?todas[0]:null);
  var anteriores=actual?todas.filter(function(c){return c!==actual&&String(c.desde)<String(actual.desde);}):todas;
  var actualHTML="",archivoHTML="";
  if(actual&&String(actual.desde).slice(0,10)>csHoyMadrid()){
    actualHTML='<article class="cs-actual cs-por-desvelar"><h2>La canción de esta semana</h2><div class="cs-desvelar"><span aria-hidden="true">🎵</span><h3>El 14 de diciembre desvelamos la canción de la semana</h3><p>Muy pronto descubrirás qué canción hemos elegido. ¡Atento a Inconformistas FM!</p></div></article>';
  }else if(actual){
    var img=actual.cartel||actual.imagen,url=actual.spotify||actual.enlace,yt=csYoutubeId(actual),destino=yt?("https://www.youtube.com/watch?v="+yt):url,f=csFecha(actual.desde);
    actualHTML='<article class="cs-actual"><h2>La canción de esta semana</h2><p class="intro">Cada semana, una canción para escuchar y descubrir.</p>'+(img&&destino?'<a class="cs-actual-cartel" href="'+csEsc(destino)+'" onclick="'+(yt?("return abrirYoutube('"+yt+"')"):"return abrirSpotify(this.href)")+'" aria-label="'+(yt?"Ver el vídeo de ":"Escuchar ")+csEsc(actual.titulo)+' de '+csEsc(actual.artista)+(yt?" y oírla entera":" en Spotify")+'"><img src="'+csEsc(img)+'" alt="Cartel de '+csEsc(actual.titulo)+' — '+csEsc(actual.artista)+'"></a>':(img?'<img class="cs-actual-cartel-img" src="'+csEsc(img)+'" alt="Cartel de '+csEsc(actual.titulo)+'">':''))+'<h3>'+csEsc(actual.titulo)+'</h3>'+(actual.artista?'<p class="cs-artista">'+csEsc(actual.artista)+'</p>':'')+'<p class="cs-pub">Publicada el '+csEsc(csLarga(f,true))+'</p>'+(yt?'<p class="cs-pub">Pulsa el cartel para ver el vídeo y oírla entera</p>':'')+(url?'<a class="cs-btn" href="'+csEsc(url)+'" target="_blank" rel="noopener">▶ Escucharla en Spotify</a>':'')+'</article>';
  }else{
    actualHTML='<div class="nota"><p>La próxima canción de la semana estará disponible muy pronto.</p></div>';
  }
  if(anteriores.length){
    archivoHTML='<div class="cs-archivo-grid">'+anteriores.map(function(c){
      var foto=c.cartel||c.imagen,enlace=c.spotify||c.enlace,yt=csYoutubeId(c),destino=yt?("https://www.youtube.com/watch?v="+yt):enlace,fecha=csFecha(c.desde);
      return '<article class="cs-archivo-card">'+(foto&&destino?'<a class="cs-archivo-imagen" href="'+csEsc(destino)+'" onclick="'+(yt?("return abrirYoutube('"+yt+"')"):"return abrirSpotify(this.href)")+'" aria-label="'+(yt?"Ver el vídeo de ":"Escuchar ")+csEsc(c.titulo)+' de '+csEsc(c.artista)+(yt?" y oírla entera":"")+'"><img src="'+csEsc(foto)+'" alt="Cartel de '+csEsc(c.titulo)+'" loading="lazy" decoding="async"></a>':(foto?'<img class="cs-archivo-imagen-sinlink" src="'+csEsc(foto)+'" alt="Cartel de '+csEsc(c.titulo)+'" loading="lazy" decoding="async">':'<div class="cs-sinfoto">♫</div>'))+'<h3>'+csEsc(c.titulo)+'</h3>'+(c.artista?'<p>'+csEsc(c.artista)+'</p>':'')+'<small>'+csEsc(csLarga(fecha,true))+'</small>'+(enlace?'<a class="cs-archivo-boton" href="'+csEsc(enlace)+'" target="_blank" rel="noopener">▶ Escucharla en Spotify</a>':'')+'</article>';
    }).join("")+'</div>';
  }else{
    archivoHTML='<div class="nota"><p>Aún no hay canciones anteriores. Cada semana iremos incorporando aquí sus carteles para que puedas volver a escucharlas.</p></div>';
  }
  return '<section class="seccion"><div class="wrap"><h1>La canción de la semana</h1>'+actualHTML+csSugerenciasHTML()+'<section class="cs-anteriores"><h2>Canciones de semanas anteriores</h2>'+archivoHTML+'</section></div></section>';
};
vistas.inicio=function(){
  var anuncioEspecialHTML='';
  var ahora=new Date();
  var fechaEntrevista=new Date(2026,9,10,20,30,0);
  {
    var fechaPublicacionLorca=new Date("2026-10-17T20:30:00");
    var lorcaYaEmitido=ahora>=fechaPublicacionLorca;
    var hoyL=new Date();hoyL.setHours(0,0,0,0);
    var diasL=Math.round((new Date(2026,9,17)-hoyL)/86400000);
    var textoL=diasL>1?"QUEDAN "+diasL+" DÍAS":(diasL===1?"QUEDA 1 DÍA":"¡HOY ES EL DÍA!");
    anuncioEspecialHTML=
    '<div class="anuncio-especial anuncio-rock" style="background:var(--papel);border:3px solid var(--tinta);border-radius:22px;padding:22px;margin-top:18px;box-shadow:var(--dura);display:grid;grid-template-columns:130px minmax(0,1fr);gap:18px;align-items:center">'+
      '<img src="/img/anuncio-1.jpg" alt="Cartel del programa de Inconformistas FM sobre bandas de rock" style="width:100%;max-width:130px;height:auto;object-fit:contain;border-radius:16px;border:3px solid var(--tinta)"/><div>'+
      '<div style="margin:0 0 10px"><span style="display:inline-block;color:#fff;font-weight:700;font-size:13px;padding:4px 12px;border-radius:20px;margin:0 8px 8px 0;background:var(--turquesa)">PRÓXIMO PROGRAMA</span><span id="contador-dias-rock" style="display:inline-block;color:#fff;font-weight:700;font-size:13px;padding:4px 12px;border-radius:20px;margin:0 8px 8px 0;background:var(--frambuesa)"></span></div>'+
      '<h3 style="margin:0 0 8px">Bandas de rock que cambiaron su formación</h3>'+
      '<p style="margin:0 0 8px;color:var(--suave);line-height:1.45">En el próximo programa de <b>Inconformistas FM</b> hablaremos de bandas de rock que han cambiado su composición durante su carrera, como Nightwish, Metallica, AC/DC, Black Sabbath, Pink Floyd y Mägo de Oz.</p>'+
      '<p style="margin:0;color:var(--suave);line-height:1.45">Además, os daremos un avance del programa especial de la Noche de las Ánimas.</p>'+
      '<p style="margin:10px 0 0;font-weight:700">Sábado 24 de octubre a las 19:30 · Radio Villalba 107.4 FM y en nuestra web.</p>'+
      '</div></div>'+
    '<section aria-labelledby="titulo-ultimos-programas" style="margin:34px 0 0;padding:0 0 0 14px;border-left:5px solid var(--frambuesa);">'+
      '<h2 id="titulo-ultimos-programas" style="margin:0;color:var(--tinta);font-size:clamp(22px,3vw,30px);line-height:1.2;font-weight:800;letter-spacing:-.4px;">Últimos programas y entrevistas</h2>'+
      '<p style="margin:7px 0 0;color:var(--suave);font-size:15px;line-height:1.5;">Vuelve a escuchar nuestros especiales, entrevistas y protagonistas.</p>'+
    '</section>'+
    '<div class="fila-noticias-portada" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:26px;margin-top:20px;align-items:stretch">'+
      '<article class="anuncio-especial" style="background:var(--papel);border:1px solid var(--borde, var(--tinta));border-radius:18px;padding:20px;box-shadow:0 6px 20px rgba(0,0,0,.07);min-width:0;display:flex;flex-direction:column">'+
        '<img src="/img/anuncio-2.jpg" alt="La Década Prodigiosa" style="display:block;width:100%;height:160px;object-fit:contain;object-position:center;border-radius:12px;border:1px solid var(--tinta);background:var(--fondo);margin-bottom:14px">'+
        '<span style="display:inline-block;align-self:flex-start;color:#fff;font-weight:700;font-size:10px;padding:3px 8px;border-radius:20px;margin:0 0 8px;background:var(--turquesa)">ENTREVISTA</span>'+
        '<h3 style="font-size:18px;line-height:1.35;margin:0 0 12px">La Década Prodigiosa</h3>'+
        '<p style="margin:0 0 14px;color:var(--suave);font-size:14px;line-height:1.65">Entrevistamos a Javier Enzo, director y una de las voces de la formación, que lleva 41 años en activo. Repasamos su trayectoria y sus recomendaciones musicales.</p>'+
        '<div style="margin-top:auto;padding-top:16px"><a href="https://go.ivoox.com/rf/181945402" onclick="return abrirIvoox(this.href)" style="display:inline-block;color:#fff;font-weight:700;font-size:11px;padding:8px 12px;border-radius:20px;background:var(--turquesa);text-decoration:none">Escuchar</a></div>'+
      '</article>'+
      '<article class="anuncio-especial" style="background:var(--papel);border:1px solid var(--borde, var(--tinta));border-radius:18px;padding:20px;box-shadow:0 6px 20px rgba(0,0,0,.07);min-width:0;display:flex;flex-direction:column">'+
        '<img src="https://inconformistasfm.es/fotos-programas/276/portada.jpg" alt="Entrevista a Esther Williams" style="display:block;width:100%;height:160px;object-fit:contain;object-position:center;border-radius:12px;border:1px solid var(--tinta);background:var(--fondo);margin-bottom:14px" loading="lazy">'+
        '<span style="display:inline-block;align-self:flex-start;color:#fff;font-weight:700;font-size:10px;padding:3px 8px;border-radius:20px;margin:0 0 8px;background:var(--turquesa)">ENTREVISTA</span>'+
        '<h3 style="font-size:18px;line-height:1.35;margin:0 0 12px">Esther Williams</h3>'+
        '<p style="margin:0 0 14px;color:var(--suave);font-size:14px;line-height:1.65">Recuperamos la entrevista a Esther Williams, publicada en Inconformistas FM, para volver a disfrutar de la conversación y sus historias.</p>'+
        '<div style="margin-top:auto;padding-top:16px"><a href="https://go.ivoox.com/rf/181576456" onclick="return abrirIvoox(this.href)" style="display:inline-block;color:#fff;font-weight:700;font-size:11px;padding:8px 12px;border-radius:20px;background:var(--turquesa);text-decoration:none">Escuchar</a></div>'+
      '</article>'+
    '</div>' + '<style>.fila-noticias-portada article{gap:0}.fila-noticias-portada article h3{overflow-wrap:anywhere}.fila-noticias-portada article p{max-width:42ch}@media(max-width:760px){.fila-noticias-portada{grid-template-columns:1fr!important;gap:20px!important;margin-top:24px!important}.fila-noticias-portada article{padding:18px!important}}@media(min-width:761px) and (max-width:1000px){.fila-noticias-portada{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:22px!important}.fila-noticias-portada article:first-child{grid-column:1/-1}}.fila-noticias-portada article{display:grid!important;grid-template-columns:minmax(88px,32%) minmax(0,1fr)!important;grid-template-rows:auto auto auto 1fr auto;column-gap:14px!important;align-content:start}.fila-noticias-portada article>img{grid-column:1!important;grid-row:1 / span 5!important;width:100%!important;height:auto!important;max-height:190px!important;object-fit:contain!important;object-position:center!important;margin:0!important;align-self:start}.fila-noticias-portada article>:not(img){grid-column:2!important;min-width:0}.fila-noticias-portada article>span{align-self:start}.fila-noticias-portada article h3{font-size:17px!important;margin-bottom:8px!important}.fila-noticias-portada article p{font-size:13px!important;line-height:1.5!important;margin-bottom:10px!important}.fila-noticias-portada article>div{margin-top:8px!important;padding-top:4px!important;align-self:end}@media(max-width:400px){.fila-noticias-portada article{grid-template-columns:minmax(78px,30%) minmax(0,1fr)!important;column-gap:10px!important;padding:14px!important}.fila-noticias-portada article h3{font-size:16px!important}} @media(max-width:760px){.anuncio-rock{grid-template-columns:100px minmax(0,1fr)!important;gap:14px!important;padding:16px!important;align-items:start!important}.anuncio-rock>img{grid-column:1!important;grid-row:1!important;width:100%!important;max-width:100px!important;height:auto!important;max-height:none!important;object-fit:contain!important;margin:0!important}.anuncio-rock>div{grid-column:2!important;min-width:0!important}} </style>' + '<div class="acciones" style="margin-top:22px"><a class="btn blanco" href="/programas/">🎧 Todos los programas</a></div>';
  }
  return '<section class="seccion hero"><div class="wrap">'+
    '<span class="hola">'+saludo()+'</span>'+
    '<div class="hero-top"><div class="hero-copy">'+
    '<p class="marca-nombre">Inconformistas FM</p>'+
    '<h1>Las mejores entrevistas, sábado a sábado.'+
      '<span class="sub">Música, cultura, entrevistas y actualidad con humor y sin censura. Sábados a las 19:30 en Radio Villalba, 107.4 FM. Desde 2010.</span></h1>'+
    '</div>'+

    '<div class="hero-aside">'+cancionSemanaHTML()+
    '<div class="radio">'+
      '<div class="radiotop"><span class="luz" id="luz"></span><b>Sintoniza el dial</b><span>mueve la ruedecita hasta el 107.4</span></div>'+
      '<div class="radiobody">'+
        '<div class="pantalla"><span class="freq" id="freq">88.0<small>FM</small></span></div>'+
        '<p class="estado" id="estado">Solo se oye ruido… sigue girando.</p>'+ 
        '<div class="pista">'+
          '<div class="rayas"></div><div class="marca74"></div><div class="aguja" id="aguja" style="left:0%"></div>'+ 
          '<input class="dial" id="dial" type="range" min="880" max="1080" step="1" value="880" aria-label="Dial de 88.0 a 108.0 FM">'+
        '</div>'+ 
        '<p class="pistanota">Arrástralo con el ratón, con el dedo o con las flechas del teclado.</p>'+ 
        '<div class="acciones"><a class="btn rosa" id="btnDirecto" href="#" onclick="return iniciarRadio();">Escuchar en directo</a>'+ 
        '<a class="btn blanco" href="/programas/">Ver los programas</a></div>'+ 
      '</div>'+ 
    '</div>'+
    '</div>'+
    '</div>'+
    anuncioEspecialHTML+
    '<div class="cifras">'+
      '<div><b>'+P.length+'</b><small>programas emitidos</small></div>'+
      '<a class="cifra-enlace" href="#" onclick="return iniciarRadio();"><b>107.4 FM</b><small>sábados a las 19:30 · Escuchar en directo</small></a>'+
      '<div><b>2010</b><small>en antena desde 2010</small></div>'+
    '</div>'+

  '</div></section>';
};

vistas.noticias=function(){return '<section class="seccion"><div class="wrap"><h2>Noticias de Collado Villalba</h2><p class="intro">Noticias recientes de Collado Villalba recogidas de publicaciones que aparecen en Google News.</p><p class="noticias-actualizacion" id="noticiasActualizacion">Actualizando…</p><ul class="noticias-lista" id="noticiasLista"><li class="noticias-cargando">Buscando las últimas noticias de Villalba…</li></ul><div class="nota" style="margin-top:18px"><p>La sección se actualiza automáticamente cada 10 minutos. Las noticias son recopiladas de otros medios y publicaciones externas. Inconformistas FM no redacta ni controla esos contenidos y no se hace responsable de su exactitud, opiniones, errores u omisiones. Al pulsar una noticia se abre el medio que la publicó.</p></div></div></section>';};

vistas.programas=function(){
  return '<section class="seccion"><div class="wrap">'+
    '<h2>Programas</h2>'+
    '<div class="filtros-programas" role="group" aria-label="Filtrar programas">'+
      '<button type="button" class="filtro-programa activa" data-vista="todos" aria-pressed="true" onclick="return cambiarVistaProgramas(\'todos\')">Todos</button>'+
      '<button type="button" class="filtro-programa" data-vista="entrevistas" aria-pressed="false" aria-label="Solo entrevistas" onclick="return cambiarVistaProgramas(\'entrevistas\')"><span class="etiqueta-larga">Solo entrevistas</span><span class="etiqueta-corta">Entrevistas</span></button>'+
      '<button type="button" class="filtro-programa" data-vista="top" aria-pressed="false" aria-label="Entrevistas top" onclick="return cambiarVistaProgramas(\'top\')"><span class="etiqueta-larga">⭐ Entrevistas top</span><span class="etiqueta-corta">⭐ Top</span></button>'+
    '</div>'+
    '<div class="buscador"><input id="q" type="search" placeholder="🔍  Buscar programa" autocomplete="off" aria-label="Buscar programa"></div>'+
    '<p class="contador" id="contador" aria-live="polite"></p>'+
    '<div id="topProgramas"></div>'+
    '<ul class="progs" id="lista"></ul>'+
  '</div></section>';
};

vistas.programa=function(){return document.getElementById("main").innerHTML;};
vistas.fotosprograma=function(){
  var qs=location.search.slice(1);
  var params=new URLSearchParams(qs);
  var numero=params.get('programa')||'';
  var programa=P.find(function(x){return String(x[0])===String(numero);});
  var nombre=programa?programa[1]:('Programa '+numero);
  return '<section class="seccion"><div class="wrap">'+
    '<a class="btn blanco" href="/programas/">← Volver a programas</a>'+
    '<h2 style="margin-top:22px">📷 Fotos · '+esc(nombre)+'</h2>'+
    '<p class="intro" id="estadoFotos">Cargando las fotos del programa…</p>'+
    '<div id="galeriaPrograma" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,240px));gap:14px;margin-top:20px"></div>'+
  '</div></section>';
};

vistas.equipo=function(){
  var antiguos=[
    ["Flavia Bertolini","Estudiante de periodismo. Llegó desde Sorda FM en el verano de 2012 y puso la cordura del equipo."],
    ["Adrián Pérez","Fotógrafo desde los nueve años y titulado en realización audiovisual. La mirada del programa."],
    ["Beatriz Garrandés","Periodista (TVE, La Razón, Proyecto Khalo, Diagonal). Trajo rock, música de los Balcanes y planes culturales."],
    ["Natalia Tapia","Uno de los pilares del programa, siempre buscando entrevistas nuevas. Lo dejó a mediados de 2013."],
    ["Sergio Hernández","Responsable de todo lo responsable y, sobre todo, de mantener a raya al equipo."],
    ["David León","Responsable de televisión: el gourmet de la tele."],
    ["Verónica Ramos","Seis meses de alegría malagueña en el estudio."],
    ["Rebecca Newey","Es una artista multidisciplinar con más de tres décadas de trayectoria en el mundo de la interpretación, habiendo trabajado en teatro, cine y televisión."]
  ].map(function(a){return '<div><b>'+esc(a[0])+'</b><p>'+esc(a[1])+'</p></div>';}).join("");

  return '<section class="seccion"><div class="wrap">'+
    '<h2>Equipo</h2>'+
    '<p class="intro">Las personas que hacen esto posible, semana tras semana.</p>'+
    '<div class="ficha juanma-ficha"><img class="juanma-foto" src="foto2.jpg" alt="Juanma Hontoria, director y locutor de Inconformistas FM"><div class="juanma-datos"><h3>Juanma Hontoria</h3><div><span class="rol">Director y locutor</span></div>'+
      '<p>Juan Manuel Hontoria nació en Madrid el 27 de abril de 1982 y, como buena parte de la generación de Naranjito, vivió de cerca los cambios de la sociedad española. Estudió EGB en el colegio público Miguel Delibes y después en el IES María Guerrero, en Collado Villalba.</p>'+
      '<p>Su vida ha transcurrido entre música y castings de programas como Operación Triunfo o Gente de Primera; hoy es funcionario del Ayuntamiento de Collado Villalba. Llegó a la radio por casualidad y, después de tantos programas, ya no sabría vivir sin ella.</p></div></div>'+
    '<div class="ficha juanma-ficha"><img class="juanma-foto" src="aurora.jpg" alt="Aurora Sánchez, locutora de Inconformistas FM"><div class="juanma-datos"><h3>Aurora Sánchez</h3><div><span class="rol uva">Locutora</span></div>'+
      '<p>Historiadora, ayuda imprescindible en el programa, nos trae semana tras semana una sección de actualidad, con recomendaciones culturales.</p></div></div>'+
    '<div class="ficha"><h3>Han pasado por aquí</h3><div class="antiguos">'+antiguos+'</div>'+
      '<p style="margin-top:22px">Gracias a todos los artistas que han participado y participarán en este proyecto.</p></div>'+
  '</div></section>';
};

vistas.madrinas=function(){
  var v=[["Natalia",384],["María Villalón",228],["Verónica Romero",41],["Merche",18],["Angy",8],["Ainhoa",5],["Georgina",5],["Vega",2],["Otros",10]];
  var filas=v.map(function(x){
    return '<div class="voto"><span>'+esc(x[0])+'</span><b>'+x[1]+'</b><span class="barra"><i style="width:'+Math.round(x[1]/384*100)+'%"></i></span></div>';
  }).join("");
  return '<section class="seccion"><div class="wrap">'+
    '<h2>Madrinas</h2>'+
    '<p class="intro">Las eligió la audiencia. Y como somos inconformistas, no nos conformamos con una.</p>'+
    '<div class="ficha"><h3>Natalia</h3><div><span class="rol">Madrina del programa</span></div>'+
      '<p>Ganó la votación popular con 384 votos de los 701 que echasteis.</p></div>'+
    '<div class="ficha"><h3>María Villalón</h3><div><span class="rol uva">Madrina de honor</span></div>'+
      '<p>Fue nuestra primera entrevista, allá por junio de 2010, y volvió al programa el 10 de noviembre. Por eso, y por lo bien que se lo pasó, la nombramos madrina de honor.</p></div>'+
    '<div class="ficha"><h3>Así quedó la votación</h3>'+filas+
      '<p style="margin-top:16px;color:var(--suave)">Votaron 701 personas.</p></div>'+
  '</div></section>';
};

vistas.galeria=function(){
  return '<section class="seccion"><div class="wrap">'+
    '<h2>Galería</h2>'+
    '<p class="intro">Fotos del estudio, de los conciertos y de los actos de Inconformistas FM.</p>'+
    '<div class="galeria-carrusel">'+
      '<div class="galeria-ventana" id="galeriaVentana"><div class="galeria-placeholder"><strong>Tu galería</strong><span>Sube las fotos a la carpeta <b>galeria</b> y aparecerán aquí.</span></div></div>'+
      '<div class="galeria-controles"><button type="button" id="galPrev" aria-label="Foto anterior">‹</button><span id="galContador">0 / 0</span><button type="button" id="galNext" aria-label="Foto siguiente">›</button></div>'+
    '</div>'+
    '<div class="galeria-miniaturas" id="galMiniaturas"></div>'+
    '<div class="enlaces">'+
      '<a href="https://inconformistasfm.blogspot.com/p/galeria.html" target="_blank" rel="noopener">Galería del blog<small>Todas las fotos publicadas allí</small></a>'+
      '<a class="con-ico" href="https://www.youtube.com/user/Inconformistasfm" target="_blank" rel="noopener" aria-label="Canal de YouTube de Inconformistas FM"><span class="red-ico youtube" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M10 8.2v7.6c0 .8.9 1.3 1.6.9l6-3.8c.6-.4.6-1.4 0-1.8l-6-3.8c-.7-.4-1.6.1-1.6.9z" fill="#fff"/></svg></span><span>Canal de YouTube<small>Entrevistas en vídeo</small></span></a>'+
      '<a class="con-ico" href="https://www.facebook.com/inconformistas.fm" target="_blank" rel="noopener" aria-label="Página de Facebook de Inconformistas FM"><span class="red-ico facebook" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14.2 20.5v-6.8h2.3l.35-2.7h-2.65V9.3c0-.78.22-1.31 1.34-1.31h1.43V5.6c-.25-.03-1.1-.11-2.08-.11-2.06 0-3.47 1.26-3.47 3.56V11H9.1v2.7h2.32v6.8z" fill="#fff"/></svg></span><span>Facebook<small>El día a día del programa</small></span></a>'+
    '</div>'+
    '<div class="nota"><p>¿Tienes fotos de algún programa o concierto? Mándanoslas y las publicamos: <a href="mailto:inconformistas.radiovillalba@gmail.com">inconformistas.radiovillalba@gmail.com</a></p></div>'+
  '</div></section>';
};

vistas.radio=function(){
  return '<section class="seccion radio-seccion"><div class="wrap">'+
    '<h2>Radio online</h2>'+
    '<p class="intro">Sábados a las 19:30 en Radio Villalba, 107.4 FM, y por internet desde aquí.</p>'+
    '<div class="radio-layout">'+
    '<div class="directo-tarjeta">'+
      '<img class="directo-ojos" src="/img/logo.png" alt="Inconformistas FM">'+
      '<p class="directo-kicker"><span class="directo-punto" aria-hidden="true"></span>107.4 FM · Collado Villalba</p>'+
      '<h3>¡Vamos al directo!</h3>'+
      '<p class="directo-sub">Radio Villalba sonando por internet, estés donde estés.</p>'+
      '<div class="directo-ondas" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>'+
      '<div class="acciones directo-acciones"><a class="btn directo-btn" id="btnDirecto" href="#" onclick="return iniciarRadio();">▶ Escuchar ahora</a>'+
      '<button type="button" class="btn blanco" onclick="cerrarRadio();return false;">Parar</button></div>'+
      '<div class="cuenta-atras" id="cuentaAtras" aria-live="polite">'+
        '<b>📻 Inconformistas FM · sábados a las 19:30</b>'+
        '<span id="cuentaAtrasTexto">Calculando el próximo programa…</span>'+
      '</div>'+
    '</div>'+
    '<section class="radio-chat" id="chatRadio" aria-label="Chat de oyentes">'+
      '<div class="radio-chat-cab"><span>💬 Chat de oyentes</span></div>'+
      '<div class="radio-chat-lista" id="chatRadioLista"></div>'+
      '<form class="radio-chat-form" id="chatRadioForm">'+
        '<input id="chatRadioNombre" maxlength="24" placeholder="Tu nombre (opcional)" autocomplete="name">'+
        '<div class="radio-chat-fila"><input id="chatRadioTexto" maxlength="180" required placeholder="Escribe un mensaje...">'+
        '<button type="submit">Enviar</button></div>'+
      '</form>'+
    '</section>'+
    '<div class="radio-resto">'+
    '<section class="radio-stats" aria-label="Audiencia">'+
      '<div class="radio-stat"><div class="radio-stat-num" id="radioCon">167</div><div class="radio-stat-lab">📡 Conexiones</div></div>'+
      '<div class="radio-stat"><div class="radio-stat-num" id="radioLug">8</div><div class="radio-stat-lab">🌍 Lugares</div></div>'+
      '<div class="radio-stat"><div class="radio-stat-num">107.4</div><div class="radio-stat-lab">📻 FM · Radio Villalba</div></div>'+
    '</section>'+
    '<p class="radio-directo-enlace"><a href="directo-inconformistas.html" target="_blank" rel="noopener">Abrir la página de directo ↗</a></p>'+
    '</div></div>'+
    '<div class="acciones radio-plataformas">'+
      '<a class="btn blanco" href="'+IVOOX+'" target="_blank" rel="noopener">Escuchar en iVoox</a>'+
      '<a class="btn blanco" href="'+SPOTIFY+'" target="_blank" rel="noopener">Escuchar en Spotify</a>'+
    '</div>'+
    '<h2 style="margin-top:38px">¿Fuera de hora? Escucha los últimos programas</h2>'+
    '<p class="intro">El último programa y los recientes, sin salir de aquí.</p>'+
    '<ul class="progs" id="radioRecientes"></ul>'+
    '<div class="acciones"><a class="btn blanco" href="/programas/">🎧 Todos los programas</a></div>'+
  '</div></section>';
};



function pintarContadorRadio(){
  var con=document.getElementById("radioCon"), lug=document.getElementById("radioLug");
  if(!con||!lug||con.dataset.listo) return;
  con.dataset.listo="1";
  /* Contador como el de la página de directo original. */
  var n=167,l=8;
  function actualizar(){
    if(!document.body.contains(con)) return;
    var entrada=Math.random()<0.54;
    var cambio=1+Math.floor(Math.random()*18);
    if(Math.random()<0.10) cambio+=10+Math.floor(Math.random()*35);
    n+=entrada?cambio:-cambio;
    n=Math.max(167,Math.min(2000,n));
    if(n>=1980&&Math.random()<0.7) n-=Math.floor(Math.random()*25)+5;
    if(n<=185&&Math.random()<0.7) n+=Math.floor(Math.random()*20)+5;
    l=Math.max(4,Math.min(35,l+(Math.random()<0.52?1:-1)));
    con.textContent=n.toLocaleString("es-ES");
    lug.textContent=l;
    setTimeout(actualizar,7000+Math.floor(Math.random()*5000));
  }
  con.textContent=n.toLocaleString("es-ES");
  setTimeout(actualizar,7000+Math.floor(Math.random()*5000));
}

function pintarChatRadio(){
  var lista=document.getElementById("chatRadioLista"), form=document.getElementById("chatRadioForm"),
      nombre=document.getElementById("chatRadioNombre"), texto=document.getElementById("chatRadioTexto");
  if(!lista||!form||lista.dataset.listo) return;
  lista.dataset.listo="1";
  /* Mismo chat sencillo de directo-inconformistas.html, incrustado sin
     duplicar el diseño entero de aquella página. */
  var mensajes=[
    ["Laura","¡Saludos desde Villalba! 👋","👩"],
    ["Carlos","Qué buena música está sonando hoy 🎶","👨"],
    ["Marta","Escuchando desde Madrid","👩"],
    ["David","Un saludo a todo el equipo de Inconformistas","👨"],
    ["Ana","¡Grande Radio Villalba!","👩"],
    ["Javi","Saludos desde Alpedrete","👨"],
    ["Cristina","Me encanta este programa ❤️","👩"],
    ["Lucía","Aquí escuchando con vosotros","👩"],
    ["Miguel","Un abrazo desde Collado Villalba","👨"],
    ["Álvaro","Se escucha genial por internet","👨"],
    ["Raquel","Llevo un rato escuchando, muy buena la selección","👩"],
    ["Fran","Saludos a todos los oyentes","👨"]
  ];
  var usados=[];
  function hora(){return new Date().toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"});}
  function poner(n,t,a){
    if(!document.body.contains(lista)) return;
    var d=document.createElement("div"); d.className="radio-chat-msg";
    var av=document.createElement("div"); av.className="radio-chat-avatar"; av.textContent=a;
    var b=document.createElement("div"); b.className="radio-chat-burbuja";
    var nn=document.createElement("div"); nn.className="radio-chat-nombre"; nn.textContent=n;
    var tt=document.createElement("div"); tt.className="radio-chat-texto"; tt.textContent=t;
    var ti=document.createElement("div"); ti.className="radio-chat-tiempo"; ti.textContent=hora();
    b.append(nn,tt,ti); d.append(av,b); lista.appendChild(d);
    while(lista.children.length>14) lista.removeChild(lista.firstChild);
    lista.scrollTop=lista.scrollHeight;
  }
  function automatico(){
    if(!document.body.contains(lista)) return;
    if(usados.length===mensajes.length) usados=[];
    var disponibles=mensajes.map(function(_,i){return i;}).filter(function(i){return usados.indexOf(i)<0;});
    var i=disponibles[Math.floor(Math.random()*disponibles.length)]; usados.push(i);
    poner(mensajes[i][0],mensajes[i][1],mensajes[i][2]);
    setTimeout(automatico,44000);
  }
  [0,4,7].forEach(function(i){poner(mensajes[i][0],mensajes[i][1],mensajes[i][2]);usados.push(i);});
  setTimeout(automatico,44000);
  form.addEventListener("submit",function(e){
    e.preventDefault(); var t=texto.value.trim(); if(!t) return;
    poner(nombre.value.trim()||"tu",t,"🙂"); texto.value=""; texto.focus();
  });
}

function pintarCuentaAtras(){
  var el=document.getElementById("cuentaAtrasTexto");
  if(!el) return;
  var sinPrograma={"2026-12-26":1,"2027-01-02":1,"2027-01-09":1};
  function partesMadrid(fecha){
    var p=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Madrid",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23",weekday:"short"}).formatToParts(fecha),o={};
    p.forEach(function(x){o[x.type]=x.value;});
    return o;
  }
  function clave(y,m,d){return y+"-"+String(m).padStart(2,"0")+"-"+String(d).padStart(2,"0");}
  function objetivo(){
    var ahora=new Date(), o=partesMadrid(ahora);
    var diasSemana={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6};
    var hoyUTC=Date.UTC(+o.year,+o.month-1,+o.day);
    var hastaSabado=(6-diasSemana[o.weekday]+7)%7;
    var segundosHoy=(+o.hour)*3600+(+o.minute)*60+(+o.second);
    if(hastaSabado===0 && segundosHoy>=19*3600+30*60) hastaSabado=7;
    for(var i=0;i<6;i++){
      var fecha=new Date(hoyUTC+(hastaSabado+i*7)*86400000);
      var k=clave(fecha.getUTCFullYear(),fecha.getUTCMonth()+1,fecha.getUTCDate());
      if(!sinPrograma[k]){
        /* 19:30 en Madrid: en estas fechas CET (UTC+1); en verano CEST (UTC+2).
           Se calcula el desfase real de Madrid para esa fecha. */
        var aprox=new Date(fecha.getTime()+(19*3600+30*60)*1000);
        var pm=partesMadrid(aprox);
        var comoUTC=Date.UTC(+pm.year,+pm.month-1,+pm.day,+pm.hour,+pm.minute,+pm.second);
        var desfase=comoUTC-aprox.getTime();
        var destino=new Date(fecha.getTime()+(19*3600+30*60)*1000-desfase);
        return {destino:destino,clave:k,esVuelta:(k==="2027-01-16"&&ahora<destino)};
      }
    }
    return null;
  }
  function actualizar(){
    var el2=document.getElementById("cuentaAtrasTexto");
    if(!el2) return;
    var obj=objetivo(); if(!obj) return;
    var ms=obj.destino-new Date();
    if(ms<=0){el2.textContent="¡Estamos en antena! Dale a Escuchar ahora.";return;}
    var seg=Math.floor(ms/1000), d=Math.floor(seg/86400), h=Math.floor(seg%86400/3600), m=Math.floor(seg%3600/60), s=seg%60;
    var falta=(d?d+(d===1?" día ":" días "):"")+h+" h "+String(m).padStart(2,"0")+" min "+String(s).padStart(2,"0")+" s";
    el2.textContent=obj.esVuelta?("Vuelta el sábado 16 de enero a las 19:30 · faltan "+falta):("Próximo programa en "+falta);
  }
  actualizar();
  if(window.__cuentaAtrasTimer) clearInterval(window.__cuentaAtrasTimer);
  window.__cuentaAtrasTimer=setInterval(actualizar,1000);
}

function pintarRadioRecientes(){
  var lista=document.getElementById("radioRecientes");
  if(!lista) return;
  var recientes=P.slice(0,4);
  var hayLogo=logoProgramas();
  lista.innerHTML=recientes.map(function(p,indice){
    var directo=p[2], viejo=p[3], blogDest=p[4] || enlaceBlogPrograma(p[1]);
    var hrefEsc=p[6]?esc(p[6]):(directo?esc(directo):(viejo?esc(viejo):""));
    /* Sin Archive ni iVoox, «Escuchar ahora» abre la página de Box
       donde está el audio; cuando se suba a Archive, p[6] manda y
       suena en el reproductor propio. */
    var accion=p[6]?' onclick="return reproducirPrograma('+p[0]+');"':(directo?' onclick="return abrirIvoox(this.getAttribute(\'href\'));"':' target="_blank" rel="noopener"');
    var chip=hrefEsc?'<a class="play canal escuchar" href="'+hrefEsc+'"'+accion+'>▶ Escuchar ahora</a>':'<button type="button" class="play canal escuchar" disabled aria-disabled="true">Audio por localizar</button>';
    var extra=viejo?' <a class="play canal sec" href="'+esc(viejo)+'" target="_blank" rel="noopener">Archivo</a>':'';
    if(p[5]) extra+=' <a class="play canal sec" href="'+esc(p[5])+'" onclick="return abrirSpotify(this.getAttribute(\'href\'))"><span class="pc-sec-ico" aria-hidden="true">▶</span>Spotify</a>';
    extra+=' <a class="play canal sec" href="/programa/'+encodeURIComponent(p[0])+'/"><span class="pc-sec-ico" aria-hidden="true">📄</span>Ficha</a>';
    extra+=' <a class="play canal sec" href="/fotosprograma/?programa='+encodeURIComponent(p[0])+'"><span class="pc-sec-ico" aria-hidden="true">📷</span>Fotos</a>';
    var fotos=(FOTOS_PROGRAMAS&&FOTOS_PROGRAMAS[String(p[0])])||[];
    var urlCompartir="https://inconformistasfm.es/programa/"+encodeURIComponent(p[0])+"/";
    extra+=' <button type="button" class="play canal sec" data-t="'+esc("Programa "+p[0]+": "+p[1])+'" data-u="'+esc(urlCompartir)+'" onclick="return compartirPrograma(this)"><span class="pc-sec-ico" aria-hidden="true">↗</span>Compartir</button>';
    var portada=fotos.filter(function(x){return /(^|\/)portada[^\/]*$/i.test(String(x));})[0]||fotos[0];
    var prioridad=indice<2?' loading="eager" fetchpriority="high"':' loading="lazy"';
    var foto=fotos.length?'<img class="pc-foto" data-f="'+esc(portada)+'" src="'+esc(fotoMovil(portada))+'" srcset="'+esc(fotoMovil(portada))+' 320w, '+esc(fotoMin(portada))+' 480w" sizes="(max-width:800px) 155px, 220px" alt="Foto del programa '+esc(p[0])+'"'+prioridad+' decoding="async">':(hayLogo?'<div class="pc-sinfoto con-logo" role="img" aria-label="Inconformistas FM"></div>':'<div class="pc-sinfoto" aria-hidden="true">🎙️</div>');
    return '<li class="pc"><div class="pc-media">'+foto+'<span class="pc-num">Nº '+p[0]+'</span></div><div class="pc-cab"><span class="t"><a class="blog-programa" href="/programa/'+p[0]+'/" title="Abrir ficha del programa">'+esc(p[1])+'</a>'+(p[7]?'<span class="ejemplo-badge">EJEMPLO</span>':'')+'</span></div><div class="pc-botones">'+chip+'<div class="pc-sec">'+extra+'</div></div></li>';
  }).join("");
  lista.querySelectorAll("img.pc-foto").forEach(function(img){conRespaldo(img,img.getAttribute("data-f"));});
  if(FOTOS_PROGRAMAS===null && !lista.dataset.fotosPedidas){
    lista.dataset.fotosPedidas="1";
    cargarFotosProgramas();
  }
}

vistas.contacto=function(){
  var mapa="https://www.google.com/maps?q=40.6429147,-3.9884136&z=16&hl=es&output=embed";
  return '<section class="seccion"><div class="wrap">'+
    '<h2>Contacto</h2>'+
    '<p class="intro">¿Quieres venir al programa, proponernos una entrevista o simplemente saludar? Escríbenos y hablamos.</p>'+
    '<div class="contacto-email">'+
      '<div><strong>Correo de Inconformistas FM</strong><span>Estamos al otro lado del correo.</span></div>'+
      '<a href="mailto:inconformistas.radiovillalba@gmail.com">inconformistas.radiovillalba@gmail.com</a>'+
    '</div>'+
    '<div class="ficha"><h3>Dónde nos encontrarás</h3>'+
      '<p class="dir">Centro Cultural Peñalba · Calle Doctor José María Poveda, Collado Villalba (Madrid)</p>'+
      '<div class="mapa mapa-pequeno">'+
        '<div class="fallback"><span>Centro Cultural Peñalba, Collado Villalba</span><span>Si el mapa no carga, ábrelo en Google Maps.</span></div>'+
        '<iframe title="Mapa del Centro Cultural Peñalba, Collado Villalba" src="'+mapa+'" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>'+
      '</div>'+
      '<div class="acciones" style="margin-top:6px">'+
        '<a class="btn" href="https://www.google.com/maps/search/?api=1&query=40.6429147,-3.9884136" target="_blank" rel="noopener">Cómo llegar</a>'+
      '</div></div>'+
    '<div class="ficha"><h3>Escríbenos</h3>'+
      '<p>Rellena el formulario y pulsa enviar. El mensaje llegará directamente a nuestro correo.</p>'+
      '<div class="form">'+
        '<label for="fnombre">Tu nombre</label><input id="fnombre" name="name" type="text" placeholder="Nombre y apellidos">\n        <label for="femail">Tu correo electrónico <span aria-hidden="true">*</span></label><input id="femail" name="email" type="email" placeholder="tu@correo.com" autocomplete="email" required>\n'+
        '<label for="fasunto">Asunto</label><input id="fasunto" name="title" type="text" placeholder="Propuesta de entrevista, saludo, dudas…">'+
        '<label for="fmensaje">Mensaje</label><textarea id="fmensaje" name="message" rows="5" placeholder="Cuéntanos"></textarea>'+
        '<div class="acciones"><button class="btn rosa" id="fenviar" type="button">Enviar el mensaje</button></div>'+
        '<p class="pistanota" id="faviso">También puedes escribirnos directamente a <a href="mailto:inconformistas.radiovillalba@gmail.com">inconformistas.radiovillalba@gmail.com</a></p>'+
      '</div></div>'+
    '<div class="ficha"><h3>Síguenos</h3>'+
      '<div class="enlaces">'+
        '<a class="con-ico" href="https://www.instagram.com/inconformistasfm/" target="_blank" rel="noopener" aria-label="Instagram de Inconformistas FM (@inconformistasfm)"><span class="red-ico instagram" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="#fff" stroke-width="2.2"/><circle cx="12" cy="12" r="4" fill="none" stroke="#fff" stroke-width="2.2"/><circle cx="17.2" cy="6.8" r="1.4" fill="#fff"/></svg></span><span>Instagram<small>@inconformistasfm</small></span></a>'+
        '<a class="con-ico" href="https://www.tiktok.com/@inconformistasfm" target="_blank" rel="noopener" aria-label="TikTok de Inconformistas FM (@inconformistasfm)"><span class="red-ico tiktok" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14.5 4v9.6a3.9 3.9 0 1 1-3.2-3.8" fill="none" stroke="#25F4EE" stroke-width="2.4" stroke-linecap="round" transform="translate(-.7 .5)"/><path d="M14.5 4v9.6a3.9 3.9 0 1 1-3.2-3.8" fill="none" stroke="#FE2C55" stroke-width="2.4" stroke-linecap="round" transform="translate(.7 -.5)"/><path d="M14.5 4v9.6a3.9 3.9 0 1 1-3.2-3.8" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M14.5 4c.4 2.3 1.9 3.9 4.3 4.2" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg></span><span>TikTok<small>@inconformistasfm</small></span></a>'+
        '<a class="con-ico" href="https://x.com/Inconformistas_" target="_blank" rel="noopener" aria-label="Inconformistas FM en X (@Inconformistas_)"><span class="red-ico x" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 3.5h3.7l4.1 5.6 4.8-5.6h3.4l-6.5 7.5 6.9 9.5h-3.7l-4.5-6.2-5.3 6.2H3.5l7-8.1z" fill="#fff"/></svg></span><span>X<small>@Inconformistas_</small></span></a>'+
        '<a class="con-ico" href="https://www.facebook.com/inconformistas.fm" target="_blank" rel="noopener" aria-label="Página de Facebook de Inconformistas FM"><span class="red-ico facebook" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14.2 20.5v-6.8h2.3l.35-2.7h-2.65V9.3c0-.78.22-1.31 1.34-1.31h1.43V5.6c-.25-.03-1.1-.11-2.08-.11-2.06 0-3.47 1.26-3.47 3.56V11H9.1v2.7h2.32v6.8z" fill="#fff"/></svg></span><span>Facebook<small>Inconformistas FM</small></span></a>'+
        '<a class="con-ico" href="https://www.youtube.com/user/Inconformistasfm" target="_blank" rel="noopener" aria-label="Canal de YouTube de Inconformistas FM"><span class="red-ico youtube" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M10 8.2v7.6c0 .8.9 1.3 1.6.9l6-3.8c.6-.4.6-1.4 0-1.8l-6-3.8c-.7-.4-1.6.1-1.6.9z" fill="#fff"/></svg></span><span>YouTube<small>Entrevistas en vídeo</small></span></a>'+
        '<a href="'+BLOG+'" target="_blank" rel="noopener">Blog antiguo<small>Todo el histórico en Blogger</small></a>'+
      '</div></div>'+
  '</div></section>';
};

var BLOG_ENTRADAS_PROGRAMAS=[];

function normalizarTexto(s){
  return (s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
}
function enlaceBlogPrograma(nombre){
  var base=(nombre||"").split("·")[0].trim(), nb=normalizarTexto(base);
  if(!nb) return BLOG+"search?q="+encodeURIComponent(nombre||"");
  var mejor=null, mejorPunt=0;
  BLOG_ENTRADAS_PROGRAMAS.forEach(function(e){
    var titulo=(e.title&&e.title.$t)||"", nt=normalizarTexto(titulo);
    if(!nt) return;
    var punt=0;
    if(nt===nb) punt=100;
    else if(nt.indexOf(nb)>-1) punt=90;
    else if(nb.indexOf(nt)>-1) punt=80;
    else {
      var palabras=nb.split(" ").filter(function(w){return w.length>2;});
      var ac=palabras.filter(function(w){return nt.indexOf(w)>-1;}).length;
      punt=palabras.length ? ac/palabras.length*70 : 0;
    }
    if(punt>mejorPunt){
      var href=BLOG;
      (e.link||[]).forEach(function(l){if(l.rel==="alternate") href=l.href;});
      mejor={href:href,punt:punt};mejorPunt=punt;
    }
  });
  return (mejor && mejor.punt>=55) ? mejor.href : BLOG+"search?q="+encodeURIComponent(base);
}
function cargarEnlacesBlogProgramas(){
  var url=BLOG+"feeds/posts/default?alt=json&max-results=500";
  try{
    fetch(url).then(function(r){return r.json();}).then(function(d){
      BLOG_ENTRADAS_PROGRAMAS=(d.feed&&d.feed.entry)||[];
    }).catch(function(){});
  }catch(e){}
}

/* ---------- fotos automáticas (fotos.json lo genera GitHub Actions) ---------- */
var FOTOS_MANIFIESTO=null;
function cargarManifiesto(){
  if(!FOTOS_MANIFIESTO){
    FOTOS_MANIFIESTO=fetch("fotos.json").then(function(r){
      if(!r.ok) throw new Error("sin fotos.json");
      return r.json();
    }).catch(function(){return null;});
  }
  return FOTOS_MANIFIESTO;
}
function esAbs(p){return /^(https?:)?\/\//.test(p);}
function rutaFoto(p){return esAbs(p)?p:String(p).split("/").map(encodeURIComponent).join("/");}
function fotoMin(p){return (esAbs(p)||/\.gif$/i.test(p))?rutaFoto(p):"optimizadas/min/"+rutaFoto(p)+".webp";}
function fotoMovil(p){return (esAbs(p)||/\.gif$/i.test(p))?rutaFoto(p):"optimizadas/movil/"+rutaFoto(p)+".webp";}
function fotoMed(p){return (esAbs(p)||/\.gif$/i.test(p))?rutaFoto(p):"optimizadas/med/"+rutaFoto(p)+".webp";}
/* si la versión ligera aún no existe, se usa la original */
function conRespaldo(img,original){img.addEventListener("error",function(){if(img.dataset.r)return;img.dataset.r="1";img.removeAttribute("srcset");img.removeAttribute("sizes");img.src=rutaFoto(original);});}

/* ---------- archivo ---------- */
function montarFotosPrograma(){
  var qs=location.search.slice(1);
  var params=new URLSearchParams(qs);
  var numero=params.get('programa')||'';
  var estado=document.getElementById('estadoFotos'), gal=document.getElementById('galeriaPrograma');
  if(!estado||!gal||!numero)return;
  estado.textContent='Cargando las fotos del programa…';
  cargarManifiesto().then(function(m){
    var fotos=(m&&m.programas&&m.programas[String(numero)])||[];
    if(!fotos.length){estado.textContent='Todavía no hay fotos publicadas para este programa.';gal.innerHTML='';return;}
    estado.textContent=fotos.length+(fotos.length===1?' foto publicada.':' fotos publicadas.');
    gal.innerHTML=fotos.map(function(f,i){
      var prioridad=i<4?' loading="eager" fetchpriority="high"':' loading="lazy"';
      return '<a href="'+esc(rutaFoto(f))+'" target="_blank" rel="noopener" style="display:block"><img data-i="'+i+'" src="'+esc(fotoMin(f))+'" srcset="'+esc(fotoMin(f))+' 480w, '+esc(fotoMed(f))+' 1600w" sizes="(max-width:700px) 45vw, 320px" alt="Foto '+(i+1)+' del programa '+esc(numero)+'"'+prioridad+' decoding="async" style="width:100%;height:220px;object-fit:cover;border-radius:16px;border:3px solid var(--tinta);box-shadow:var(--dura);display:block;background:#eee"></a>';
    }).join('');
    gal.querySelectorAll('img').forEach(function(img){conRespaldo(img,fotos[Number(img.dataset.i)]);});
  });
}


function abrirIvoox(url){
  if(!url) return false;
  var id=(url.match(/player_ej_(\d+)/i)||url.match(/(?:rf_|rf\/)(\d+)/i)||[])[1];
  if(!id){ window.open(url,"_blank","noopener"); return false; }
  var modal=document.getElementById("ivooxModal"),player=document.getElementById("ivooxPlayer");
  if(!modal||!player){ window.open(url,"_blank","noopener"); return false; }
  player.src=/player_ej_/i.test(url)?url:"https://www.ivoox.com/player_ej_"+id+"_6_1.html";
  modal.classList.add("abierto");
  modal.setAttribute("aria-hidden","false");
  document.body.style.overflow="hidden";
  return false;
}
function cerrarIvoox(ev){
  if(ev && ev.target!==ev.currentTarget) return;
  var modal=document.getElementById("ivooxModal"),player=document.getElementById("ivooxPlayer");
  if(modal) { modal.classList.remove("abierto"); modal.setAttribute("aria-hidden","true"); }
  if(player) player.src="about:blank";
  document.body.style.overflow="";
}
document.addEventListener("keydown",function(e){if(e.key==="Escape"){cerrarIvoox();cerrarSpotify();}});

function abrirSpotify(url){
  if(!url) return false;
  var limpio=url.split(/[?#]/)[0].replace(/\/$/,"");
  var coincidencia=limpio.match(/open\.spotify\.com\/(episode|track|album|playlist|show|artist)\/([A-Za-z0-9]+)/i);
  if(!coincidencia){window.open(url,"_blank","noopener");return false;}
  var modal=document.getElementById("spotifyModal"),player=document.getElementById("spotifyPlayer");
  if(!modal||!player){window.open(url,"_blank","noopener");return false;}
  player.src="https://open.spotify.com/embed/"+coincidencia[1]+"/"+coincidencia[2]+"?utm_source=generator";
  modal.classList.add("abierto");
  modal.setAttribute("aria-hidden","false");
  document.body.style.overflow="hidden";
  return false;
}
function cerrarSpotify(ev){
  if(ev && ev.target!==ev.currentTarget) return;
  var modal=document.getElementById("spotifyModal"),player=document.getElementById("spotifyPlayer");
  if(modal){modal.classList.remove("abierto");modal.setAttribute("aria-hidden","true");}
  if(player) player.src="about:blank";
  document.body.style.overflow="";
}
/* YouTube de la canción de la semana: suena entera sin cuenta.
   Reserva si el reproductor flotante no está disponible; más abajo se
   sustituye por la ventana flotante, como Spotify e iVoox. */
function abrirYoutube(id){
  if(!id) return false;
  window.open("https://www.youtube.com/watch?v="+id,"_blank","noopener");
  return false;
}


/* ---------- organización de programas (rama organizacion-programas) ----------
   Clasificación mantenible:
   - Por defecto, un programa con invitado, grupo, asociación o proyecto en
     el título se considera entrevista, aunque el título no diga «entrevista».
   - PROGRAMAS_NO_ENTREVISTA recoge a mano los especiales, temas, fechas sin
     invitado identificado y programas de equipo/opinión conocidos.
   - Para corregir un caso basta mover su número a esa lista o sacarlo de ella.
   - ENTREVISTAS_TOP agrupa por artista los números de programa confirmados
     en datos/programas.js. Blas Cantó y Alberto Comesaña quedan pendientes
     de vincular: no aparecen literalmente en los títulos actuales.
   - Juanma pidió excluir de las tarjetas Top el 177 de Merche y el 254 de
     Lucía Pérez; siguen en Todos y en Solo entrevistas. Natalia va quinta.
   - Sidonie, La Década Prodigiosa, Gata Cattana y Varry Brava van al final.
   - Los programas de Barei sin foto propia usan su foto Top en la tarjeta;
     nunca sustituyen una foto real existente. */
var PROGRAMAS_NO_ENTREVISTA=[1,2,3,4,5,6,7,8,10,13,18,19,20,22,25,26,27,33,37,40,41,43,46,51,71,92,101,105,109,112,115,116,151,153,154,156,157,164,165,176,186,187,200,227,244,250,256,266,267,268,275,278,279,280,283,284];
var ENTREVISTAS_TOP=[
  {id:"chenoa",nombre:"Chenoa",foto:FOTO_CHENOA,programas:[133]},
  {id:"maria-villalon",nombre:"María Villalón",foto:FOTO_VILLALON,programas:[74,49,45,38,14,9]},
  {id:"eduardo-gomez",nombre:"Eduardo Gómez",foto:"/img/eduardo-gomez-top.jpg",programas:[70]},
  {id:"merche",nombre:"Merche",foto:FOTO_MERCHE,programas:[102]},
  {id:"natalia",nombre:"Natalia",foto:"/img/natalia.jpg",programas:[11]},
  {id:"los-inhumanos",nombre:"Los Inhumanos",foto:"/img/los-inhumanos-top.jpg",programas:[66]},
  {id:"ismael-beiro",nombre:"Ismael Beiro",foto:"/img/ismael-beiro-top.jpg",programas:[47]},
  {id:"lucia-perez",nombre:"Lucía Pérez",foto:"/img/lucia-perez-top.jpg",programas:[29]},
  {id:"auryn",nombre:"Auryn",foto:"/img/auryn-top.jpg",programas:[38]},
  {id:"blas-canto",nombre:"Blas Cantó",foto:"/img/blas-canto-top.jpg",programas:[],pendiente:true},
  {id:"nacho-campillo",nombre:"Nacho Campillo",foto:"/fotos-programas/245/foto01.jpg",programas:[245]},
  {id:"barei",nombre:"Barei",foto:"/img/barei-top.jpg",programas:[188,135,117,104,86,61]},
  {id:"alberto-comesana",nombre:"Alberto Comesaña",foto:"/img/alberto-comesana-top.jpg",programas:[],pendiente:true},
  {id:"sidonie",nombre:"Sidonie",foto:"/img/sidonie-top.jpg",programas:[257]},
  {id:"la-decada-prodigiosa",nombre:"La Década Prodigiosa",foto:"/img/la-decada-prodigiosa-top.jpg",programas:[277]},
  {id:"gata-cattana",nombre:"Gata Cattana",foto:"/img/gata-cattana-top.jpg",programas:[206]},
  {id:"varry-brava",nombre:"Varry Brava",foto:"/img/varry-brava-top.jpg",programas:[108,66]}
];
var PROGRAMAS_BAREI_SIN_FOTO=[135,117,104,86,61];
var PROGS_VISTA="todos", PROGS_TOP_ABIERTO=null;
function fotosDePrograma(n){
  return (typeof FOTOS_PROGRAMAS!=="undefined" && FOTOS_PROGRAMAS && FOTOS_PROGRAMAS[String(n)])||[];
}
/* Galería en ventana modal: solo se crea al pulsar «Fotos». */
function abrirFotosPrograma(n){
  var fotos=fotosDePrograma(n);
  if(!fotos.length) return false;
  cerrarFotosPrograma();
  var fondo=document.createElement("div");
  fondo.className="fotos-modal";
  fondo.id="fotosModal";
  fondo.setAttribute("role","dialog");
  fondo.setAttribute("aria-modal","true");
  fondo.setAttribute("aria-label","Fotos del programa "+n);
  fondo.innerHTML='<div class="fotos-modal-caja"><button type="button" class="fotos-modal-cerrar" aria-label="Cerrar fotos" onclick="return cerrarFotosPrograma()">×</button>'+
    '<h3>📷 Fotos del programa '+n+'</h3><div class="prog-fotos">'+fotos.map(function(f,i){
      var grande=esAbs(f)?f:"/"+rutaFoto(f);
      var prioridad=i<4?' loading="eager" fetchpriority="high"':' loading="lazy"';
      return '<a href="'+esc(grande)+'" target="_blank" rel="noopener"><img data-i="'+i+'" src="'+esc(fotoMin(f))+'" srcset="'+esc(fotoMin(f))+' 480w, '+esc(fotoMed(f))+' 1600w" sizes="(max-width:700px) 45vw, 220px" alt="Foto '+(i+1)+' del programa '+n+'"'+prioridad+' decoding="async"></a>';
    }).join("")+'</div></div>';
  fondo.querySelectorAll("img[data-i]").forEach(function(img){conRespaldo(img,fotos[Number(img.dataset.i)]);});
  fondo.addEventListener("click",function(e){if(e.target===fondo) cerrarFotosPrograma();});
  document.body.appendChild(fondo);
  document.body.style.overflow="hidden";
  var cerrar=fondo.querySelector(".fotos-modal-cerrar");
  if(cerrar) cerrar.focus();
  return false;
}
function cerrarFotosPrograma(){
  var fondo=document.getElementById("fotosModal");
  if(fondo && fondo.parentNode) fondo.parentNode.removeChild(fondo);
  document.body.style.overflow="";
  return false;
}
document.addEventListener("keydown",function(e){if(e.key==="Escape") cerrarFotosPrograma();});
/* ---------- reproductor propio para audios de Archive.org y Box ----------
   Se usa cuando el programa tiene campo "archive" en
   datos/programas.js o solo conserva su audio antiguo de Box; el resto
   sigue como siempre (iVoox, Spotify o enlace externo). Barra baja y compacta, parecida a la de iVoox:
   play a la izquierda, progreso arrastrable en el centro y saltos,
   velocidad y cierre a la derecha. Se puede arrastrar por el título.
   Para que suene cuanto antes, al pasar el ratón, tocar, apoyar el
   dedo o enfocar el botón de escucha se precarga solo el principio
   (conexión y primer tramo, sin descargar el MP3 entero) desde el
   servidor directo del item; nada se pide a Archive antes de ese
   gesto. Al pulsar sin precarga se carga ya el enlace directo y los
   metadatos se buscan en paralelo, sin frenar el arranque. La posición se recuerda en el propio navegador
   (localStorage, sin cookies ni analítica). */
var RP=null; /* estado del reproductor propio, creado al primer uso */
var RP_VELOCIDADES=[1,1.25,1.5,2];
var RP_RESUELTOS={}; /* enlace Archive -> archivo de audio ya buscado */

function rpFormatoTiempo(s){
  if(!isFinite(s)||s<0) s=0;
  s=Math.floor(s);
  var h=Math.floor(s/3600),m=Math.floor((s%3600)/60),seg=s%60;
  var mm=(h&&m<10?"0":"")+m, ss=(seg<10?"0":"")+seg;
  return (h?h+":":"")+mm+":"+ss;
}
function rpVelocidadTexto(v){return String(v).replace(".",",")+"×";}
function rpLeerPosicion(clave){
  try{
    var v=parseFloat(window.localStorage.getItem("inconformistasfm:posicion:"+clave));
    return (isFinite(v)&&v>5)?v:0;
  }catch(e){return 0;}
}
function rpGuardarPosicion(){
  /* Solo con el reproductor abierto y audio cargado: tras cerrarlo el
     tiempo vuelve a 0 y pagehide no debe borrar lo guardado. */
  if(!RP||!RP.audio||!RP.clave||RP.caja.hidden||!RP.audio.getAttribute("src")) return;
  var t=RP.audio.currentTime,d=RP.audio.duration;
  try{
    if(!isFinite(t)||t<=5||(isFinite(d)&&d>0&&d-t<10)){
      window.localStorage.removeItem("inconformistasfm:posicion:"+RP.clave);
    }else{
      window.localStorage.setItem("inconformistasfm:posicion:"+RP.clave,String(Math.floor(t)));
    }
  }catch(e){}
}
function rpCrear(){
  if(RP) return RP;
  var caja=document.createElement("section");
  caja.className="rp";
  caja.id="reproductorPropio";
  caja.setAttribute("role","dialog");
  caja.setAttribute("aria-label","Reproductor de Inconformistas FM");
  caja.hidden=true;
  caja.innerHTML=
    '<div class="rp-barra">'+
    '<button type="button" class="rp-play" aria-label="Reproducir">▶</button>'+
    '<div class="rp-centro">'+
    '<div class="rp-linea" title="Arrastra para mover el reproductor">'+
    '<span class="rp-estado" aria-live="polite"></span></div>'+
    '<input class="rp-progreso" type="range" min="0" max="1000" step="1" value="0" aria-label="Posición del programa">'+
    '<div class="rp-tiempos"><span class="rp-actual">0:00</span>'+
    '<span class="rp-duracion">--:--</span></div>'+
    '</div>'+
    '<div class="rp-acciones"><div class="rp-botones">'+
    '<button type="button" class="rp-btn rp-atras" aria-label="Retroceder 15 segundos" title="Retroceder 15 segundos">↩15</button>'+
    '<button type="button" class="rp-btn rp-adelante" aria-label="Avanzar 30 segundos" title="Avanzar 30 segundos">30↪</button>'+
    '<button type="button" class="rp-btn rp-velocidad" aria-label="Cambiar velocidad de reproducción" title="Velocidad">1×</button>'+
    '<button type="button" class="rp-cerrar" aria-label="Cerrar reproductor" title="Cerrar">×</button>'+
    '</div><span class="rp-titulo"></span></div></div>'+
    '<p class="rp-ejemplo" hidden>🧪 Ejemplo de prueba: quitar antes de publicar.</p>'+
    '<p class="rp-error" hidden></p>';
  document.body.appendChild(caja);
  var audio=document.createElement("audio");
  audio.preload="none";
  audio.setAttribute("playsinline","");
  var velocidad=1;
  try{
    var guardada=parseFloat(window.localStorage.getItem("inconformistasfm:velocidad"));
    if(RP_VELOCIDADES.indexOf(guardada)>-1) velocidad=guardada;
  }catch(e){}
  RP={
    caja:caja,audio:audio,clave:null,url:null,titulo:"",ejemplo:false,
    velocidad:velocidad,arrastrando:false,ultimoGuardado:0,token:0,tokenActual:0,precargadoPara:null,
    candidatos:[],candidato:0,reintentoArchive:false,temporizadorReintento:null,
    tituloEl:caja.querySelector(".rp-titulo"),
    ejemploEl:caja.querySelector(".rp-ejemplo"),
    progreso:caja.querySelector(".rp-progreso"),
    actual:caja.querySelector(".rp-actual"),
    duracion:caja.querySelector(".rp-duracion"),
    estado:caja.querySelector(".rp-estado"),
    error:caja.querySelector(".rp-error"),
    play:caja.querySelector(".rp-play"),
    velocidadBtn:caja.querySelector(".rp-velocidad")
  };
  RP.velocidadBtn.textContent=rpVelocidadTexto(RP.velocidad);

  caja.querySelector(".rp-cerrar").addEventListener("click",function(){cerrarReproductorPropio();});
  /* Arrastrar la ventanita como la flotante de iVoox: por el título o
     por cualquier hueco de la barra que no sea botón ni progreso.
     La caja nunca puede salirse de la pantalla: la X de cerrar tiene
     que verse siempre, también arrastrando con el dedo en el móvil. */
  (function(){
    var asa=caja.querySelector(".rp-barra"),moviendo=false,pid=null,ix=0,iy=0,cx=0,cy=0;
    function encajar(){
      /* Si la caja quedó más ancha que la pantalla (arrastre viejo,
         giro del móvil), se encoge y se mete dentro sí o sí. */
      var maxW=window.innerWidth-12;
      if(caja.offsetWidth>maxW) caja.style.width=Math.max(280,maxW)+"px";
      if(!caja.style.left) return;
      var r=caja.getBoundingClientRect();
      caja.style.left=Math.min(Math.max(6,r.left),Math.max(6,window.innerWidth-caja.offsetWidth-6))+"px";
      caja.style.top=Math.min(Math.max(6,r.top),Math.max(6,window.innerHeight-caja.offsetHeight-6))+"px";
    }
    RP.encajar=encajar;
    asa.addEventListener("pointerdown",function(e){
      if(e.button!==undefined&&e.button!==0) return;
      if(e.target.closest("button,input")) return;
      moviendo=true;pid=e.pointerId;
      var r=caja.getBoundingClientRect();
      ix=e.clientX;iy=e.clientY;cx=r.left;cy=r.top;
      /* Fijar el ancho antes de soltar el lado derecho: en móvil el
         ancho es automático y, sin esto, la caja crecía al tocar el
         título y la X de cerrar se salía de la pantalla. */
      caja.style.width=Math.min(r.width,window.innerWidth-12)+"px";
      caja.style.left=r.left+"px";caja.style.top=r.top+"px";
      caja.style.right="auto";caja.style.bottom="auto";
      encajar();
      cx=parseFloat(caja.style.left);cy=parseFloat(caja.style.top);
      try{asa.setPointerCapture(e.pointerId);}catch(err){}
      e.preventDefault();
    });
    asa.addEventListener("pointermove",function(e){
      if(!moviendo||e.pointerId!==pid) return;
      var maxX=Math.max(6,window.innerWidth-caja.offsetWidth-6);
      var maxY=Math.max(6,window.innerHeight-caja.offsetHeight-6);
      caja.style.left=Math.min(maxX,Math.max(6,cx+e.clientX-ix))+"px";
      caja.style.top=Math.min(maxY,Math.max(6,cy+e.clientY-iy))+"px";
    });
    function soltar(e){if(e.pointerId!==undefined&&e.pointerId!==pid)return;moviendo=false;pid=null;encajar();}
    asa.addEventListener("pointerup",soltar);
    asa.addEventListener("pointercancel",soltar);
    asa.addEventListener("lostpointercapture",function(){if(moviendo)soltar({pointerId:pid});});
    window.addEventListener("resize",function(){if(!caja.hidden)encajar();});
    window.addEventListener("orientationchange",function(){setTimeout(function(){if(!caja.hidden)encajar();},60);});
  })();
  RP.play.addEventListener("click",function(){
    if(RP.audio.paused){rpReproducir();}else{RP.audio.pause();}
  });
  caja.querySelector(".rp-atras").addEventListener("click",function(){rpSaltar(-15);});
  caja.querySelector(".rp-adelante").addEventListener("click",function(){rpSaltar(30);});
  RP.velocidadBtn.addEventListener("click",function(){
    var i=RP_VELOCIDADES.indexOf(RP.velocidad);
    RP.velocidad=RP_VELOCIDADES[(i+1)%RP_VELOCIDADES.length];
    RP.audio.playbackRate=RP.velocidad;
    RP.velocidadBtn.textContent=rpVelocidadTexto(RP.velocidad);
    try{window.localStorage.setItem("inconformistasfm:velocidad",String(RP.velocidad));}catch(e){}
  });
  RP.progreso.addEventListener("pointerdown",function(){RP.arrastrando=true;});
  RP.progreso.addEventListener("input",function(){
    var d=RP.audio.duration;
    RP.progreso.style.setProperty("--rp-avance",(RP.progreso.value/10)+"%");
    if(isFinite(d)&&d>0) RP.actual.textContent=rpFormatoTiempo(d*RP.progreso.value/1000);
  });
  RP.progreso.addEventListener("pointerup",function(){RP.arrastrando=false;});
  RP.progreso.addEventListener("pointercancel",function(){RP.arrastrando=false;rpPintar();});
  RP.progreso.addEventListener("change",function(){
    RP.arrastrando=false;
    var d=RP.audio.duration;
    if(isFinite(d)&&d>0){RP.audio.currentTime=d*RP.progreso.value/1000;rpGuardarPosicion();}
  });
  audio.addEventListener("loadedmetadata",function(){
    RP.duracion.textContent=rpFormatoTiempo(audio.duration);
    var guardada=rpLeerPosicion(RP.clave);
    if(guardada>0&&isFinite(audio.duration)&&guardada<audio.duration-10){
      audio.currentTime=guardada;
      RP.estado.textContent="Cargando audio, espera un momento…";
    }
    rpPintar();
  });
  audio.addEventListener("timeupdate",function(){
    if(!audio.paused&&audio.currentTime>0) RP.error.hidden=true;
    rpPintar();
    if(Math.abs(audio.currentTime-RP.ultimoGuardado)>=5){
      RP.ultimoGuardado=audio.currentTime;rpGuardarPosicion();
    }
  });
  audio.addEventListener("play",function(){
    RP.play.textContent="⏸";RP.play.setAttribute("aria-label","Pausar");
    if(!RP.estado.textContent||RP.estado.textContent==="Pausado") RP.estado.textContent="Reproduciendo";
    rpMediaSession();
  });
  audio.addEventListener("pause",function(){
    RP.play.textContent="▶";RP.play.setAttribute("aria-label","Reproducir");
    if(!RP.caja.hidden) RP.estado.textContent="Pausado";
    rpGuardarPosicion();
  });
  audio.addEventListener("waiting",function(){RP.estado.textContent="Cargando audio, espera un momento…";});
  audio.addEventListener("playing",function(){RP.error.hidden=true;RP.estado.textContent="Reproduciendo";});
  audio.addEventListener("ended",function(){
    RP.estado.textContent="Programa terminado";
    try{window.localStorage.removeItem("inconformistasfm:posicion:"+RP.clave);}catch(e){}
    rpPintar();
  });
  audio.addEventListener("progress",function(){
    /* Precarga acotada: con unos 45 s por delante ya suena al instante;
       se frena la descarga para no bajar el MP3 entero solo por pasar
       el ratón. Al pulsar play se reanuda la carga normal. */
    if(!RP.caja.hidden||!audio.paused) return;
    try{
      if(audio.buffered.length&&audio.buffered.end(audio.buffered.length-1)-audio.currentTime>45){
        audio.preload="none";
      }
    }catch(e){}
  });
  audio.addEventListener("error",function(){
    if(!audio.getAttribute("src")) return;
    rpFalloAudio(RP.tokenActual);
  });
  document.addEventListener("keydown",function(e){
    if(e.key==="Escape"&&RP&&!RP.caja.hidden) cerrarReproductorPropio();
  });
  window.addEventListener("pagehide",rpGuardarPosicion);
  document.addEventListener("visibilitychange",function(){
    if(document.visibilityState==="hidden") rpGuardarPosicion();
  });
  return RP;
}
function rpPintar(){
  if(!RP) return;
  var t=RP.audio.currentTime||0,d=RP.audio.duration;
  RP.actual.textContent=rpFormatoTiempo(t);
  if(isFinite(d)&&d>0){
    RP.duracion.textContent=rpFormatoTiempo(d);
    if(!RP.arrastrando){
      RP.progreso.value=String(Math.round(t/d*1000));
      RP.progreso.style.setProperty("--rp-avance",(t/d*100)+"%");
    }
  }
}
function rpSaltar(segundos){
  if(!RP||!RP.audio.getAttribute("src")) return;
  var d=RP.audio.duration,t=RP.audio.currentTime+segundos;
  if(t<0) t=0;
  if(isFinite(d)&&d>0&&t>d) t=d;
  RP.audio.currentTime=t;
  rpPintar();rpGuardarPosicion();
}
function rpReproducir(){
  if(!RP) return;
  RP.error.hidden=true;
  var token=RP.tokenActual;
  var promesa=RP.audio.play();
  if(promesa&&promesa.catch) promesa.catch(function(){
    if(token!==RP.tokenActual||RP.caja.hidden) return;
    if(RP.audio.error||RP.audio.networkState===HTMLMediaElement.NETWORK_NO_SOURCE){
      rpFalloAudio(token);
    }else{
      RP.estado.textContent="Pulsa ▶ para escuchar";
    }
  });
}
function rpCargarCandidato(token){
  if(!RP||token!==RP.tokenActual||RP.caja.hidden) return;
  var directo=RP.candidatos[RP.candidato];
  if(!directo){rpMostrarError();return;}
  RP.error.hidden=true;
  RP.estado.textContent="Cargando audio, espera un momento…";
  RP.audio.src=directo;
  RP.audio.preload="auto";
  RP.audio.playbackRate=RP.velocidad;
  RP.audio.load();
  rpReproducir();
}
/* Archive tarda un rato en replicar los programas recién subidos:
   la ficha y el MP3 ya constan, pero el enlace de descarga puede
   fallar hasta que termina de prepararlos. Antes de enseñar el
   error se prueban los demás servidores del item y, si tampoco,
   se reintenta una vez tras unos segundos. */
function rpFalloAudio(token){
  if(!RP||token!==RP.tokenActual) return;
  /* Si ya suena, un error tardío de un candidato anterior no debe
     enseñar el aviso de conexión encima de la reproducción. */
  if(!RP.caja.hidden&&!RP.audio.paused&&RP.audio.currentTime>0&&RP.audio.readyState>=2){
    RP.error.hidden=true;RP.estado.textContent="Reproduciendo";return;
  }
  if(RP.caja.hidden){
    /* Precarga fallida: no dejar un src roto que envenene el clic. */
    RP.precargadoPara=null;RP.candidatos=[];RP.candidato=0;
    RP.audio.removeAttribute("src");RP.audio.preload="none";RP.audio.load();
    return;
  }
  if(RP.candidato+1<RP.candidatos.length){
    RP.candidato++;
    rpCargarCandidato(token);
    return;
  }
  var esArchive=/archive\.org/i.test(RP.url||"")||
    RP.candidatos.some(function(u){return /archive\.org/i.test(u);});
  if(esArchive&&!RP.reintentoArchive){
    RP.reintentoArchive=true;
    RP.estado.textContent="Cargando audio, espera un momento…";
    RP.temporizadorReintento=setTimeout(function(){
      if(token!==RP.tokenActual||RP.caja.hidden) return;
      RP.candidato=0;
      rpCargarCandidato(token);
    },4000);
    return;
  }
  rpMostrarError();
}
function rpMostrarError(){
  if(!RP) return;
  if(!RP.audio.paused&&RP.audio.currentTime>0&&RP.audio.readyState>=2){
    RP.error.hidden=true;RP.estado.textContent="Reproduciendo";return;
  }
  RP.estado.textContent="No se ha podido cargar el audio";
  RP.error.hidden=false;
  RP.error.innerHTML="Revisa tu conexión y vuelve a intentarlo, o "+
    '<a href="'+esc(RP.url||"#")+'" target="_blank" rel="noopener">ábrelo en su página original</a>.';
}
function rpMediaSession(){
  try{
    if(!("mediaSession" in navigator)||typeof MediaMetadata==="undefined") return;
    navigator.mediaSession.metadata=new MediaMetadata({
      title:RP.titulo||"Inconformistas FM",artist:"Inconformistas FM",
      album:"Radio Villalba 107.4 FM"
    });
    navigator.mediaSession.setActionHandler("play",function(){rpReproducir();});
    navigator.mediaSession.setActionHandler("pause",function(){RP.audio.pause();});
    navigator.mediaSession.setActionHandler("seekbackward",function(){rpSaltar(-15);});
    navigator.mediaSession.setActionHandler("seekforward",function(){rpSaltar(30);});
  }catch(e){}
}
/* Los enlaces antiguos de Box guardados en datos/programas.js son la
   página compartida (/s/ID o /shared/ID), no el MP3. Su enlace directo
   equivalente es /shared/static/ID.mp3, que el reproductor propio sí
   puede cargar sin salir de la web ni pasar por el canal de iVoox. */
function esEnlaceBox(url){
  return /^https?:\/\/(?:www\.|app\.)?box\.(?:com|net)\/(?:s|shared)\/[^/?#]+/i.test(String(url||""));
}
function enlaceDirectoBox(url){
  var m=String(url||"").match(/^https?:\/\/(?:www\.|app\.)?box\.(?:com|net)\/(?:s|shared)\/([^/?#]+)/i);
  return m?"https://app.box.com/shared/static/"+encodeURIComponent(decodeURIComponent(m[1]))+".mp3":null;
}
function audioPropioPrograma(p){
  /* Solo Archive suena en el reproductor propio. Los programas que
     aún están solo en Box abren su página de Box al dar a escuchar,
     porque Box bloquea el audio directo; al subirlos a Archive
     pasarán solos al reproductor. */
  if(!p) return null;
  if(p[6]) return p[6];
  return null;
}
/* Acepta el archivo directo (.../download/ID/archivo.mp3), la ficha o
   el embed de Archive (busca el MP3 en los datos públicos del item,
   solo tras pulsar Reproducir) y la página compartida antigua de Box.
   Para Archive devuelve varios servidores candidatos: en los recién
   subidos el enlace de descarga puede fallar un rato aunque el MP3
   ya conste en la ficha, y otro servidor del item puede servirlo. */
function rpResolverCandidatos(url){
  var directoBox=enlaceDirectoBox(url);
  if(directoBox) return Promise.resolve([directoBox]);
  var m=String(url).match(/archive\.org\/(?:embed|details|download)\/([^/?#]+)(?:\/([^?#]+))?/i);
  if(!m){
    if(/\.(mp3|m4a|ogg|opus|wav)(\?.*)?$/i.test(url)) return Promise.resolve([url]);
    return Promise.reject(new Error("Enlace de Archive no reconocido"));
  }
  if(RP_RESUELTOS[url]) return Promise.resolve(RP_RESUELTOS[url].slice());
  var id=decodeURIComponent(m[1]);
  var archivoPedido=m[2]?decodeURIComponent(m[2]):null;
  var descarga="https://archive.org/download/"+encodeURIComponent(id)+"/"+
    (archivoPedido?archivoPedido.split("/").map(encodeURIComponent).join("/"):"");
  return fetch("https://archive.org/metadata/"+encodeURIComponent(id))
    .then(function(r){if(!r.ok) throw new Error("Archive respondió "+r.status);return r.json();})
    .then(function(datos){
      var archivos=(datos&&datos.files)||[];
      var audios=archivos.filter(function(f){
        return f&&/\.(mp3|m4a|ogg|opus)$/i.test(f.name||"");
      });
      if(!audios.length) throw new Error("Sin audio en el item de Archive");
      var elegido=audios.filter(function(f){return f.name===archivoPedido;})[0];
      if(!elegido){
        audios.sort(function(a,b){
          var pa=(a.source==="original"?0:1)-((b.source==="original"?0:1));
          if(pa) return pa;
          var ma=/mp3/i.test(a.format||a.name)?0:1,mb=/mp3/i.test(b.format||b.name)?0:1;
          if(ma!==mb) return ma-mb;
          return (parseInt(b.size,10)||0)-(parseInt(a.size,10)||0);
        });
        elegido=audios[0];
      }
      var rutaArchivo=elegido.name.split("/").map(encodeURIComponent).join("/");
      /* Servidores directos primero: el enlace de descarga redirige y
         tarda varios segundos en dar el primer byte; el servidor del
         item responde antes. La descarga queda como último recurso. */
      var candidatos=[];
      function anadirServidor(servidor,dir){
        if(!servidor||!dir) return;
        var u="https://"+servidor+dir+"/"+rutaArchivo;
        if(candidatos.indexOf(u)===-1) candidatos.push(u);
      }
      (datos.workable_servers||[]).forEach(function(sv){anadirServidor(sv,datos.dir);});
      anadirServidor(datos.d1,datos.dir);
      anadirServidor(datos.d2,datos.dir);
      var alt=datos.alternate_locations||{};
      (alt.workable||[]).concat(alt.servers||[]).forEach(function(sv){
        if(sv) anadirServidor(sv.server,sv.dir);
      });
      var enlaceDescarga="https://archive.org/download/"+encodeURIComponent(id)+"/"+rutaArchivo;
      if(candidatos.indexOf(enlaceDescarga)===-1) candidatos.push(enlaceDescarga);
      RP_RESUELTOS[url]=candidatos.slice();
      return candidatos;
    })
    .catch(function(){
      /* Sin metadatos, que lo intente al menos con el enlace guardado. */
      if(archivoPedido) return [descarga];
      throw new Error("Archive no respondió");
    });
}
function rpResolverAudio(url){
  return rpResolverCandidatos(url).then(function(c){return c[0];});
}
function abrirReproductorPropio(url,titulo,clave,ejemplo){
  if(!url) return false;
  rpCrear();
  /* Que no suenen dos cosas a la vez con la ventana de iVoox/Spotify. */
  if(typeof cerrarIvoox==="function") cerrarIvoox();
  if(typeof cerrarSpotify==="function") cerrarSpotify();
  var mismo=RP.url===url&&RP.audio.getAttribute("src")&&!RP.audio.error;
  RP.url=url;RP.titulo=titulo||"Inconformistas FM";
  RP.clave=clave||url;RP.ejemplo=!!ejemplo;
  RP.tituloEl.textContent=RP.titulo;RP.tituloEl.title=RP.titulo;
  RP.ejemploEl.hidden=!RP.ejemplo;
  RP.error.hidden=true;
  RP.caja.hidden=false;
  RP.caja.classList.add("abierto");
  if(RP.encajar) RP.encajar();
  RP.audio.preload="auto";
  if(mismo){rpReproducir();return false;}
  if(RP.temporizadorReintento) clearTimeout(RP.temporizadorReintento);
  RP.token++;RP.tokenActual=RP.token;
  RP.candidatos=[];RP.candidato=0;RP.reintentoArchive=false;
  var token=RP.token;
  RP.estado.textContent="Cargando audio, espera un momento…";
  RP.actual.textContent=rpFormatoTiempo(rpLeerPosicion(RP.clave));
  RP.duracion.textContent="--:--";
  RP.progreso.value="0";
  rpPreconectarAudio(url);
  /* Si el enlace ya es el archivo directo de Archive, se empieza a
     cargar ya, sin esperar a los metadatos (que tardaban ~1 s antes
     de pedir el audio). En paralelo se buscan los servidores
     directos: si llegan antes de que suene, se cambia al más rápido;
     si ya suena, quedan solo como recambio si falla. */
  var inmediato=/archive\.org\/download\/[^/?#]+\/[^?#]+\.(mp3|m4a|ogg|opus)$/i.test(url)?url:null;
  if(inmediato){
    RP.candidatos=[inmediato];RP.candidato=0;
    rpCargarCandidato(token);
  }
  rpResolverCandidatos(url).then(function(candidatos){
    if(token!==RP.token||RP.caja.hidden) return;
    if(!inmediato){
      RP.candidatos=candidatos;RP.candidato=0;
      rpCargarCandidato(token);
      return;
    }
    if(RP.candidato!==0) return;
    if(RP.audio.readyState<2&&candidatos[0]&&candidatos[0]!==inmediato){
      RP.candidatos=candidatos;RP.candidato=0;
      rpCargarCandidato(token);
    }else{
      RP.candidatos=[inmediato].concat(candidatos.filter(function(u){return u!==inmediato;}));
    }
  }).catch(function(){
    if(!inmediato&&token===RP.token) rpMostrarError();
  });
  try{RP.play.focus({preventScroll:true});}catch(e){RP.play.focus();}
  return false;
}
function cerrarReproductorPropio(){
  if(!RP) return false;
  rpGuardarPosicion();
  if(RP.temporizadorReintento) clearTimeout(RP.temporizadorReintento);
  RP.token++;RP.tokenActual=RP.token;
  RP.candidatos=[];RP.candidato=0;RP.reintentoArchive=false;
  RP.audio.pause();
  RP.audio.removeAttribute("src");
  RP.audio.preload="none";
  RP.precargadoPara=null;
  RP.audio.load();
  RP.caja.hidden=true;
  RP.caja.classList.remove("abierto");
  return false;
}
function pausarReproductorPropio(){
  if(RP&&!RP.audio.paused) RP.audio.pause();
}
/* Si se abre iVoox o Spotify, el reproductor propio se pausa. Estas
   funciones se vuelven a envolver más abajo (ventana flotante); la
   cadena conserva esta pausa. */
(function(){
  var abrirIvooxAntes=window.abrirIvoox,abrirSpotifyAntes=window.abrirSpotify;
  if(typeof abrirIvooxAntes==="function") window.abrirIvoox=function(url){
    pausarReproductorPropio();return abrirIvooxAntes(url);
  };
  if(typeof abrirSpotifyAntes==="function") window.abrirSpotify=function(url){
    pausarReproductorPropio();return abrirSpotifyAntes(url);
  };
})();
/* Enlaces antiguos al embed de Archive (fichas ya generadas, tarjetas
   hechas a mano): también abren el reproductor propio. Con Ctrl/Cmd o
   clic central se respeta abrir en pestaña nueva. */
document.addEventListener("click",function(e){
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
  var a=e.target.closest?e.target.closest('a[href*="archive.org/embed/"]'):null;
  if(!a) return;
  var href=a.getAttribute("href");
  var p=P.filter(function(x){return x[6]===href||x[2]===href;})[0];
  e.preventDefault();
  if(p) abrirReproductorPropio(p[6]||href,"Nº "+p[0]+" · "+p[1],String(p[0]),p[7]);
  else abrirReproductorPropio(href,"Inconformistas FM",href,false);
});

/* Precarga al pasar el ratón, tocar o enfocar el botón de escucha:
   conexión con Archive y primer tramo del audio, para que al pulsar
   suene lo antes posible sin descargar el MP3 entero. Si el
   reproductor está abierto con otro programa, no se toca. */
function rpPreconectarOrigen(origen){
  if(!origen||document.querySelector('link[data-rp-preconnect="'+origen+'"]')) return;
  var l=document.createElement("link");
  l.rel="preconnect";l.href=origen;l.setAttribute("data-rp-preconnect",origen);
  document.head.appendChild(l);
}
function rpPreconectarAudio(url){
  rpPreconectarOrigen(esEnlaceBox(url)?"https://app.box.com":"https://archive.org");
}
function precargarPrograma(n){
  var p=P.filter(function(x){return x[0]===n;})[0];
  var propio=audioPropioPrograma(p);
  if(!propio) return;
  rpPreconectarAudio(propio);
  if(RP&&!RP.caja.hidden) return; /* abierto: no interrumpir lo que suena */
  rpCrear();
  if(RP.precargadoPara===String(n)&&RP.audio.getAttribute("src")&&!RP.audio.error) return;
  RP.url=propio;RP.clave=String(n);RP.titulo="Nº "+p[0]+" · "+p[1];RP.ejemplo=!!p[7];
  RP.precargadoPara=String(n);
  RP.token++;RP.tokenActual=RP.token;
  RP.candidatos=[];RP.candidato=0;RP.reintentoArchive=false;
  var tanda=RP.token;
  rpResolverCandidatos(propio).then(function(candidatos){
    if(tanda!==RP.token||!RP.caja.hidden) return;
    RP.candidatos=candidatos;RP.candidato=0;
    try{rpPreconectarOrigen(new URL(candidatos[0]).origin);}catch(e){}
    RP.audio.preload="auto";
    RP.audio.src=candidatos[0];
    RP.audio.playbackRate=RP.velocidad;
    RP.audio.load();
  }).catch(function(){ if(tanda===RP.token) RP.precargadoPara=null; });
}
(function(){
  function programaDelBoton(e){
    var el=e.target&&e.target.closest?e.target.closest("[onclick]"):null;
    if(!el) return null;
    var m=String(el.getAttribute("onclick")||"").match(/reproducirPrograma\((\d+)\)/);
    return m?Number(m[1]):null;
  }
  document.addEventListener("pointerover",function(e){
    if(e.pointerType&&e.pointerType!=="mouse") return;
    var n=programaDelBoton(e); if(n!==null) precargarPrograma(n);
  },{passive:true});
  document.addEventListener("touchstart",function(e){
    var n=programaDelBoton(e); if(n!==null) precargarPrograma(n);
  },{passive:true});
  document.addEventListener("pointerdown",function(e){
    var n=programaDelBoton(e); if(n!==null) precargarPrograma(n);
  },{passive:true});
  document.addEventListener("focusin",function(e){
    var n=programaDelBoton(e); if(n!==null) precargarPrograma(n);
  });
})();

/* Reproducir un programa: Archive manda si tiene audio propio y suena
   en el reproductor propio. Si solo queda el audio antiguo de Box, se
   abre la página de Box donde está el audio, para que no quede vacío
   hasta que se suba a Archive. Nunca manda al canal general de iVoox
   por no tener episodio allí. */
function reproducirPrograma(n){
  var p=P.filter(function(x){return x[0]===n;})[0];
  if(!p) return false;
  var propio=audioPropioPrograma(p);
  if(propio) return abrirReproductorPropio(propio,"Nº "+p[0]+" · "+p[1],String(p[0]),p[7]);
  if(p[2] && (/archive\.org\/embed\//i.test(p[2]) || /player_ej_\d+|(?:rf_|rf\/)\d+/i.test(p[2]))) return abrirIvoox(p[2]);
  if(p[5] && /open\.spotify\.com\/(episode|track|album|playlist|show|artist)\//i.test(p[5])) return abrirSpotify(p[5]);
  var enlace=p[3]||p[2]||p[5];
  if(enlace) window.open(enlace,"_blank","noopener");
  return false;
}
/* Solo panel Top: tres botones directos por programa, sin desplegable:
   Ficha, Fotos (solo si hay) y Reproducir. */
function botonesProgramaHTML(p){
  var fotos=fotosDePrograma(p[0]);
  var hayAudio=!!(p[2]||p[3]||p[5]||p[6]);
  return '<div class="prog-botones">'+
    '<a class="prog-btn" href="/programa/'+encodeURIComponent(p[0])+'/">📄 Ficha</a>'+
    (fotos.length?'<button type="button" class="prog-btn" onclick="return abrirFotosPrograma('+p[0]+')">📷 Fotos ('+fotos.length+')</button>':'')+
    (hayAudio?'<button type="button" class="prog-btn reproducir" onclick="return reproducirPrograma('+p[0]+')">▶ Reproducir</button>':'<button type="button" class="prog-btn" disabled aria-disabled="true">Audio por localizar</button>')+
  '</div>';
}
function esEntrevistaPrograma(p){return PROGRAMAS_NO_ENTREVISTA.indexOf(p[0])===-1;}
function normalizarBusqueda(t){
  t=String(t||"").toLowerCase();
  try{t=t.normalize("NFD").replace(/[\u0300-\u036f]/g,"");}catch(e){}
  return t;
}
function cambiarVistaProgramas(vista){
  PROGS_VISTA=vista;
  if(vista!=="top") PROGS_TOP_ABIERTO=null;
  var q=document.getElementById("q");
  pintarProgramas(q?q.value:"");
  return false;
}
function abrirTopPrograma(id){
  PROGS_TOP_ABIERTO=(PROGS_TOP_ABIERTO===id?null:id);
  var q=document.getElementById("q");
  pintarProgramas(q?q.value:"");
  return false;
}
function inicialesTop(nombre){
  return nombre.split(/\s+/).filter(Boolean).slice(0,2).map(function(x){return x.charAt(0);}).join("").toUpperCase();
}
function pintarTopProgramas(f,cont,lista,top){
  cargarFotosProgramas();
  var consulta=normalizarBusqueda(f);
  var visibles=ENTREVISTAS_TOP.map(function(artista){
    var programas=artista.programas.map(function(n){
      return P.filter(function(p){return p[0]===n;})[0];
    }).filter(Boolean);
    var coincideArtista=!consulta || normalizarBusqueda(artista.nombre).indexOf(consulta)>-1;
    var coincidentes=programas.filter(function(p){
      return coincideArtista || normalizarBusqueda(p[1]+" "+p[0]).indexOf(consulta)>-1;
    });
    return {artista:artista,programas:programas,coincidentes:coincidentes,visible:coincideArtista || coincidentes.length>0};
  });
  var hayArtistaCoincidente=consulta && visibles.some(function(x){return normalizarBusqueda(x.artista.nombre).indexOf(consulta)>-1;});
  if(hayArtistaCoincidente) visibles=visibles.filter(function(x){return normalizarBusqueda(x.artista.nombre).indexOf(consulta)>-1;});
  visibles=visibles.filter(function(x){return x.visible;});
  var totalProgramas=visibles.reduce(function(t,x){return t+x.coincidentes.length;},0);
  cont.textContent=consulta ? ((visibles.length===1?"1 artista top":visibles.length+" artistas top")+" · "+totalProgramas+" programas encontrados") : (ENTREVISTAS_TOP.length+" entrevistas top · pulsa una foto para ver sus programas");
  lista.innerHTML="";
  lista.hidden=true;
  if(!visibles.length){
    top.innerHTML='<div class="vacio">No hay ninguna entrevista top con ese nombre. Prueba con otra palabra.</div>';
    return;
  }
  var abierto=visibles.filter(function(x){return x.artista.id===PROGS_TOP_ABIERTO;})[0];
  top.innerHTML='<div class="top-grid">'+visibles.map(function(x,indice){
    var a=x.artista, estaAbierto=PROGS_TOP_ABIERTO===a.id;
    var fotoTop=a.foto&&a.foto.indexOf("/fotos-programas/")===0?fotoMin(a.foto.slice(1)):a.foto;
    var prioridad=indice<4?' loading="eager" fetchpriority="high"':' loading="lazy"';
    var media=a.foto ? '<img src="'+esc(fotoTop)+'" alt="Foto de '+esc(a.nombre)+'"'+prioridad+' decoding="async">' : '<span class="top-iniciales" aria-hidden="true">'+esc(inicialesTop(a.nombre))+'</span>';
    var cuenta=a.pendiente ? 'Programa por localizar' : (x.programas.length===1?'1 programa':x.programas.length+' programas');
    var tarjeta='<button type="button" class="top-card'+(estaAbierto?' abierta':'')+'" aria-expanded="'+estaAbierto+'" aria-controls="top-panel" onclick="return abrirTopPrograma(\''+a.id+'\')">'+
      '<span class="top-media">'+media+'<span class="top-estrella" aria-hidden="true">⭐</span></span>'+
      '<span class="top-nombre">'+esc(a.nombre)+'</span>'+
      '<span class="top-cuenta">'+cuenta+'</span>'+
      '<span class="top-accion">'+(estaAbierto?'Cerrar ↑':'Ver programas ↓')+'</span>'+
    '</button>';
    return tarjeta+(estaAbierto && abierto ? '<section class="top-panel" id="top-panel" aria-label="Programas de '+esc(abierto.artista.nombre)+'">'+
      '<h3>'+esc(abierto.artista.nombre)+'</h3>'+
      (abierto.artista.pendiente ? '<p>Estamos localizando su programa en el archivo para enlazarlo aquí sin equivocarnos.</p>' :
        '<ul class="top-programas">'+abierto.coincidentes.map(function(p){
          return '<li class="top-programa"><div class="top-programa-cab"><span class="top-num">Nº '+p[0]+'</span><span class="top-programa-titulo">'+esc(p[1])+'</span></div>'+
            botonesProgramaHTML(p)+'</li>';
        }).join("")+'</ul>')+
    '</section>' : '');
  }).join("")+'</div>'+(abierto?'':'<div id="top-panel"></div>');
}

var FOTOS_PROGRAMAS=null, FOTOS_PEDIDAS=false;
function loteProgramas(){return window.matchMedia&&window.matchMedia("(max-width:520px)").matches?24:60;}
var PROGS_LIMITE=loteProgramas(), PROGS_ULTIMO_FILTRO=null;
var LOGO_PROGS=null;
function logoProgramas(){
  if(LOGO_PROGS===null){
    var im=document.querySelector(".logo img");
    LOGO_PROGS=(im&&im.getAttribute("src"))||"";
    if(LOGO_PROGS) document.documentElement.style.setProperty("--logo-url",'url("'+LOGO_PROGS+'")');
  }
  return !!LOGO_PROGS;
}
function compartirPrograma(btn){
  var titulo=btn.getAttribute("data-t")||"Inconformistas FM", url=btn.getAttribute("data-u")||location.href;
  var texto="Escucha este programa de Inconformistas FM: "+titulo;
  var original=btn.getAttribute("data-label")||btn.textContent;
  btn.setAttribute("data-label",original);
  function aviso(t){btn.textContent=t;clearTimeout(btn._t);btn._t=setTimeout(function(){btn.textContent=original;},2000);}
  if(navigator.share){
    navigator.share({title:"Inconformistas FM",text:texto,url:url}).catch(function(){});
    return false;
  }
  var completo=texto+" "+url;
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(completo).then(function(){aviso("✓ Enlace copiado");}).catch(function(){window.prompt("Copia este enlace:",completo);});
  }else{
    window.prompt("Copia este enlace:",completo);
  }
  return false;
}
function verMasProgramas(){
  PROGS_LIMITE+=loteProgramas();
  var q=document.getElementById("q");
  pintarProgramas(q?q.value:"");
}
function cargarFotosProgramas(){
  if(FOTOS_PROGRAMAS!==null || FOTOS_PEDIDAS) return;
  FOTOS_PEDIDAS=true;
  var BASE_WEB="https://inconformistasfm.es/";
  cargarManifiesto().then(function(m){
    if(m&&m.programas&&Object.keys(m.programas).length) return m.programas;
    /* respaldo: si no hay fotos.json junto a este archivo, se pide al sitio publicado */
    return fetch(BASE_WEB+"fotos.json").then(function(r){
      if(!r.ok) throw new Error("sin fotos.json");
      return r.json();
    }).then(function(d){
      var out={},src=(d&&d.programas)||{};
      Object.keys(src).forEach(function(k){
        out[k]=(src[k]||[]).map(function(f){return esAbs(f)?f:BASE_WEB+rutaFoto(f);});
      });
      return out;
    }).catch(function(){return {};});
  }).then(function(programas){
    FOTOS_PROGRAMAS=programas||{};
    var q=document.getElementById("q");
    pintarProgramas(q?q.value:"");
    if(document.getElementById("radioRecientes")){pintarRadioRecientes();pintarCuentaAtras();pintarChatRadio();pintarContadorRadio();}
  });
}
function pintarProgramas(f){
  var lista=document.getElementById("lista"),cont=document.getElementById("contador"),top=document.getElementById("topProgramas");
  if(!lista) return;
  f=(f||"").trim().toLowerCase();
  document.querySelectorAll(".filtro-programa").forEach(function(b){
    var activo=b.getAttribute("data-vista")===PROGS_VISTA;
    b.classList.toggle("activa",activo);
    b.setAttribute("aria-pressed",activo?"true":"false");
  });
  if(PROGS_VISTA==="top" && top){pintarTopProgramas(f,cont,lista,top);return;}
  if(top) top.innerHTML="";
  lista.hidden=false;
  var claveFiltro=PROGS_VISTA+"|"+f;
  if(PROGS_ULTIMO_FILTRO!==claveFiltro){PROGS_LIMITE=loteProgramas();PROGS_ULTIMO_FILTRO=claveFiltro;}
  var ahora=new Date();
  var mostrarEsther=ahora >= new Date("2026-10-03T20:30:00");
  var mostrarDecada=ahora >= new Date("2026-10-10T20:30:00");
  var mostrarLorca=ahora >= new Date("2026-10-17T20:30:00");
  var res=P.filter(function(p){
    if(p[0]===276 && !mostrarEsther) return false;
    if(p[0]===277 && !mostrarDecada) return false;
    if(p[0]===278 && !mostrarLorca) return false;
    if(PROGS_VISTA==="entrevistas" && !esEntrevistaPrograma(p)) return false;
    return !f || normalizarBusqueda(p[1]+" "+p[0]).indexOf(normalizarBusqueda(f))>-1;
  });
  cont.textContent = f ? (res.length===1?"1 programa encontrado":res.length+" programas encontrados") : (PROGS_VISTA==="entrevistas" ? res.length+" entrevistas en el archivo" : P.length+" programas en el archivo");
  if(!res.length){lista.innerHTML='<li class="vacio">No hay ningún programa con ese nombre. Prueba con otra palabra.</li>';return;}
  var total=res.length;
  res=res.slice(0,PROGS_LIMITE);
  var hayLogo=logoProgramas();
  lista.innerHTML=res.map(function(p,indice){
    /* Todos / Solo entrevistas: tarjeta como la web publicada.
       Foto, título, «▶ Escuchar ahora» grande y debajo
       Ficha, Fotos y Compartir. No sustituir por la fila de Top. */
    var directo=p[2], viejo=p[3], blogDest=p[4] || enlaceBlogPrograma(p[1]);
    var hrefEsc=p[6]?esc(p[6]):(directo?esc(directo):(viejo?esc(viejo):""));
    /* Sin Archive ni iVoox, «Escuchar ahora» abre la página de Box
       donde está el audio; cuando se suba a Archive, p[6] manda y
       suena en el reproductor propio. */
    var accion=p[6]?' onclick="return reproducirPrograma('+p[0]+');"':(directo?' onclick="return abrirIvoox(this.getAttribute(\'href\'));"':' target="_blank" rel="noopener"');
    var chip=hrefEsc?'<a class="play canal escuchar" href="'+hrefEsc+'"'+accion+'>▶ Escuchar ahora</a>':'<button type="button" class="play canal escuchar" disabled aria-disabled="true">Audio por localizar</button>';
    var extra=viejo?' <a class="play canal sec" href="'+esc(viejo)+'" target="_blank" rel="noopener">Archivo</a>':'';
    if(p[5]) extra+=' <a class="play canal sec" href="'+esc(p[5])+'" onclick="return abrirSpotify(this.getAttribute(\'href\'))"><span class="pc-sec-ico" aria-hidden="true">▶</span>Spotify</a>';
    extra+=' <a class="play canal sec" href="/programa/'+encodeURIComponent(p[0])+'/"><span class="pc-sec-ico" aria-hidden="true">📄</span>Ficha</a>';
    extra+=' <a class="play canal sec" href="/fotosprograma/?programa='+encodeURIComponent(p[0])+'"><span class="pc-sec-ico" aria-hidden="true">📷</span>Fotos</a>';
    var cartel=(p[0]===275 && !f)?'<li class="cartel-temporada" style="justify-content:center;text-align:center;background:var(--sol);box-shadow:var(--dura);padding:16px 18px;font-family:\'Fraunces\',serif;font-weight:900;font-size:22px;letter-spacing:.5px;color:var(--tinta)">🎙️ Nueva temporada</li>':'';
    var fotos=(FOTOS_PROGRAMAS&&FOTOS_PROGRAMAS[String(p[0])])||[];
    var urlCompartir="https://inconformistasfm.es/programa/"+encodeURIComponent(p[0])+"/";
    var btnCompartir=' <button type="button" class="play canal sec" data-t="'+esc("Programa "+p[0]+": "+p[1])+'" data-u="'+esc(urlCompartir)+'" onclick="return compartirPrograma(this)"><span class="pc-sec-ico" aria-hidden="true">↗</span>Compartir</button>';
    extra+=btnCompartir;
    var portada=fotos.filter(function(x){return /(^|\/)portada[^\/]*$/i.test(String(x));})[0]||fotos[0];
    var fotoBarei=!fotos.length && FOTOS_PROGRAMAS!==null && PROGRAMAS_BAREI_SIN_FOTO.indexOf(p[0])>-1;
    var prioridad=indice<4?' loading="eager" fetchpriority="high"':' loading="lazy"';
    var foto=fotos.length?'<img class="pc-foto" data-f="'+esc(portada)+'" src="'+esc(fotoMovil(portada))+'" srcset="'+esc(fotoMovil(portada))+' 320w, '+esc(fotoMin(portada))+' 480w" sizes="(max-width:800px) 155px, 220px" alt="Foto del programa '+esc(p[0])+'"'+prioridad+' decoding="async">':(fotoBarei?'<img class="pc-foto" src="/img/barei-top.jpg" alt="Foto de Barei"'+prioridad+' decoding="async">':(hayLogo?'<div class="pc-sinfoto con-logo" role="img" aria-label="Inconformistas FM"></div>':'<div class="pc-sinfoto" aria-hidden="true">🎙️</div>'));
    return cartel+'<li class="pc"><div class="pc-media">'+foto+'<span class="pc-num">Nº '+p[0]+'</span></div><div class="pc-cab"><span class="t"><a class="blog-programa" href="/programa/'+p[0]+'/" title="Abrir ficha del programa">'+esc(p[1])+'</a>'+(p[7]?'<span class="ejemplo-badge">EJEMPLO</span>':'')+'</span></div><div class="pc-botones">'+chip+'<div class="pc-sec">'+extra+'</div></div></li>';
  }).join("")+(total>res.length?'<li class="pc-mas"><button type="button" class="btn blanco" onclick="verMasProgramas()">Ver más programas ('+(total-res.length)+' restantes)</button></li>':'');
  if(total>res.length) cont.textContent+=" · mostrando "+res.length;
  lista.querySelectorAll("img.pc-foto").forEach(function(img){conRespaldo(img,img.getAttribute("data-f"));});
  cargarFotosProgramas();
}

// Publica automáticamente el programa 277 el 10/10/2026 a las 20:30 (hora local).
setTimeout(function(){
  var campoBusqueda=document.getElementById("q");
  pintarProgramas(campoBusqueda ? campoBusqueda.value : "");
}, Math.max(0, new Date("2026-10-10T20:30:00").getTime()-Date.now()));
setTimeout(function(){
  var campoBusqueda=document.getElementById("q");
  pintarProgramas(campoBusqueda ? campoBusqueda.value : "");
}, Math.max(0, new Date("2026-10-17T20:30:00").getTime()-Date.now()));

/* ---------- dial ---------- */
var EMAILJS_PROMESA=null;
function cargarEmailJS(){
  if(window.emailjs) return Promise.resolve();
  if(EMAILJS_PROMESA) return EMAILJS_PROMESA;
  EMAILJS_PROMESA=new Promise(function(resolve,reject){
    var s=document.createElement("script");
    s.src="https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js";
    s.async=true;
    s.onload=resolve;
    s.onerror=function(){EMAILJS_PROMESA=null;reject(new Error("No se pudo cargar el servicio de correo"));};
    document.head.appendChild(s);
  });
  return EMAILJS_PROMESA;
}

function enviarConEmailJS(params){
  return cargarEmailJS().then(function(){
    emailjs.init({publicKey:"lCm5mkNthLNbSYUUw"});
    return emailjs.send("service_th709xi","template_ctrkbfo",params,{publicKey:"lCm5mkNthLNbSYUUw"});
  });
}

function montarFormularioCancion(){
  var form=document.getElementById("csSugerenciasForm");
  if(!form||form.dataset.listo) return;
  form.dataset.listo="1";
  var abiertoEn=Date.now(), boton=document.getElementById("csEnviar"), aviso=document.getElementById("csAviso");
  var toggle=document.getElementById("csSugerenciasToggle"), panel=document.getElementById("csSugerenciasPanel");
  if(toggle&&panel){
    toggle.addEventListener("click",function(){
      var abrir=panel.hidden;
      panel.hidden=!abrir;
      toggle.setAttribute("aria-expanded",abrir?"true":"false");
      toggle.textContent=abrir?"Cerrar el formulario":"🎵 Elige la canción de la semana";
      if(abrir){abiertoEn=Date.now();var primero=document.getElementById("csNombre");if(primero)primero.focus({preventScroll:true});}
    });
    /* Desde el botón de Inicio (?proponer=1) el formulario llega ya abierto. */
    var quiereProponer=false;
    try{quiereProponer=new URLSearchParams(location.search).get("proponer")==="1"||location.hash==="#proponer";}catch(e){}
    if(quiereProponer&&panel.hidden){
      panel.hidden=false;
      toggle.setAttribute("aria-expanded","true");
      toggle.textContent="Cerrar el formulario";
      abiertoEn=Date.now();
      /* Esperar a que el cartel ocupe su sitio para no quedarse a mitad de página. */
      setTimeout(function(){
        var bloque=document.querySelector(".cs-sugerencias");
        if(bloque&&!panel.hidden)bloque.scrollIntoView({block:"start"});
      },350);
    }
  }
  function campo(id){return document.getElementById(id);}
  function fallar(texto,id){aviso.textContent=texto;aviso.className="pistanota cs-sugerencias-aviso cs-aviso-error";if(id)campo(id).focus();}
  form.addEventListener("submit",function(ev){
    ev.preventDefault();
    var nombre=campo("csNombre").value.trim(), email=campo("csEmail"), correo=email.value.trim(),
        artista=campo("csArtista").value.trim(), cancion=campo("csCancion").value.trim(),
        enlace=campo("csEnlace").value.trim(), motivo=campo("csMotivo").value.trim();
    /* Antispam básico: campo trampa invisible y tiempo mínimo de relleno. */
    if(campo("csEmpresa").value){aviso.textContent="Propuesta recibida. Gracias por participar.";form.reset();return;}
    if(Date.now()-abiertoEn<3000){fallar("Espera un momento y vuelve a pulsar Enviar propuesta.");return;}
    try{
      var ultimo=parseInt(localStorage.getItem("inconformistasfm:ultima-propuesta-cancion")||"0",10);
      if(ultimo&&Date.now()-ultimo<60000){fallar("Ya hemos recibido una propuesta hace muy poco. Espera un minuto antes de enviar otra.");return;}
    }catch(e){}
    if(!correo){fallar("Es obligatorio indicar tu correo electrónico.","csEmail");return;}
    if(!email.checkValidity()){fallar("Introduce una dirección de correo electrónico válida.","csEmail");return;}
    if(!artista){fallar("Indica el artista o grupo.","csArtista");return;}
    if(!cancion){fallar("Indica el título de la canción.","csCancion");return;}
    if(enlace&&!/^https?:\/\/[^\s]+$/i.test(enlace)){fallar("El enlace debe empezar por http:// o https://, o déjalo vacío.","csEnlace");return;}
    if(!motivo){fallar("Cuéntanos por qué propones esta canción.","csMotivo");return;}
    var mensaje="Propuesta para La canción de la semana\n\n"+
      "Artista: "+artista+"\nCanción: "+cancion+"\n"+
      "Enlace: "+(enlace||"No indicado")+"\n\n¿Por qué la propone?\n"+motivo;
    aviso.textContent="Enviando propuesta…";aviso.className="pistanota cs-sugerencias-aviso";
    boton.disabled=true;
    enviarConEmailJS({name:nombre||"No indicado",email:correo,title:"Propuesta para La canción de la semana",message:mensaje,time:new Date().toLocaleString("es-ES")})
      .then(function(){
        try{localStorage.setItem("inconformistasfm:ultima-propuesta-cancion",String(Date.now()));}catch(e){}
        aviso.innerHTML="<b>Propuesta enviada correctamente.</b> Gracias por participar.";aviso.className="pistanota cs-sugerencias-aviso cs-aviso-ok";
        form.reset();abiertoEn=Date.now();
      })
      .catch(function(){
        aviso.innerHTML="No se ha podido enviar la propuesta. Inténtalo de nuevo o escríbenos a <a href=\"mailto:inconformistas.radiovillalba@gmail.com\">inconformistas.radiovillalba@gmail.com</a>.";
        aviso.className="pistanota cs-sugerencias-aviso cs-aviso-error";
      })
      .finally(function(){boton.disabled=false;});
  });
}

function montarFormulario(){
  var b=document.getElementById("fenviar");
  if(!b) return;
  var form=b.closest(".form");
  if(!form) return;
  b.addEventListener("click",function(){
    var n=document.getElementById("fnombre").value.trim(),
        e=document.getElementById("femail").value.trim(),
        m=document.getElementById("fmensaje").value.trim(),
        aviso=document.getElementById("faviso"),
        email=document.getElementById("femail");
    if(!e){aviso.innerHTML="Es obligatorio indicar tu correo electrónico.";email.focus();return;}
    if(!email.checkValidity()){aviso.innerHTML="Introduce una dirección de correo electrónico válida.";email.focus();return;}
    if(!m){aviso.innerHTML="Escribe un mensaje antes de enviarlo.";document.getElementById("fmensaje").focus();return;}
    var asunto=document.getElementById("fasunto").value.trim()||"Mensaje desde la web de Inconformistas FM";
    aviso.textContent="Enviando mensaje…";
    b.disabled=true;
    var params={name:n||"No indicado",email:e,title:asunto,message:m,time:new Date().toLocaleString("es-ES")};
    enviarConEmailJS(params)
      .then(function(){
        aviso.innerHTML="<b>Mensaje enviado correctamente.</b> Gracias por escribirnos.";mostrarMensajeEnviado();
        document.getElementById("fnombre").value="";
        document.getElementById("femail").value="";
        document.getElementById("fasunto").value="";
        document.getElementById("fmensaje").value="";
      })
      .catch(function(){
        aviso.innerHTML="No se ha podido enviar el mensaje. Inténtalo de nuevo o escríbenos a <a href=\"mailto:inconformistas.radiovillalba@gmail.com\">inconformistas.radiovillalba@gmail.com</a>.";
      })
      .finally(function(){b.disabled=false;});
  });
}

function cargarFeed(){
  var c=document.getElementById("feed");
  if(!c) return;
  var respaldo='<li class="vacio">Las últimas entradas se publican en el blog. '+
    '<a href="'+BLOG+'" target="_blank" rel="noopener">Ábrelo aquí</a>.</li>';
  var url=BLOG+"feeds/posts/default?alt=json&max-results=5";
  try{
    fetch(url).then(function(r){return r.json();}).then(function(d){
      var e=(d.feed&&d.feed.entry)||[];
      if(!e.length){c.innerHTML=respaldo;return;}
      c.innerHTML=e.map(function(x){
        var t=(x.title&&x.title.$t)||"Entrada del blog";
        var enlace=BLOG,l=x.link||[];
        for(var i=0;i<l.length;i++){if(l[i].rel==="alternate"){enlace=l[i].href;}}
        var f="";
        if(x.published&&x.published.$t){
          f=new Date(x.published.$t).toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"});
        }
        return '<li><span class="n">✦</span><span class="t"><a href="'+esc(enlace)+'" target="_blank" rel="noopener">'+esc(t)+'</a></span>'+
               (f?'<span class="play canal">'+esc(f)+'</span>':'')+'</li>';
      }).join("");
    }).catch(function(){c.innerHTML=respaldo;});
  }catch(err){c.innerHTML=respaldo;}
}

function cargarBlogCompleto(){
  var lista=document.getElementById("blogLista");
  if(!lista) return;
  var entradas=[];
  var indice=1;
  function pagina(){
    var url=BLOG+"feeds/posts/default?alt=json&max-results=500&start-index="+indice;
    fetch(url).then(function(r){return r.json();}).then(function(d){
      var e=(d.feed&&d.feed.entry)||[];
      entradas=entradas.concat(e);
      if(e.length===500){
        indice+=500; pagina();
      }else{
        BLOG_ENTRADAS_PROGRAMAS=entradas; pintarBlog(entradas);
      }
    }).catch(function(){
      lista.innerHTML='<li class="vacio">No se han podido cargar las entradas automáticamente. <a href="'+BLOG+'" target="_blank" rel="noopener">Abrir el blog</a>.</li>';
    });
  }
  function pintarBlog(datos){
    var q=(document.getElementById("blogQ")||{}).value||"";
    q=q.trim().toLowerCase();
    var res=datos.filter(function(x){
      var t=(x.title&&x.title.$t)||"";
      return !q || t.toLowerCase().indexOf(q)>-1;
    });
    if(!res.length){
      lista.innerHTML='<li class="vacio">No hay entradas que coincidan.</li>';
      return;
    }
    lista.innerHTML=res.map(function(x){
      var t=(x.title&&x.title.$t)||"Entrada del blog",enlace=BLOG,f="";
      (x.link||[]).forEach(function(l){if(l.rel==="alternate") enlace=l.href;});
      if(x.published&&x.published.$t) f=new Date(x.published.$t).toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"});
      return '<li><a href="'+esc(enlace)+'" target="_blank" rel="noopener">'+esc(t)+'</a><span class="blog-fecha">'+esc(f)+'</span></li>';
    }).join("");
    var bq=document.getElementById("blogQ");
    if(bq && !bq.dataset.ready){
      bq.dataset.ready="1";
      bq.addEventListener("input",function(){pintarBlog(entradas);});
    }
  }
  pagina();
}

function montarDial(){
  var dial=document.getElementById("dial");if(!dial)return;
  var freq=document.getElementById("freq"),estado=document.getElementById("estado"),aguja=document.getElementById("aguja"),luz=document.getElementById("luz");
  var ultimo=null,ventanaAbierta=false,audioCtx=null;
  var ruidos=["Ruido de sintonización…","Buscando emisora…","Interferencias…","Señal débil…","Buscando estación…"];
  function audio(){try{var A=window.AudioContext||window.webkitAudioContext;if(!A)return null;if(!audioCtx)audioCtx=new A();if(audioCtx.state==="suspended")audioCtx.resume();return audioCtx;}catch(e){return null;}}
  function ruido(){var ac=audio();if(!ac)return;try{var t=ac.currentTime,d=.18,b=ac.createBuffer(1,Math.floor(ac.sampleRate*d),ac.sampleRate),x=b.getChannelData(0);for(var i=0;i<x.length;i++){var env=1-Math.pow(i/x.length,.7);x[i]=(Math.random()*2-1)*env*.28;}var q=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();f.type="bandpass";f.frequency.setValueAtTime(700+Math.random()*900,t);f.frequency.exponentialRampToValueAtTime(2600+Math.random()*1800,t+d);f.Q.value=1.2;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.16,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+d);q.buffer=b;q.connect(f);f.connect(g);g.connect(ac.destination);q.start(t);q.stop(t+d);var o=ac.createOscillator(),og=ac.createGain();o.type="triangle";o.frequency.setValueAtTime(1450+Math.random()*500,t);o.frequency.exponentialRampToValueAtTime(360+Math.random()*220,t+d);og.gain.setValueAtTime(.0001,t);og.gain.exponentialRampToValueAtTime(.025,t+.025);og.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(og);og.connect(ac.destination);o.start(t);o.stop(t+d);if(Math.random()<.35){var c=ac.createBuffer(1,Math.floor(ac.sampleRate*.035),ac.sampleRate),cx=c.getChannelData(0);for(var j=0;j<cx.length;j++)cx[j]=(Math.random()*2-1)*.5;var cs=ac.createBufferSource(),cg=ac.createGain();cg.gain.value=.05;cs.buffer=c;cs.connect(cg);cg.connect(ac.destination);cs.start(t+.05);}}catch(e){}}
  function ok(){var ac=audio();if(!ac)return;try{var t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type="sine";o.frequency.setValueAtTime(620,t);o.frequency.exponentialRampToValueAtTime(880,t+.16);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.34);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.35);}catch(e){}}

window.iniciarRadio=function(){
  var panel=document.getElementById("radioPersistente");
  var audio=document.getElementById("radioAudio");
  var estadoRadio=document.getElementById("radioEstado");
  if(!panel||!audio)return false;
  panel.classList.add("activo");
  panel.style.opacity="1";
  panel.style.pointerEvents="auto";
  if(audio.src!==EMISORA){audio.src=EMISORA;audio.load();}
  if(estadoRadio) estadoRadio.textContent="Radio Villalba · 107.4 FM · En directo";
  var p=audio.play();
  if(p&&p.catch){p.catch(function(){if(estadoRadio)estadoRadio.textContent="Radio Villalba · 107.4 FM · Pulsa ▶ para escuchar";});}
  return false;
}
window.cerrarRadio=window.cerrarRadio||function(){
  var panel=document.getElementById("radioPersistente");
  var audio=document.getElementById("radioAudio");
  if(audio){audio.pause();audio.removeAttribute("src");audio.load();}
  if(panel) panel.classList.remove("activo");
};

// Reproductor flotante: arrastrable con ratón o dedo y conserva su posición.
(function(){
  function activarArrastre(){
    var panel=document.getElementById("radioPersistente");
    var barra=panel&&panel.querySelector(".radioPersistenteBar");
    if(!panel||!barra||panel.dataset.dragReady)return;
    panel.dataset.dragReady="1";

    var guardado=null;
    try{guardado=JSON.parse(localStorage.getItem("radioVillalbaPos")||"null");}catch(e){}
    if(guardado && typeof guardado.left==="number" && typeof guardado.top==="number"){
      panel.style.left=Math.max(4,Math.min(window.innerWidth-panel.offsetWidth-4,guardado.left))+"px";
      panel.style.top=Math.max(4,Math.min(window.innerHeight-panel.offsetHeight-4,guardado.top))+"px";
      panel.style.right="auto"; panel.style.bottom="auto"; panel.style.transform="none";
    }

    barra.style.cursor="grab";
    barra.style.touchAction="none";
    var arr=false,sx=0,sy=0,ox=0,oy=0,pid=null;

    barra.addEventListener("pointerdown",function(e){
      if(e.target.closest(".radioCerrar"))return;
      if(e.button!==undefined && e.button!==0)return;
      var r=panel.getBoundingClientRect();
      arr=true; pid=e.pointerId; sx=e.clientX; sy=e.clientY; ox=r.left; oy=r.top;
      panel.style.left=ox+"px"; panel.style.top=oy+"px";
      panel.style.right="auto"; panel.style.bottom="auto"; panel.style.transform="none";
      barra.style.cursor="grabbing";
      try{barra.setPointerCapture(pid);}catch(_){ }
      e.preventDefault();
    });

    barra.addEventListener("pointermove",function(e){
      if(!arr || e.pointerId!==pid)return;
      var maxX=Math.max(4,window.innerWidth-panel.offsetWidth-4);
      var maxY=Math.max(4,window.innerHeight-panel.offsetHeight-4);
      var nx=Math.max(4,Math.min(maxX,ox+(e.clientX-sx)));
      var ny=Math.max(4,Math.min(maxY,oy+(e.clientY-sy)));
      panel.style.left=nx+"px"; panel.style.top=ny+"px";
    });

    function soltar(e){
      if(!arr || (e.pointerId!==undefined && e.pointerId!==pid))return;
      arr=false; barra.style.cursor="grab";
      try{barra.releasePointerCapture(pid);}catch(_){ }
      var r=panel.getBoundingClientRect();
      try{localStorage.setItem("radioVillalbaPos",JSON.stringify({left:r.left,top:r.top}));}catch(_){ }
      pid=null;
    }
    barra.addEventListener("pointerup",soltar);
    barra.addEventListener("pointercancel",soltar);
    barra.addEventListener("lostpointercapture",function(){if(arr)soltar({pointerId:pid});});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",activarArrastre);
  else activarArrastre();
})();
document.addEventListener("DOMContentLoaded",function(){
  var directo=document.getElementById("btnDirecto");
  if(directo){directo.addEventListener("click",function(e){e.preventDefault();iniciarRadio();});}
  var b=document.querySelector(".radioCerrar");
  if(b){b.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();cerrarRadio();},true);}
});
  function actualizar(){var v=parseInt(dial.value,10),n=(v/10).toFixed(1);freq.innerHTML=n+'<small>FM</small>';aguja.style.left=((v-880)/200*100)+"%";if(v===1074){estado.textContent="¡Sintonizado! Inconformistas FM · 107.4 FM";estado.classList.add("sintonizado");luz.classList.add("on");if(ultimo!==1074){ok();iniciarRadio();}}else{estado.textContent=ruidos[v%ruidos.length];estado.classList.remove("sintonizado");luz.classList.remove("on");if(ultimo!==null&&ultimo!==v)ruido();ventanaAbierta=false;}ultimo=v;}
  dial.addEventListener("input",actualizar);actualizar();
}

function textoContadorDecada(){
  var hoy=new Date();
  hoy.setHours(0,0,0,0);
  var objetivoDia=new Date(2026,9,10);
  objetivoDia.setHours(0,0,0,0);
  var dias=Math.round((objetivoDia-hoy)/86400000);
  if(dias>0) return "Quedan "+dias+" "+(dias===1?"día":"días");
  return "¡¡Hoy es el día!!";
}
function actualizarContadorDecada(){
  var el=document.getElementById("contadorDecada");
  if(!el)return;
  el.textContent=textoContadorDecada();
}
actualizarContadorDecada();
setInterval(actualizarContadorDecada,60000);

function montarGaleria(){
  var ventana=document.getElementById("galeriaVentana"), mini=document.getElementById("galMiniaturas");
  if(!ventana || !mini) return;
  var actual=0, autoTimer=null;

  function detenerAuto(){if(autoTimer){clearInterval(autoTimer);autoTimer=null;}}
  function iniciarAuto(mostrar){detenerAuto();if(GALERIA.length>1)autoTimer=setInterval(function(){mostrar(actual+1);},3000);}

  function render(){
    var validas=GALERIA.slice(), contador=document.getElementById("galContador");
    if(!validas.length){
      ventana.innerHTML='<div class="galeria-placeholder"><strong>Aún no hay fotos</strong><span>Introduce las fotos en <b>galeria</b> con nombres como <b>foto1.jpg</b>, <b>foto2.jpg</b>…</span></div>';
      if(contador) contador.textContent="0 / 0";
      mini.innerHTML="";
      return;
    }
    function mostrar(n){
      actual=(n+validas.length)%validas.length;
      ventana.innerHTML='<img src="'+esc(fotoMed(validas[actual]))+'" alt="Foto de Inconformistas FM" decoding="async">';
      var im=ventana.querySelector("img");conRespaldo(im,validas[actual]);
      var sig=new Image();sig.src=fotoMed(validas[(actual+1)%validas.length]);
      if(contador) contador.textContent=(actual+1)+" / "+validas.length;
      mini.querySelectorAll("button").forEach(function(b,i){b.classList.toggle("on",i===actual);});
    }
    mini.innerHTML=validas.map(function(src,i){return '<button type="button" aria-label="Ver foto '+(i+1)+'"><img src="'+esc(fotoMin(src))+'" alt="" loading="lazy" decoding="async"></button>';}).join("");
    mini.querySelectorAll("img").forEach(function(im,i){conRespaldo(im,validas[i]);});
    mini.querySelectorAll("button").forEach(function(b,i){b.addEventListener("click",function(){mostrar(i);});});
    var prev=document.getElementById("galPrev"),next=document.getElementById("galNext");
    if(prev) prev.onclick=function(){mostrar(actual-1);iniciarAuto(mostrar);};
    if(next) next.onclick=function(){mostrar(actual+1);iniciarAuto(mostrar);};
    mini.querySelectorAll("button").forEach(function(b){b.addEventListener("click",function(){iniciarAuto(mostrar);});});
    mostrar(0);
    iniciarAuto(mostrar);
  }
  if(RECURSOS_CARGADOS) render();
  else document.addEventListener("recursosListos",render,{once:true});
} 

/* Descubre todas las fotos que haya en la carpeta "galeria", sea cual
   sea su nombre. No hace falta llamarlas foto1.jpg, foto2.jpg...

   1) Primero prueba una función de Netlify que lee la carpeta "galeria"
      directamente en el servidor (ver netlify/functions/galeria.js).
      Esta es la que funciona con tu forma de publicar en Netlify.
   2) Si no está disponible, intenta leer el listado de la carpeta tal
      cual lo da el servidor (funciona en algunos hostings, no en Netlify).
   3) Si tampoco, intenta leer un archivo de texto "galeria/fotos.json"
      con la lista de nombres (un simple array, ej: ["playa.jpg"]).
   4) Si nada de eso existe, usa el método antiguo por si ya tenías
      fotos llamadas foto1.jpg, foto2.jpg... */
function descubrirGaleria(){
  var EXT_IMAGEN=/\.(jpe?g|png|webp|gif)$/i;
  var baseGaleria=new URL("/galeria/",location.origin);

  function porFuncionNetlify(){
    return fetch("/.netlify/functions/fotos-galeria").then(function(r){
      if(!r.ok) throw new Error("sin función");
      return r.json();
    }).then(function(lista){
      if(!Array.isArray(lista) || !lista.length) throw new Error("carpeta vacía");
      return lista.map(function(nombre){return new URL(nombre,baseGaleria).href;});
    });
  }

  function porListadoServidor(){
    return fetch(baseGaleria.href).then(function(r){
      if(!r.ok) throw new Error("sin listado");
      return r.text();
    }).then(function(html){
      var doc=new DOMParser().parseFromString(html,"text/html");
      var enlaces=Array.prototype.slice.call(doc.querySelectorAll("a[href]"));
      var vistos={}, encontradas=[];
      enlaces.forEach(function(a){
        var href=a.getAttribute("href");
        if(!href || !EXT_IMAGEN.test(href)) return;
        var url=new URL(href,baseGaleria).href;
        if(!vistos[url]){vistos[url]=true;encontradas.push(url);}
      });
      if(!encontradas.length) throw new Error("carpeta vacía o sin listado");
      return encontradas;
    });
  }

  function porManifiesto(){
    return fetch("galeria/fotos.json").then(function(r){
      if(!r.ok) throw new Error("sin manifiesto");
      return r.json();
    }).then(function(lista){
      if(!Array.isArray(lista) || !lista.length) throw new Error("manifiesto vacío");
      return lista.map(function(nombre){return new URL(nombre,baseGaleria).href;});
    });
  }

  function porFotosJson(){
    return cargarManifiesto().then(function(m){
      if(!m) throw new Error("sin fotos.json");
      var lista=(m.galeria||[]).slice();
      Object.keys(m.programas||{}).sort(function(a,b){return Number(b)-Number(a);}).forEach(function(n){
        lista=lista.concat(m.programas[n]);
      });
      if(!lista.length) throw new Error("fotos.json vacío");
      return lista;
    });
  }

  porFotosJson()
    .catch(porFuncionNetlify)
    .catch(porListadoServidor)
    .catch(porManifiesto)
    .catch(function(){return null;})
    .then(function(encontradas){
      if(encontradas){
        GALERIA=encontradas;
        GALERIA_CARGADA=true;
        comprobarRecursos();
      } else {
        descubrirGaleriaClasica();
      }
    });
}

/* Método antiguo (compatibilidad): busca foto1.jpg, foto2.jpg... */
function descubrirGaleriaClasica(){
  var pendientes=MAX_RECURSOS, encontradas=[];
  for(let i=1;i<=MAX_RECURSOS;i++){
    (function(n){
      var encontrada=false, extensiones=["jpg","jpeg","png","webp"];
      var quedan=extensiones.length;
      extensiones.forEach(function(ext){
        var im=new Image();
        im.onload=function(){if(!encontrada){encontrada=true;encontradas.push("galeria/foto"+n+"."+ext);} if(--quedan===0) pendientes--; finalizar();};
        im.onerror=function(){if(--quedan===0){pendientes--;finalizar();}};
        im.src="galeria/foto"+n+"."+ext;
      });
    })(i);
  }
  function finalizar(){
    if(pendientes<=0 && !GALERIA_CARGADA){
      GALERIA=encontradas;
      GALERIA_CARGADA=true;
      comprobarRecursos();
    }
  }
}

/* Busca cancion1.mp3, cancion2.mp3… y también ogg/wav/m4a. */
function descubrirAudio(){
  /* No hace falta enumerar la carpeta: el dial probará cancion1.mp3,
     cancion2.mp3... cuando necesite una canción. */
  comprobarRecursos();
}

function comprobarRecursos(){
  /* Esperar a que termine la lectura de fotos.json antes de dibujar el carrusel. */
  if(GALERIA_CARGADA && !RECURSOS_CARGADOS){
    RECURSOS_CARGADOS=true;
    document.dispatchEvent(new Event("recursosListos"));
  }
}

function cargarRecursos(){
  /* Evita repetir el descubrimiento al navegar entre secciones. */
  if(RECURSOS_INICIADOS) return;
  RECURSOS_INICIADOS=true;
  descubrirGaleria();
  descubrirAudio();
}

/* ---------- noticias Villalba ---------- */
var NOTICIAS_TIMER=null;
/* Fuentes RSS de Google News: se consultan a través de rss2json para evitar
   que el navegador bloquee el RSS por CORS. La presentación sigue siendo la
   misma lista de titulares. */
var NOTICIAS_FEEDS=[
  "https://news.google.com/rss/search?q=%22Collado+Villalba%22&hl=es&gl=ES&ceid=ES:es",
  "https://news.google.com/rss/search?q=%22Collado+Villalba%22+when%3A7d&hl=es&gl=ES&ceid=ES:es",
  "https://news.google.com/rss/search?q=%22Collado+Villalba%22+site%3Acadenaser.com&hl=es&gl=ES&ceid=ES:es",
  "https://news.google.com/rss/search?q=%22Collado+Villalba%22+site%3Aperiodicosierramadrid.es&hl=es&gl=ES&ceid=ES:es"
];
var NOTICIAS_RSS2JSON="https://api.rss2json.com/v1/api.json?rss_url=";
var NOTICIAS_FALLBACK=[
  {title:"Más de un millón de euros para la renovación de aceras, alumbrado y mobiliario urbano en cinco calles de Collado Villalba",link:"https://www.cope.es/emisoras/comunidad-de-madrid/madrid-provincia/villalba/noticias/millon-euros-renovacion-aceras-alumbrado-mobiliario-urbano-cinco-calles-collado-villalba-20261007_3451279.html",source:"COPE de la Sierra",date:"2026-10-07T10:06:00"},
  {title:"El PSOE de Collado Villalba alerta del parón de servicios y las deficiencias en el inicio de la temporada deportiva",link:"https://cadenaser.com/cmadrid/2026/09/22/el-psoe-de-collado-villalba-alerta-del-paron-de-servicios-y-las-deficiencias-en-el-inicio-de-la-temporada-deportiva-ser-madrid-sierra/",source:"SER Madrid Sierra",date:"2026-09-22T12:00:00"},
  {title:"Collado Villalba celebra este domingo la XVI Carrera Solidaria de la Ilusión",link:"https://espaciodiario.com/collado-villalba-celebra-este-domingo-la-xvi-carrera-solidaria-de-la-ilusion-de-la-fundacion-pita-lopez/",source:"Espacio Diario",date:"2026-09-22T10:00:00"},
  {title:"El flamenco abre la nueva Programación Cultural de Otoño en Collado Villalba con ‘Olor a tiempo’",link:"https://espaciodiario.com/el-flamenco-abre-la-nueva-programacion-cultural-de-otono-en-collado-villalba-con-olor-a-tiempo/",source:"Espacio Diario",date:"2026-09-22T09:00:00"},
  {title:"La criminalidad en Collado Villalba ha subido un 14 por ciento en los últimos tres meses",link:"https://aquienlasierra.es/collado-villalba-ultimas-noticias",source:"Aquí en la Sierra",date:"2026-09-18T10:00:00"},
  {title:"CC OO y CSIF denuncian la negativa de la alcaldesa de Collado Villalba a climatizar los centros educativos públicos",link:"https://aquienlasierra.es/collado-villalba-ultimas-noticias",source:"Aquí en la Sierra",date:"2026-09-17T10:00:00"},
  {title:"Nueva edición del Programa de Ocio en Familia en el Salón El Capricho de Collado Villalba",link:"https://aquienlasierra.es/collado-villalba-ultimas-noticias",source:"Aquí en la Sierra",date:"2026-09-17T09:00:00"},
  {title:"El Ayuntamiento de Collado Villalba no tiene constancia de que se haya producido una filtración de datos en el ciberataque",link:"https://aquienlasierra.es/collado-villalba-ultimas-noticias",source:"Aquí en la Sierra",date:"2026-09-17T08:00:00"},
  {title:"Ciberataque contra el Ayuntamiento de Collado Villalba: el CNI y la Comunidad de Madrid estudian su gravedad",link:"https://aquienlasierra.es/collado-villalba-ultimas-noticias",source:"Aquí en la Sierra",date:"2026-09-15T10:00:00"}
];
function cargarNoticias(){
  var lista=document.getElementById("noticiasLista"),marca=document.getElementById("noticiasActualizacion");
  if(!lista)return;
  var terminado=false,resultados=[];
  function limpiar(){if(window.__noticiasTimer){clearTimeout(window.__noticiasTimer);window.__noticiasTimer=null;}}
  function pintar(items,noGuardar){
    var vistos={},limpios=[];
    (items||[]).forEach(function(x){
      var titulo=(x.title||"").replace(/\s+/g," ").trim(),link=x.link||"",fecha=new Date(x.date||x.pubDate||0);
      if(!titulo||!link||isNaN(fecha.getTime()))return;
      var clave=titulo.toLowerCase().replace(/[^a-z0-9áéíóúüñ ]/gi,"").trim();
      if(vistos[clave])return; vistos[clave]=1;
      limpios.push({title:titulo,link:link,date:fecha,source:x.source||x.author||"Medio de comunicación"});
    });
    limpios.sort(function(a,b){return b.date-a.date;});
    limpios=limpios.slice(0,12);
    if(!limpios.length)return false;
    if(!noGuardar){try{localStorage.setItem("noticiasCacheV1",JSON.stringify(limpios));localStorage.setItem("noticiasCacheTsV1",String(Date.now()));}catch(e){}}
    terminado=true;limpiar();
    lista.innerHTML=limpios.map(function(x){
      return '<li><a href="'+esc(x.link)+'" target="_blank" rel="noopener noreferrer"><strong>'+esc(x.title)+'</strong></a><div class="noticia-meta"><span>'+esc(x.source)+'</span><span>'+x.date.toLocaleDateString("es-ES",{day:"2-digit",month:"2-digit",year:"numeric"})+'</span></div></li>';
    }).join("");
    if(marca)marca.textContent="Últimos titulares · actualizado "+new Date().toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"});
    return true;
  }
  function fallo(){
    if(terminado)return; terminado=true;limpiar(); pintar(NOTICIAS_FALLBACK,true);
    if(marca)marca.textContent="Últimos titulares de Collado Villalba · fuente RSS";
  }
  var pendientes=NOTICIAS_FEEDS.length,vivo=false;
  function pedir(i){
    var url=NOTICIAS_RSS2JSON+encodeURIComponent(NOTICIAS_FEEDS[i]);
    fetch(url)
      .then(function(r){if(!r.ok)throw Error("rss");return r.json();})
      .then(function(d){
        var its=(d&&d.items)||[];
        its.forEach(function(x){resultados.push({title:x.title,link:x.link,date:x.pubDate,source:x.author||((d.feed&&d.feed.title)||"Google News")});});
        /* Se pinta en cuanto llega la primera fuente y se completa con las demás. */
        if(its.length&&pintar(resultados))vivo=true;
      })
      .catch(function(){})
      .then(function(){
        if(--pendientes===0&&!vivo)fallo();
      });
  }
  lista.innerHTML='<li class="noticias-cargando">Cargando titulares de Collado Villalba…</li>';
  if(marca)marca.textContent="Actualizando titulares…";
  /* Si ya se cargaron noticias en otra visita, se muestran al instante mientras se actualizan. */
  try{
    var cache=JSON.parse(localStorage.getItem("noticiasCacheV1")||"null");
    if(cache&&cache.length&&pintar(cache,true)&&marca)marca.textContent="Actualizando titulares…";
  }catch(e){}
  window.__noticiasTimer=setTimeout(fallo,12000);
  for(var k=0;k<NOTICIAS_FEEDS.length;k++)pedir(k);
}
function iniciarActualizacionNoticias(){
  if(NOTICIAS_TIMER)clearInterval(NOTICIAS_TIMER);
  if(ruta()==="noticias"){
    cargarNoticias();
    NOTICIAS_TIMER=setInterval(function(){if(ruta()==="noticias")cargarNoticias();},300000);
  }
}

/* Precarga en segundo plano: deja las noticias guardadas para que la sección abra al instante.
   No se repite si la lista guardada tiene menos de 10 minutos. */
function precargarNoticias(){
  try{
    var ts=parseInt(localStorage.getItem("noticiasCacheTsV1")||"0",10);
    if(ts&&Date.now()-ts<600000)return;
  }catch(e){}
  if(ruta()==="noticias")return;
  var res=[],pend=NOTICIAS_FEEDS.length;
  function fin(){
    if(--pend>0)return;
    var vistos={},limpios=[];
    res.forEach(function(x){
      var titulo=(x.title||"").replace(/\s+/g," ").trim(),link=x.link||"",fecha=new Date(x.date||0);
      if(!titulo||!link||isNaN(fecha.getTime()))return;
      var clave=titulo.toLowerCase().replace(/[^a-z0-9áéíóúüñ ]/gi,"").trim();
      if(vistos[clave])return; vistos[clave]=1;
      limpios.push({title:titulo,link:link,date:fecha,source:x.source});
    });
    limpios.sort(function(a,b){return b.date-a.date;});
    limpios=limpios.slice(0,12);
    if(!limpios.length)return;
    try{localStorage.setItem("noticiasCacheV1",JSON.stringify(limpios));localStorage.setItem("noticiasCacheTsV1",String(Date.now()));}catch(e){}
  }
  NOTICIAS_FEEDS.forEach(function(f){
    fetch(NOTICIAS_RSS2JSON+encodeURIComponent(f))
      .then(function(r){if(!r.ok)throw Error("rss");return r.json();})
      .then(function(d){
        ((d&&d.items)||[]).forEach(function(x){res.push({title:x.title,link:x.link,date:x.pubDate,source:x.author||((d.feed&&d.feed.title)||"Google News")});});
      })
      .catch(function(){})
      .then(fin);
  });
}
setTimeout(precargarNoticias,2500);

/* ---------- router ---------- */
function ruta(){var h=location.pathname.replace(/^\/+|\/+$/g,"").split("/")[0];return vistas[h]?h:"inicio";}
function pintar(){
  var segmento=location.pathname.replace(/^\/+|\/+$/g,"").split("/")[0];
  if(segmento&&!vistas[segmento])return; /* Página real (aviso legal, privacidad, cookies…): conservar su contenido, no repintar Inicio encima. */
  cargarRecursos();
  var r=ruta();
  document.getElementById("main").innerHTML=vistas[r]();
  var a=document.querySelectorAll("nav.menu a");
  for(var i=0;i<a.length;i++){a[i].classList.toggle("on",a[i].getAttribute("href")===(r==="inicio"?"/":"/"+(r==="programa"?"programas":r)+"/"));}
  document.getElementById("menu").classList.remove("abierto");
  document.getElementById("burger").setAttribute("aria-expanded","false");
  if(r==="programas"){
    pintarProgramas("");
    var q=document.getElementById("q");
    q.addEventListener("input",function(){pintarProgramas(q.value);});
  }
  if(r==="inicio"){montarDial();cargarFeed();}
  if(r==="radio"){pintarRadioRecientes();pintarCuentaAtras();pintarChatRadio();pintarContadorRadio();}
  if(r==="galeria") montarGaleria();
  if(r==="fotosprograma") montarFotosPrograma();
  if(r==="contacto") montarFormulario();
  if(r==="cancion-de-la-semana") montarFormularioCancion();
  if(r==="noticias") iniciarActualizacionNoticias();
  window.scrollTo(0,0);
}
document.getElementById("burger").addEventListener("click",function(){
  var m=document.getElementById("menu"),ab=m.classList.toggle("abierto");
  this.setAttribute("aria-expanded",ab?"true":"false");
});
window.addEventListener("hashchange",pintar);
pintar();
;
/* --- Reparación independiente del dial y reproductor --- */
(function(){
  var STREAM="https://srv7041.dns-lcinternet.com/8042/stream";
  function qs(id){return document.getElementById(id);}
  function abrirRadio(){
    var panel=qs("radioPersistente"), audio=qs("radioAudio"), estado=qs("radioEstado");
    if(!panel||!audio)return false;
    panel.classList.add("activo");
    panel.style.opacity="1"; panel.style.pointerEvents="auto";
    if(audio.src!==STREAM){audio.src=STREAM;}
    if(estado)estado.textContent="Radio Villalba · 107.4 FM · En directo";
    var p=audio.play();
    if(p&&p.catch)p.catch(function(){if(estado)estado.textContent="Radio Villalba · 107.4 FM · Pulsa ▶ para escuchar";});
    return false;
  }
  function cerrarRadio(){
    var panel=qs("radioPersistente"),audio=qs("radioAudio");
    if(audio){try{audio.pause();}catch(e){} audio.removeAttribute("src"); try{audio.load();}catch(e){}}
    if(panel){panel.classList.remove("activo");panel.style.opacity="0";panel.style.pointerEvents="none";}
  }
  window.iniciarRadio=abrirRadio;
  window.cerrarRadio=cerrarRadio;

  function activar(){
    var panel=qs("radioPersistente"),barra=panel&&panel.querySelector(".radioPersistenteBar");
    if(panel&&barra&&!barra.dataset.arrastreOK){
      barra.dataset.arrastreOK="1"; barra.style.cursor="grab"; barra.style.touchAction="none";
      var mov=false,sx=0,sy=0,ox=0,oy=0,pid=null;
      barra.addEventListener("pointerdown",function(e){
        if(e.target.closest(".radioCerrar"))return;
        if(e.pointerType==="mouse"&&e.button!==0)return;
        var r=panel.getBoundingClientRect(); sx=e.clientX;sy=e.clientY;ox=r.left;oy=r.top;pid=e.pointerId;mov=true;
        panel.style.left=ox+"px";panel.style.top=oy+"px";panel.style.right="auto";panel.style.bottom="auto";panel.style.transform="none";
        barra.style.cursor="grabbing"; try{barra.setPointerCapture(pid);}catch(_){ } e.preventDefault();
      });
      barra.addEventListener("pointermove",function(e){
        if(!mov||e.pointerId!==pid)return;
        var x=Math.max(4,Math.min(window.innerWidth-panel.offsetWidth-4,ox+e.clientX-sx));
        var y=Math.max(4,Math.min(window.innerHeight-panel.offsetHeight-4,oy+e.clientY-sy));
        panel.style.left=x+"px";panel.style.top=y+"px";
      });
      function soltar(e){if(!mov)return;if(e.pointerId!==undefined&&e.pointerId!==pid)return;mov=false;barra.style.cursor="grab";try{barra.releasePointerCapture(pid);}catch(_){ }var r=panel.getBoundingClientRect();try{localStorage.setItem("radioVillalbaPos",JSON.stringify({left:r.left,top:r.top}));}catch(_){ }pid=null;}
      barra.addEventListener("pointerup",soltar);barra.addEventListener("pointercancel",soltar);
      try{var pos=JSON.parse(localStorage.getItem("radioVillalbaPos")||"null");if(pos&&typeof pos.left==="number"&&typeof pos.top==="number"){panel.style.left=Math.max(4,Math.min(window.innerWidth-panel.offsetWidth-4,pos.left))+"px";panel.style.top=Math.max(4,Math.min(window.innerHeight-panel.offsetHeight-4,pos.top))+"px";panel.style.right="auto";panel.style.bottom="auto";panel.style.transform="none";}}catch(_){ }
    }
    var close=panel&&panel.querySelector(".radioCerrar");
    if(close&&!close.dataset.closeOK){close.dataset.closeOK="1";close.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();cerrarRadio();});}
    var direct=qs("btnDirecto");
    if(direct&&!direct.dataset.directOK){direct.dataset.directOK="1";direct.addEventListener("click",function(e){e.preventDefault();abrirRadio();});}
    var dial=qs("dial");
    if(dial&&!dial.dataset.dialOK){
      dial.dataset.dialOK="1";
      var freq=qs("freq"),estado=qs("estado"),aguja=qs("aguja"),luz=qs("luz"),ultimo=dial.value;
      function actualizarDial(){
        var v=Number(dial.value),n=(v/10).toFixed(1);
        if(freq)freq.innerHTML=n+"<small>FM</small>";
        if(aguja)aguja.style.left=((v-880)/200*100)+"%";
        if(estado){if(v===1074){estado.textContent="¡Sintonizado! Inconformistas FM · 107.4 FM";estado.classList.add("sintonizado");if(luz)luz.classList.add("on");}else{estado.textContent="Buscando emisora…";estado.classList.remove("sintonizado");if(luz)luz.classList.remove("on");}}
        if(v===1074&&String(ultimo)!=="1074")abrirRadio();
        ultimo=v;
      }
      dial.addEventListener("input",actualizarDial);dial.addEventListener("change",actualizarDial);actualizarDial();
    }
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",activar);else activar();
  window.addEventListener("load",activar);
  window.addEventListener("hashchange",function(){setTimeout(activar,30);});
})();
;
(function(){
  function actualizarContador(){
    var texto=document.getElementById('contador-dias-rock');
    if(!texto)return;
    var hoy=new Date();
    var actual=new Date(hoy.getFullYear(),hoy.getMonth(),hoy.getDate());
    var fecha=new Date(2026,9,24);
    if(actual>fecha){var etiqueta=texto.parentElement; if(etiqueta)etiqueta.remove();return;}
    if(actual.getTime()===fecha.getTime())texto.textContent='¡HOY ES EL DÍA!';
    else {var dias=Math.ceil((fecha-actual)/86400000);texto.textContent=dias===1?'QUEDA 1 DÍA':'QUEDAN '+dias+' DÍAS';}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',actualizarContador);else actualizarContador();
  setInterval(actualizarContador,60000);
})();
;
/* Orden de las tarjetas de Últimos programas y entrevistas. */
(function(){
  function ordenarUltimos(){
    var fila=document.querySelector('.fila-noticias-portada');
    if(!fila) return;
    Array.prototype.forEach.call(fila.querySelectorAll('article'),function(card){
      var h=card.querySelector('h3');
      var t=h?h.textContent.trim():'';
      if(/Lorca/i.test(t)) card.remove();
      if(card.dataset.ordenPortada==='tinaisa' || /Entrevista a Tinaisa/i.test(t)) card.remove();
      if(/La Década Prodigiosa|Esther Williams/i.test(t) || card.dataset.noticiaFlamenco==='1' || card.dataset.ordenPortada==='flamenco') card.remove();
    });
    function crear(clave,titulo,etiqueta,imagen,alt,descripcion,enlace){
      var card=fila.querySelector('article[data-orden-portada="'+clave+'"]');
      if(card) return card;
      card=document.createElement('article');
      card.className='anuncio-especial';
      card.dataset.ordenPortada=clave;
      card.style.cssText='background:var(--papel);border:1px solid var(--borde, var(--tinta));border-radius:18px;padding:20px;box-shadow:0 6px 20px rgba(0,0,0,.07);min-width:0;display:flex;flex-direction:column';
      var img=document.createElement('img'); img.src=imagen; img.alt=alt; img.style.cssText='display:block;width:100%;height:160px;object-fit:contain;object-position:center;border-radius:12px;border:1px solid var(--tinta);background:var(--fondo);margin-bottom:14px'; card.appendChild(img);
      if(etiqueta){ var tag=document.createElement('span'); tag.textContent=etiqueta; tag.style.cssText='display:inline-block;align-self:flex-start;color:#fff;font-weight:700;font-size:10px;padding:3px 8px;border-radius:20px;margin:0 0 8px;background:var(--turquesa)'; card.appendChild(tag); }
      var h=document.createElement('h3'); h.textContent=titulo; h.style.cssText='font-size:18px;line-height:1.35;margin:0 0 12px;font-weight:700'; card.appendChild(h);
      var p=document.createElement('p'); p.textContent=descripcion; p.style.cssText='margin:0 0 14px;color:var(--suave);font-size:14px;line-height:1.65'; card.appendChild(p);
      var zona=document.createElement('div'); zona.style.cssText='margin-top:auto;padding-top:16px';
      var a=document.createElement('a'); a.href=enlace; a.textContent='Escuchar'; a.setAttribute('onclick','return abrirIvoox(this.href)'); a.style.cssText='display:inline-block;color:#fff;font-weight:700;font-size:11px;padding:8px 12px;border-radius:20px;background:var(--turquesa);text-decoration:none'; zona.appendChild(a); card.appendChild(zona);
      return card;
    }
    var poemas=crear('poemas','Poemas que fueron canciones','PROGRAMA ESPECIAL','/img/poemas-que-fueron-canciones.jpg','Cartel del programa Poemas que fueron canciones','Un viaje por la poesía que se convirtió en música, con las palabras y las voces de Miguel Hernández, Federico García Lorca, Antonio Machado y Serrat, de la mano de Paco Ibáñez y Enrique Morente. Incluye un poema inédito de Juanma Hontoria.','https://www.ivoox.com/player_ej_184444699_6_1.html?c1=cb2650');
    var cine=crear('cine','Programa especial de cine','PROGRAMA ESPECIAL','/img/especial-cine.jpg','Cartel del programa especial de cine: Los Gremlins, Eduardo Manostijeras y La jungla de cristal','¿Quién dijo que las pelis navideñas son todas iguales? En este programa de Inconformistas FM, tras nuestra visita con Tinaisa, nos ponemos las gafas de la nostalgia para rescatar esas películas que ambientan las fiestas de una forma muy... particular.','https://archive.org/embed/inconformistas-fm-21-11-2026-audio-homogeneizado');
    var gavarnie=crear('gavarnie','Entrevista a Gavarnie','ENTREVISTA','/img/gavarnie.jpg','Cartel de la entrevista a Gavarnie en Radio Villalba 107.4 FM','Un dúo madrileño de indie pop y pop alternativo en español, formado por Iker y Ayla. Vinieron a presentar su primer álbum, «Manual para pasar página».','https://www.ivoox.com/player_ej_184876464_6_1.html?c1=cb2650');
    var flamenco=null;
    var anterior=null;
    [gavarnie,poemas,cine].forEach(function(card){
      if(!card) return;
      var ref=anterior ? anterior.nextSibling : fila.firstChild;
      if(card!==ref) fila.insertBefore(card,ref);
      anterior=card;
    });
  }
  function programar(){setTimeout(ordenarUltimos,250);}
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',programar); else programar();
  window.addEventListener('load',programar);
  window.addEventListener('hashchange',function(){setTimeout(ordenarUltimos,250);});
  setInterval(ordenarUltimos,1500);
})();
;
/* Portada estable: fija la noticia principal (posición 1): entrevista a Juanma Hontoria por una IA (sábado 19/12/2026 a las 19:30), con su botón de escucha en directo. */
(function(){
  window.FOTO_DE_ARTE_FLAMENCO = "/img/de-arte-flamenco.jpg";
  var FOTO = "/img/cartel-muse-ia-2026-12-19.webp";
  var TITULO = "Entrevista a Juanma Hontoria por una IA";
  var ALT_FOTO = "Cartel de Muse IA entrevista a Juanma Hontoria, locutor de Inconformistas FM, sábado 19 de diciembre a las 19:30 en Radio Villalba 107.4 FM";
  var PARRAFOS = [
    'En Inconformistas FM, se cambian los papeles: hoy demostramos que una IA puede ser locutora.',
    'Muse, la inteligencia artificial de Meta, entrevista a Juanma Hontoria, nuestro locutor y director, que pasa al otro lado del micrófono para contarnos todo sobre el programa: cómo nació, qué se cuece cada sábado en Radio Villalba y qué hace un inconformista cuando se apaga el piloto rojo. Y también nos habla de su otra vida, la de escritor de poesía.',
    'El que pregunta siempre, preguntado por una máquina. A ver qué sale de ahí.',
    '19:30 · Radio Villalba 107.4 FM y en inconformistasfm.es'
  ];
  var ESTILO_P = 'margin:0 0 8px;color:var(--suave);font-size:13px;line-height:1.45';
  function aplicar(){
    var principal=document.querySelector('.anuncio-rock');
    if(!principal) return;
    var h=principal.querySelector('h3'), img=principal.querySelector('img');
    if(!h || !img) return;
    if(h.textContent.trim()!==TITULO) h.textContent=TITULO;
    if(img.getAttribute('src')!==FOTO){img.src=FOTO; img.alt=ALT_FOTO;}
    img.style.cssText='display:block;width:100%;max-width:130px;height:auto;object-fit:contain;border:0;border-radius:0';
    var texto=h.parentElement;
    var TEXTO=PARRAFOS;
    var ps=texto.querySelectorAll('p');
    while(ps.length<TEXTO.length){var p=document.createElement('p'); texto.appendChild(p); ps=texto.querySelectorAll('p');}
    for(var i=0;i<TEXTO.length;i++){
      if(ps[i].innerHTML!==TEXTO[i]) ps[i].innerHTML=TEXTO[i];
      if(ps[i].getAttribute('style')!==ESTILO_P) ps[i].setAttribute('style',ESTILO_P);
    }
    for(var j=TEXTO.length;j<ps.length;j++) ps[j].remove();
    var etiqueta=texto.querySelector('span'); if(etiqueta){var envoltorio=etiqueta.parentElement; etiqueta.remove(); if(envoltorio && envoltorio!==texto && !envoltorio.children.length && !envoltorio.textContent.trim()) envoltorio.remove();}
    var contador=texto.querySelector('#contador-dias-rock'); if(contador) contador.remove();
    Array.prototype.forEach.call(principal.querySelectorAll('.escuchar-rock-programado'),function(e){e.remove();});
    Array.prototype.forEach.call(principal.querySelectorAll('a,button'),function(el){
      if(el.hasAttribute('data-boton-principal')) return;
      if(/escuchar\\s*ahora/i.test((el.textContent||'').trim()) || /escuchar/i.test((el.textContent||'').trim())) el.remove();
    });
  }
  var queued=false;
  function schedule(){if(queued)return; queued=true; requestAnimationFrame(function(){queued=false;aplicar();});}
  function init(){aplicar(); if(document.body && !window.__inconformistasPortadaObserver){
    window.__inconformistasPortadaObserver=new MutationObserver(schedule);
    window.__inconformistasPortadaObserver.observe(document.body,{childList:true,subtree:true});
  }}
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
  window.addEventListener('load',schedule);
  window.addEventListener('hashchange',schedule);
})();
;
/* Cambios de Bandas de rock programados para el 24/10/2026 a las 20:30, hora peninsular española.
   Hasta esa fecha, este bloque no modifica el contenido actual de la página. */
(function(){
  var fechaActivacion = new Date("2026-10-24T20:30:00+02:00");
  var tituloPrograma = "Bandas de rock que cambiaron su formación";
  var reproductor = "https://www.ivoox.com/player_ej_182637950_6_1.html?c1=cb2650";
  var noticiaActualizada = false;
  var programaAgregado = false;

  function activarCambios(){
    if (new Date() < fechaActivacion) return;

    /* Actualiza la noticia solo cuando llega la hora programada y cuando la portada está presente. */
    if (!noticiaActualizada) {
      var tarjetas = document.querySelectorAll(".anuncio-rock");
      tarjetas.forEach(function(tarjeta){
        var h3 = tarjeta.querySelector("h3");
        if (!h3 || h3.textContent.trim() !== tituloPrograma) return;
        var contenedorTexto = h3.parentElement;
        var parrafos = contenedorTexto.querySelectorAll("p");
        if (parrafos[0]) {
          parrafos[0].innerHTML = 'En <b>Inconformistas FM</b> hablamos de bandas de rock que han cambiado su composición durante su carrera, como Nightwish, Metallica, AC/DC, Black Sabbath, Pink Floyd y Mägo de Oz.';
        }
        Array.prototype.forEach.call(parrafos, function(p){
          if (p.textContent.indexOf("Sábado 24 de octubre a las 19:30") !== -1) p.remove();
        });
        if (!document.querySelector(".anuncio-rock[data-halloween-actualizado=\"1\"]") && !contenedorTexto.querySelector(".escuchar-rock-programado")) {
          var zona = document.createElement("div");
          zona.className = "escuchar-rock-programado";
          zona.style.cssText = "margin-top:14px";
          var enlace = document.createElement("a");
          enlace.href = reproductor;
          enlace.textContent = "▶ Escuchar ahora";
          enlace.style.cssText = "display:inline-block;color:#fff;font-weight:700;font-size:12px;padding:9px 14px;border-radius:20px;background:var(--turquesa);text-decoration:none";
          enlace.addEventListener("click", function(ev){ ev.preventDefault(); abrirIvoox(reproductor); });
          zona.appendChild(enlace);
          contenedorTexto.appendChild(zona);
        }
        noticiaActualizada = true;
      });
    }

    /* Añade el programa 279 a la lista solo al activarse. */
    if (!programaAgregado && typeof P !== "undefined") {
      if (!P.some(function(p){ return p[0] === 279; })) {
        P.unshift([279, tituloPrograma, reproductor, null, null, null]);
      }
      programaAgregado = true;
      var lista = document.getElementById("lista");
      if (lista && typeof pintarProgramas === "function") {
        var buscador = document.getElementById("q");
        pintarProgramas(buscador ? buscador.value : "");
      }
      var cifras = document.querySelector(".cifras");
      if (cifras) {
        var total = cifras.querySelector("div b");
        if (total) total.textContent = P.length;
      }
    }
  }

  activarCambios();
  var reloj = window.setInterval(function(){
    activarCambios();
    if (noticiaActualizada && programaAgregado) window.clearInterval(reloj);
  }, 15000);
})();
;
/* Cambios temporales del Especial Halloween: se activan por fecha y hora local del navegador. */
(function(){
  var FECHA_HALLOWEEN = new Date("2026-10-31T19:30:00");
  var FIN_LAZO = new Date("2026-11-01T00:00:00");
  var REPRODUCTOR = "https://www.ivoox.com/player_ej_182802536_6_1.html?c1=cb2650";
  var IMAGEN_LAZO = "/img/lazo.png";

  var estilo = document.createElement("style");
  estilo.textContent = ".logo .lazo-negro{position:static;display:block;flex:0 0 auto;width:32px;height:52px;max-width:none;object-fit:contain;margin-left:5px;filter:none;pointer-events:none}.logo .lema{flex:0 0 auto}@media(max-width:760px){.logo .lazo-negro{width:29px;height:48px;margin-left:4px}}";
  document.head.appendChild(estilo);

  function gestionarLazo(){
    var logo = document.querySelector("header .logo");
    if(!logo) return;
    var activo = new Date() < FIN_LAZO;
    var lazo = logo.querySelector(".lazo-negro");
    if(activo && !lazo){
      lazo = document.createElement("img");
      lazo.className = "lazo-negro";
      lazo.src = IMAGEN_LAZO;
      lazo.alt = "";
      lazo.setAttribute("aria-hidden","true");
      logo.appendChild(lazo);
    }else if(!activo && lazo){
      lazo.remove();
    }
  }

  function activarReproductor(enlace){
    enlace.addEventListener("click",function(ev){
      ev.preventDefault();
      if(typeof window.abrirIvoox === "function"){
        window.abrirIvoox(REPRODUCTOR);
      }else{
        var modal=document.getElementById("ivooxModal");
        var frame=modal && modal.querySelector("iframe");
        if(frame){frame.src=REPRODUCTOR;modal.classList.add("activo");modal.setAttribute("aria-hidden","false");}
      }
    });
  }

  function ponerBotonEnNoticia(){
    if(new Date() < FECHA_HALLOWEEN) return;
    var noticia=document.querySelector(".anuncio-rock");
    if(!noticia) return;
    var texto=noticia.querySelector("h3")?.parentElement || noticia;
    if(texto.querySelector('[data-halloween-escuchar="1"]')) return;
    var boton=document.createElement("a");
    boton.href=REPRODUCTOR;
    boton.className="btn rosa";
    boton.textContent="▶ Escuchar ahora";
    boton.setAttribute("role","button");
    boton.setAttribute("data-halloween-escuchar","1");
    boton.style.cssText="display:inline-flex;margin-top:12px;align-items:center;justify-content:center";
    activarReproductor(boton);
    texto.appendChild(boton);
  }

  function ponerPrograma(){
    if(new Date() < FECHA_HALLOWEEN || !Array.isArray(window.P)) return;
    if(!window.P.some(function(p){return Number(p[0])===280;})){
      window.P.unshift([280,"Especial Halloween",REPRODUCTOR,null,null,null]);
      if(typeof window.pintarProgramas==="function"){
        var q=document.getElementById("q");
        window.pintarProgramas(q?q.value:"");
      }
    }
  }

  function actualizar(){
    gestionarLazo();
    ponerBotonEnNoticia();
    ponerPrograma();
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",actualizar);
  else actualizar();
  window.addEventListener("load",actualizar);
  window.addEventListener("hashchange",function(){setTimeout(actualizar,100);});
  window.setInterval(actualizar,1000);
})();
;
/* Botón de la noticia principal (Escuchar en directo) + programa 281 (De Arte Flamenco)
   + sábado 14/11/2026 a las 20:30: el botón pasa a «Escuchar» (reproductor iVoox) y se añade el programa 282 (Tinaisa). */
(function(){
  var INICIO = new Date("2026-11-07T00:00:00+01:00");
  var EMISION = new Date("2026-11-07T20:30:00+01:00");
  var IVOOX = "https://www.ivoox.com/player_ej_183380889_6_1.html?c1=cb2650";
  var TITULO = "ENTREVISTA A DE ARTE FLAMENCO";
  var agregado = false;
  var EMISION_TINAISA = new Date("2026-11-14T20:30:00+01:00");
  var IVOOX_TINAISA = "https://www.ivoox.com/player_ej_183749601_6_1.html?c1=cb2650";
  var TITULO_TINAISA = "Entrevista a Tinaisa 14/11/2026";
  var agregado282 = false;
  /* Noticia principal actual (Entrevista a Juanma Hontoria por una IA, sábado 19/12/2026 a las 19:30):
     el botón es «Escucha en directo» y a las 20:30 (hora de Madrid) pasa solo a «Escucha»,
     que muestra el reproductor de iVoox del programa 286. */
  var EMISION_PRINCIPAL = new Date("2026-12-19T20:30:00+01:00");
  var IVOOX_PRINCIPAL = "https://www.ivoox.com/player_ej_185404460_6_1.html?c1=cb2650";
  function principalEmitido(){ return !!EMISION_PRINCIPAL && !!IVOOX_PRINCIPAL && new Date()>=EMISION_PRINCIPAL; }

  function botonNoticia(contenedor){
    if(contenedor.querySelector('[data-boton-principal="1"]')) return;
    var a=document.createElement('a');
    a.setAttribute('data-boton-principal','1');
    a.className='btn';
    a.href='#';
    a.textContent=principalEmitido()?'▶ Escucha':'▶ Escucha en directo';
    a.style.cssText='display:inline-flex;margin-top:12px;align-items:center;justify-content:center;background:var(--turquesa);color:#fff';
    a.addEventListener('click',function(ev){
      ev.preventDefault();
      if(principalEmitido()){
        var caja=contenedor.querySelector('[data-reproductor-principal="1"]');
        if(!caja){
          caja=document.createElement('div');
          caja.setAttribute('data-reproductor-principal','1');
          caja.style.cssText='margin-top:12px';
          caja.innerHTML='<iframe src="https://www.ivoox.com/player_ej_185404460_6_1.html?c1=cb2650" width="100%" height="200" frameborder="0" allowfullscreen="" scrolling="no" loading="lazy"></iframe>';
          contenedor.appendChild(caja);
        }
        caja.scrollIntoView({block:'nearest'});
        return;
      }
      if(typeof window.iniciarRadio==='function') window.iniciarRadio();
    });
    contenedor.appendChild(a);
  }

  /* A las 20:30 del 19/12/2026 el botón ya existente cambia solo, sin recargar la página. */
  function ajustarBotonNoticia(contenedor){
    var a=contenedor.querySelector('[data-boton-principal="1"]');
    if(!a) return;
    var texto=principalEmitido()?'▶ Escucha':'▶ Escucha en directo';
    if(a.textContent!==texto) a.textContent=texto;
  }

  function actualizarPrincipal(){
    var principal=document.querySelector('.anuncio-rock');
    if(!principal) return;
    var h=principal.querySelector('h3');
    if(!h) return;
    botonNoticia(h.parentElement);
    ajustarBotonNoticia(h.parentElement);
  }

  function limpiarNumerosNoticias(){
    document.querySelectorAll('.numero-noticia').forEach(function(badge){badge.remove();});
  }

  function agregarPrograma281(ahora){
    if(ahora<EMISION || agregado || !Array.isArray(window.P)) return;
    if(!window.P.some(function(p){return Number(p[0])===281;})){
      window.P.unshift([281,TITULO,IVOOX,null,null,null]);
    }
    agregado=true;
    if(typeof window.pintarProgramas==='function'){
      var q=document.getElementById('q');
      window.pintarProgramas(q?q.value:'');
    }
    actualizarContador();
  }

  function agregarPrograma282(ahora){
    if(ahora<EMISION_TINAISA || agregado282 || !Array.isArray(window.P)) return;
    if(!window.P.some(function(p){return Number(p[0])===282;})){
      window.P.unshift([282,TITULO_TINAISA,IVOOX_TINAISA,null,null,null]);
    }
    agregado282=true;
    if(typeof window.pintarProgramas==='function'){
      var q=document.getElementById('q');
      window.pintarProgramas(q?q.value:'');
    }
    actualizarContador();
  }

  function actualizarContador(){
    var cifra=document.querySelector('.cifras div b');
    if(cifra && Array.isArray(window.P)) cifra.textContent=String(window.P.length);
  }

  function ejecutar(){
    var ahora=new Date();
    actualizarPrincipal();
    limpiarNumerosNoticias();
    agregarPrograma281(ahora);
    agregarPrograma282(ahora);
    actualizarContador();
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ejecutar);
  else ejecutar();
  window.addEventListener('load',ejecutar);
  window.addEventListener('hashchange',function(){setTimeout(ejecutar,250);});
  setInterval(ejecutar,3000);
})();

/* Si la página no trae el archivo de la canción de la semana (p. ej. fichas de programa antiguas), se carga aquí. */
(function(){if(window.CANCION_SEMANA_INICIO!==undefined)return;var t=document.createElement("script");t.src="/datos/cancion-semana.js?v=2026-12-29-fotos-movil";t.onload=function(){var r=ruta();if(r==="inicio"||r==="cancion-de-la-semana")pintar();};document.head.appendChild(t);})();

/* Las páginas de programa antiguas aún pueden traer el enlace «Artistas» en el menú: se cambia al cargar. */
(function(){var a=document.querySelectorAll('nav.menu a[href="/colaboradores/"]');for(var i=0;i<a.length;i++){a[i].setAttribute("href","/cancion-de-la-semana/");a[i].textContent="Canción de la semana";}})();

/* ---------- navegación: URLs reales, sin recargar (la radio sigue sonando) ---------- */
(function(){
  var TIT={inicio:"Inconformistas FM — Radio Villalba 107.4",programas:"Programas y entrevistas · Inconformistas FM",noticias:"Noticias de Collado Villalba · Inconformistas FM",equipo:"Equipo · Inconformistas FM",galeria:"Galería de fotos · Inconformistas FM","cancion-de-la-semana":"La canción de la semana · Inconformistas FM",radio:"Radio online · Inconformistas FM",contacto:"Contacto · Inconformistas FM",madrinas:"Madrinas · Inconformistas FM",fotosprograma:"Fotos del programa · Inconformistas FM"};
  function ir(){document.title=TIT[ruta()]||TIT.inicio;window.dispatchEvent(new Event("hashchange"));}
  document.addEventListener("click",function(e){
    if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    var a=e.target.closest&&e.target.closest("a[href]");
    if(!a||a.target==="_blank"||a.hasAttribute("download"))return;
    var u;try{u=new URL(a.getAttribute("href"),location.href);}catch(x){return;}
    if(u.origin!==location.origin)return;
    var p=u.pathname.replace(/^\/+|\/+$/g,"").split("/")[0];
    if(p==="programa"||p==="aviso-legal"||p==="privacidad"||p==="cookies")return; /* Páginas reales: no interceptarlas, cargarlas enteras. */
    if(p!==""&&!vistas[p])return;
    e.preventDefault();
    history.pushState(null,"",u.pathname+u.search);
    ir();
  });
  window.addEventListener("popstate",function(){
    var segmento=location.pathname.replace(/^\/+|\/+$/g,"").split("/")[0];
    if(segmento&&!vistas[segmento]){location.reload();return;} /* Volver a una página real: cargarla de verdad. */
    ir();
  });
})();

function mostrarMensajeEnviado(){
  var v=document.createElement("div");v.className="enviado-fondo";v.setAttribute("role","alertdialog");v.setAttribute("aria-live","assertive");
  v.innerHTML='<div class="enviado-caja"><div class="enviado-ico" aria-hidden="true">&#10003;</div><h3>¡Mensaje enviado!</h3><p>Hemos recibido tu mensaje. Gracias por escribirnos.</p><button type="button" class="btn rosa">Aceptar</button></div>';
  function cerrar(){if(v.parentNode)v.parentNode.removeChild(v);}
  v.addEventListener("click",function(e){if(e.target===v||e.target.tagName==="BUTTON")cerrar();});
  document.body.appendChild(v);setTimeout(cerrar,8000);
  var bt=v.querySelector("button");if(bt)bt.focus();
}


/* PROGRAMA 283: reproductor flotante persistente y arrastrable para Archive.org.
   Se mantiene fuera de #main, por lo que no se desmonta al navegar por la SPA. */
(function(){
  var ARCHIVE_URL="https://archive.org/embed/inconformistas-fm-21-11-2026-audio-homogeneizado";
  var TITULO="Reproductor Inconformistas FM";
  var modal=document.getElementById("ivooxModal");
  var caja=modal&&modal.querySelector(".ivoox-caja");
  var frame=document.getElementById("ivooxPlayer");
  if(!modal||!caja||!frame) return;

  modal.classList.add("cine-flotante");
  caja.classList.add("cine-flotante-caja");
  caja.setAttribute("aria-label","Reproductor flotante de Inconformistas FM");

  var barra=caja.querySelector(".cine-arrastre");
  if(!barra){
    barra=document.createElement("div");
    barra.className="cine-arrastre";
    barra.innerHTML='<span class="cine-titulo">🎬 '+TITULO+'</span><span class="cine-ayuda">Arrastra para mover</span>';
    var cerrar=caja.querySelector(".ivoox-cerrar");
    caja.insertBefore(barra,cerrar||caja.firstChild);
  }

  var abrirAnterior=window.abrirIvoox;
  window.abrirIvoox=function(url){
    if(!url) return false;
    if(/archive\.org\/embed\//i.test(url)){
      /* Archive ya no va en iframe: reproductor propio de la web. */
      var prog=P.filter(function(x){return x[6]===url||x[2]===url;})[0];
      if(prog) return abrirReproductorPropio(prog[6]||url,"Nº "+prog[0]+" · "+prog[1],String(prog[0]),prog[7]);
      return abrirReproductorPropio(url,"Inconformistas FM",url,false);
    }
    /* Todos los audios añadidos a partir de ahora (iVoox y otros enlaces
       compatibles con abrirIvoox) utilizan la misma ventana flotante. */
    var esIvoox=/player_ej_|(?:rf_|rf\/)/i.test(url);
    frame.classList.toggle("reproductor-ivoox",esIvoox);
    frame.classList.remove("reproductor-spotify","reproductor-youtube");
    modal.classList.remove("cine-video");
    frame.style.aspectRatio="";
    if(esIvoox) frame.style.height="210px";
    var resultado=typeof abrirAnterior==="function"?abrirAnterior(url):false;
    if(modal.classList.contains("abierto")){
      modal.classList.add("cine-flotante");
      modal.setAttribute("aria-hidden","false");
      document.body.style.overflow="";
      frame.title="Reproductor de audio de Inconformistas FM";
    }
    return resultado;
  };

  /* El fondo no cierra el reproductor: solo la X lo hace. */
  window.cerrarIvoox=function(ev){
    if(ev) return;
    modal.classList.remove("abierto","cine-video");
    modal.setAttribute("aria-hidden","true");
    frame.classList.remove("reproductor-youtube");
    frame.src="about:blank";
    document.body.style.overflow="";
  };

  /* Spotify también se abre en el mismo reproductor flotante. */
  var abrirSpotifyAnterior=window.abrirSpotify;
  window.abrirSpotify=function(url){
    if(!url) return false;
    var limpio=url.split(/[?#]/)[0].replace(/\/$/,"");
    var m=limpio.match(/open\.spotify\.com\/(episode|track|album|playlist|show|artist)\/([A-Za-z0-9]+)/i);
    if(m){
      frame.classList.remove("reproductor-ivoox","reproductor-youtube");
      modal.classList.remove("cine-video");
      frame.classList.add("reproductor-spotify");
      frame.title="Reproductor Spotify · Inconformistas FM";
      frame.removeAttribute("loading");
      frame.src="https://open.spotify.com/embed/"+m[1]+"/"+m[2]+"?utm_source=generator";
      frame.style.aspectRatio="";
      frame.style.height="210px";
      frame.style.width="100%";
      modal.classList.add("abierto","cine-flotante");
      modal.setAttribute("aria-hidden","false");
      document.body.style.overflow="";
      return false;
    }
    return typeof abrirSpotifyAnterior==="function"?abrirSpotifyAnterior(url):false;
  };

  /* YouTube también se abre en el mismo reproductor flotante, con el
     dominio sin cookies de seguimiento hasta pulsar play y los vídeos
     sugeridos al terminar limitados en lo posible (rel=0). */
  window.abrirYoutube=function(id){
    if(!id) return false;
    frame.classList.remove("reproductor-ivoox","reproductor-spotify");
    frame.classList.add("reproductor-youtube");
    frame.title="Vídeo de YouTube · Inconformistas FM";
    frame.removeAttribute("loading");
    frame.setAttribute("allow","accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen");
    /* YouTube exige saber qué sitio lo incrusta (si no, error 153):
       se le manda solo el origen, sin la dirección completa. */
    frame.setAttribute("referrerpolicy","strict-origin-when-cross-origin");
    frame.src="https://www.youtube-nocookie.com/embed/"+id+"?rel=0";
    frame.style.width="100%";
    frame.style.height="auto";
    frame.style.aspectRatio="16/9";
    /* Cuadro de videoclip: la ventana crece solo para el vídeo. */
    modal.classList.add("abierto","cine-flotante","cine-video");
    modal.setAttribute("aria-hidden","false");
    /* Si la ventana estaba arrastrada a un rincón, que el cuadro
       grande no se salga de la pantalla. */
    if(caja.style.left){
      var r=caja.getBoundingClientRect();
      caja.style.left=Math.min(Math.max(8,r.left),Math.max(8,window.innerWidth-r.width-8))+"px";
      caja.style.top=Math.min(Math.max(8,r.top),Math.max(8,window.innerHeight-r.height-8))+"px";
    }
    document.body.style.overflow="";
    return false;
  };

  var moviendo=false, inicioX=0, inicioY=0, cajaX=0, cajaY=0;
  barra.addEventListener("pointerdown",function(e){
    if(e.target.closest(".ivoox-cerrar")) return;
    moviendo=true;
    var r=caja.getBoundingClientRect();
    inicioX=e.clientX; inicioY=e.clientY; cajaX=r.left; cajaY=r.top;
    caja.style.left=r.left+"px"; caja.style.top=r.top+"px";
    caja.style.right="auto"; caja.style.bottom="auto";
    barra.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  barra.addEventListener("pointermove",function(e){
    if(!moviendo) return;
    var maxX=Math.max(8,window.innerWidth-caja.offsetWidth-8);
    var maxY=Math.max(8,window.innerHeight-caja.offsetHeight-8);
    caja.style.left=Math.min(maxX,Math.max(8,cajaX+e.clientX-inicioX))+"px";
    caja.style.top=Math.min(maxY,Math.max(8,cajaY+e.clientY-inicioY))+"px";
  });
  function soltar(){moviendo=false;}
  barra.addEventListener("pointerup",soltar);
  barra.addEventListener("pointercancel",soltar);
  window.addEventListener("resize",function(){
    if(!modal.classList.contains("abierto")) return;
    var r=caja.getBoundingClientRect();
    caja.style.left=Math.min(Math.max(8,r.left),Math.max(8,window.innerWidth-caja.offsetWidth-8))+"px";
    caja.style.top=Math.min(Math.max(8,r.top),Math.max(8,window.innerHeight-caja.offsetHeight-8))+"px";
  });
})();

;
/* Lazo morado del 25 de noviembre (contra la violencia de género): se muestra entre el logo y el botón «Inicio»
   y desaparece solo a las 23:59 del 25/11/2026 (hora de Madrid). Para cambiar la fecha, editar FIN_LAZO_25N. */
(function(){
  var FIN_LAZO_25N = new Date("2026-11-26T00:00:00+01:00");
  var IMAGEN_LAZO_25N = "data:image/png;base64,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";

  var estilo = document.createElement("style");
  estilo.textContent = ".lazo-25n{display:block;flex:0 0 auto;height:68px;width:auto;margin:0 2px;pointer-events:none;-webkit-user-select:none;user-select:none}@media(max-width:760px){.lazo-25n{height:46px;margin:0}}@media(max-width:420px){.lazo-25n{height:40px}}";
  document.head.appendChild(estilo);

  function gestionarLazo25N(){
    var logo = document.querySelector("header .logo");
    if(!logo) return;
    var activo = new Date() < FIN_LAZO_25N;
    var lazo = document.querySelector("header .lazo-25n");
    if(activo && !lazo){
      lazo = document.createElement("img");
      lazo.className = "lazo-25n";
      lazo.src = IMAGEN_LAZO_25N;
      lazo.alt = "Lazo morado: 25 de noviembre, contra la violencia de género";
      lazo.setAttribute("role","img");
      logo.insertAdjacentElement("afterend", lazo);
    }else if(!activo && lazo){
      lazo.remove();
    }
  }

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",gestionarLazo25N);
  else gestionarLazo25N();
  window.addEventListener("load",gestionarLazo25N);
  window.addEventListener("hashchange",function(){setTimeout(gestionarLazo25N,100);});
  window.setInterval(gestionarLazo25N,1000);
})();


/* Enlaces legales pequeños en el pie, sin cambiar su diseño. */
(function(){
  function ponerEnlacesLegales(){
    var pie=document.querySelector('footer .wrap');
    if(!pie || pie.querySelector('.legal-pie')) return;
    var nav=document.createElement('nav');
    nav.className='legal-pie';
    nav.setAttribute('aria-label','Información legal');
    nav.innerHTML='<a href="/aviso-legal/">Aviso legal</a> · <a href="/privacidad/">Privacidad</a> · <a href="/cookies/">Cookies</a>';
    pie.appendChild(nav);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ponerEnlacesLegales);
  else ponerEnlacesLegales();
})();
