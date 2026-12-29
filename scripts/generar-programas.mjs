// Crea una página por cada programa (/programa/NÚMERO/) a partir de datos/programas.js
// y regenera sitemap.xml. Se ejecuta solo desde GitHub Actions ("Actualizar sitemap").
//
//   node scripts/generar-programas.mjs         -> páginas + sitemap (conserva las fechas de las secciones)
//   node scripts/generar-programas.mjs --hoy   -> igual, pero pone la fecha de hoy en las secciones
//
// Los programas con "desde" en el futuro tienen página, pero con "noindex" y sin entrar en el
// sitemap hasta que llegue su fecha (la siguiente ejecución diaria los deja listos para Google).
import fs from 'fs';
import vm from 'vm';

const WEB = 'https://inconformistasfm.es';
const BLOG = 'https://inconformistasfm.blogspot.com/';
const IVOOX = 'https://www.ivoox.com/podcast-inconformistas-fm_sq_f166496_1.html';
const IMG_DEFECTO = WEB + '/img/compartir.jpg';
const MAX_OG = 600 * 1024; // las fotos más pesadas no se usan como imagen al compartir
const SECCIONES = ['', 'programas/', 'noticias/', 'equipo/', 'galeria/', 'cancion-de-la-semana/', 'radio/', 'contacto/', 'madrinas/'];
// Fichas especiales hechas a mano: el generador NO las sobrescribe ni las borra nunca.
// Para proteger otra ficha en el futuro, añade su número a esta lista.
// Si una ficha protegida lleva "noindex" en su HTML, tampoco entra en el sitemap
// hasta que se le quite el noindex a mano en su propio archivo.
const FICHAS_PROTEGIDAS = new Set([286]);
const ponerHoy = process.argv.includes('--hoy');
const ahora = new Date();

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ruta = p => String(p).split('/').map(encodeURIComponent).join('/');
const esGif = p => /\.gif$/i.test(p);

// ---- datos
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('datos/programas.js', 'utf8'), ctx);
const lista = (ctx.window.PROGRAMAS || [])
  .filter(p => p && Number.isInteger(p.n) && p.n > 0 && typeof p.titulo === 'string' && p.titulo.trim())
  .sort((a, b) => b.n - a.n);
if (!lista.length) { console.error('ERROR: no hay programas en datos/programas.js'); process.exit(1); }

let fotos = {};
try { fotos = JSON.parse(fs.readFileSync('fotos.json', 'utf8')).programas || {}; } catch (e) { /* sin fotos */ }

// ---- plantilla: se toma de /programas/ para que la cabecera, el pie y los reproductores sean los mismos
const plantilla = fs.readFileSync('programas/index.html', 'utf8');
const iBody = plantilla.indexOf('<body>');
const iMain = plantilla.indexOf('<main id="main">');
const iFinMain = plantilla.indexOf('</main>') + '</main>'.length;
const iFavicon = plantilla.indexOf('<link href="/favicon.ico"');
const iFinHead = plantilla.indexOf('</head>');
if ([iBody, iMain, iFinMain, iFavicon, iFinHead].some(i => i < 0)) {
  console.error('ERROR: no encuentro las partes esperadas en programas/index.html');
  process.exit(1);
}
const cuerpoAntes = plantilla.slice(iBody, iMain);
const cuerpoDespues = plantilla.slice(iFinMain);
const cabezaFinal = plantilla.slice(iFavicon, iFinHead);

const fechaLarga = d => new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'Europe/Madrid' }).format(d);
const fechaISO = d => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(d); // AAAA-MM-DD

// Fecha segura del programa, sin inventarla: solo consta si viene en
// "desde", en el identificador de Archive (inconformistas-fm-N-AAAA-MM-DD-…)
// o escrita completa en el título. Si no consta, no se pone ninguna.
const MESES = { ene: 1, feb: 2, mar: 3, abr: 4, may: 5, jun: 6, jul: 7, ago: 8, sep: 9, sept: 9, oct: 10, nov: 11, dic: 12,
  enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6, julio: 7, agosto: 8,
  septiembre: 9, setiembre: 9, octubre: 10, noviembre: 11, diciembre: 12 };
function fechaValida(y, m, d) {
  const f = new Date(Date.UTC(y, m - 1, d, 12));
  return (f.getUTCFullYear() === y && f.getUTCMonth() === m - 1 && f.getUTCDate() === d) ? f : null;
}
function fechaSegura(p) {
  if (p.desde) { const d = new Date(p.desde); if (!isNaN(d)) return d; }
  // El número del identificador debe ser el de este programa: si el audio
  // enlazado es de otro (p. ej. el 203 suena con el del 167), su fecha no vale.
  const enArchive = String(p.archive || '').match(new RegExp(`inconformistas-fm-${p.n}-(\\d{4})-(\\d{2})-(\\d{2})-`, 'i'));
  if (enArchive) return fechaValida(+enArchive[1], +enArchive[2], +enArchive[3]);
  const t = String(p.titulo || '');
  let m = t.match(/\b(\d{1,2})[/-](\d{1,2})[/-](\d{4})\b/);
  if (m) return fechaValida(+m[3], +m[2], +m[1]);
  m = t.match(/\b(\d{1,2})(?:\s+de)?\s+(ene|feb|mar|abr|may|jun|jul|ago|sept?|oct|nov|dic|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)(?:\s+de)?\s+(\d{4})\b/i);
  if (m) return fechaValida(+m[3], MESES[m[2].toLowerCase()], +m[1]);
  m = t.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (m) return fechaValida(+m[1], +m[2], +m[3]);
  return null;
}

function portadaDe(n) {
  const f = fotos[String(n)] || [];
  return f.find(x => /(^|\/)portada[^\/]*$/i.test(x)) || f[0] || null;
}

function pagina(p, anterior, siguiente) {
  const n = p.n;
  const titulo = p.titulo.trim();
  const desde = p.desde ? new Date(p.desde) : null;
  const pendiente = !!(desde && !isNaN(desde) && desde > ahora);
  const url = `${WEB}/programa/${n}/`;
  const titPagina = `Programa ${n}: ${titulo} · Inconformistas FM`;
  const desc = `Escucha el programa ${n} de Inconformistas FM: ${titulo}. Entrevistas, música y cultura en Radio Villalba 107.4 FM.`;

  // foto
  const portada = portadaDe(n);
  let imgOg = IMG_DEFECTO, bloqueFoto = '';
  if (portada) {
    const med = `optimizadas/med/${portada}.webp`;
    const src = (!esGif(portada) && fs.existsSync(med)) ? '/' + ruta(med) : '/' + ruta(portada);
    bloqueFoto = `<p class="ficha-foto"><img src="${esc(src)}" alt="Foto del programa ${n}: ${esc(titulo)}" decoding="async"></p>`;
    try {
      if (/\.(jpe?g|png)$/i.test(portada) && fs.statSync(portada).size <= MAX_OG) imgOg = WEB + '/' + ruta(portada);
    } catch (e) { /* se queda la imagen por defecto */ }
  }

  // botones
  const b = [];
  // Con audio en Archive, o solo con el audio antiguo de Box, manda el
  // reproductor propio de la web; el href queda como salida si no hay
  // JavaScript. Sin episodio en iVoox nunca se manda a su canal general.
  const esBox = /^https?:\/\/(?:www\.|app\.)?box\.(?:com|net)\/(?:s|shared)\/[^/?#]+/i.test(p.audio || '');
  if (p.archive) b.push(`<a class="btn rosa" href="${esc(p.archive)}" onclick="return reproducirPrograma(${n});">▶ Escuchar ahora</a>`);
  else if (p.ivoox && /archive\.org/i.test(p.ivoox)) b.push(`<a class="btn rosa" href="${esc(p.ivoox)}" target="_blank" rel="noopener">▶ Escuchar ahora</a>`);
  else if (p.ivoox) b.push(`<a class="btn rosa" href="${esc(p.ivoox)}" onclick="return abrirIvoox(this.getAttribute('href'));">▶ Escuchar ahora</a>`);
  else if (esBox) b.push(`<a class="btn rosa" href="${esc(p.audio)}" onclick="return reproducirPrograma(${n});">▶ Escuchar ahora</a>`);
  if (p.audio) b.push(`<a class="btn blanco" href="${esc(p.audio)}" target="_blank" rel="noopener">Audio de archivo</a>`);
  if (!p.archive && !p.ivoox && !p.audio) b.push(`<button type="button" class="btn rosa" disabled aria-disabled="true">Audio por localizar</button>`);
  if (p.spotify) b.push(`<a class="btn blanco" href="${esc(p.spotify)}" onclick="return abrirSpotify(this.getAttribute('href'));">▶ Spotify</a>`);
  const blogUrl = p.blog || BLOG + 'search?q=' + encodeURIComponent(titulo.split('·')[0].trim());
  b.push(`<a class="btn blanco" href="${esc(blogUrl)}" target="_blank" rel="noopener">${p.blog ? 'Entrada en el blog' : 'Buscar en el blog antiguo'}</a>`);
  if (portada && (fotos[String(n)] || []).length > 1) b.push(`<a class="btn blanco" href="/fotosprograma/?programa=${n}">📷 Todas las fotos</a>`);
  b.push(`<button type="button" class="btn blanco" data-t="${esc('Programa ' + n + ': ' + titulo)}" data-u="${esc(url)}" onclick="return compartirPrograma(this)">↗ Compartir</button>`);

  const fechaPrograma = fechaSegura(p);
  const fecha = fechaPrograma ? ` Fecha del programa: ${fechaLarga(fechaPrograma)}.` : '';
  // No enlazar a programas que aún no han llegado a su fecha de publicación.
  const esPendiente = q => { const d = q && q.desde ? new Date(q.desde) : null; return !!(d && !isNaN(d) && d > ahora); };
  const nav = [];
  if (anterior && !esPendiente(anterior)) nav.push(`<a href="/programa/${anterior.n}/">← Programa ${anterior.n}</a>`);
  if (siguiente && !esPendiente(siguiente)) nav.push(`<a href="/programa/${siguiente.n}/">Programa ${siguiente.n} →</a>`);

  const main = `<main id="main"><section class="seccion"><div class="wrap ficha">
<p class="ficha-migas"><a href="/programas/">← Todos los programas</a></p>
<h1>Programa ${n}: ${esc(titulo)}${p.ejemplo ? '<span class="ejemplo-badge">EJEMPLO</span>' : ''}</h1>
<p class="intro">Programa número ${n} de Inconformistas FM, en Radio Villalba 107.4 FM.${esc(fecha)}</p>
${bloqueFoto}
<p class="ficha-botones">${b.join('\n')}</p>
${nav.length ? `<p class="ficha-nav">${nav.join(' · ')}</p>` : ''}
</div></section></main>`;

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'PodcastEpisode',
    name: `Programa ${n}: ${titulo}`,
    url,
    episodeNumber: n,
    description: desc,
    inLanguage: 'es',
    partOfSeries: { '@type': 'PodcastSeries', name: 'Inconformistas FM', url: WEB + '/programas/' }
  };
  if (fechaPrograma) ld.datePublished = fechaISO(fechaPrograma);
  if (imgOg !== IMG_DEFECTO) ld.image = imgOg;
  const json = JSON.stringify(ld, null, 2).replace(/</g, '\\u003c');

  const cabeza = `<head>
<meta charset="utf-8"/>
<meta content="width=device-width, initial-scale=1, viewport-fit=cover" name="viewport"/>
<base href="/"/>
<title>${esc(titPagina)}</title>
<meta content="${esc(desc)}" name="description"/>
<link href="${url}" rel="canonical"/>
<meta content="${pendiente ? 'noindex,follow' : 'index,follow,max-image-preview:large'}" name="robots"/>
<meta content="Inconformistas FM" name="author"/>
<meta content="#FFF6E9" name="theme-color"/>
<meta content="article" property="og:type"/>
<meta content="${esc(titPagina)}" property="og:title"/>
<meta content="${esc(desc)}" property="og:description"/>
<meta content="${url}" property="og:url"/>
<meta content="Inconformistas FM" property="og:site_name"/>
<meta content="${esc(imgOg)}" property="og:image"/>
<meta content="summary_large_image" name="twitter:card"/>
<meta content="${esc(imgOg)}" name="twitter:image"/>
<script type="application/ld+json">
${json}
</script>
${cabezaFinal}
</head>`;

  return { html: `<!DOCTYPE html>\n<html lang="es">\n${cabeza}\n${cuerpoAntes}${main}${cuerpoDespues}`, indexable: !pendiente, desde };
}

// ---- escribir páginas
const hechas = new Set();
const indexables = [];
let nuevas = 0, cambiadas = 0, protegidas = 0;
lista.forEach((p, i) => {
  const siguiente = lista[i - 1] || null; // la lista va de mayor a menor
  const anterior = lista[i + 1] || null;
  const r = pagina(p, anterior, siguiente);
  const dir = `programa/${p.n}`;
  const f = `${dir}/index.html`;
  const previo = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null;
  if (FICHAS_PROTEGIDAS.has(p.n) && previo !== null) {
    // Ficha especial: se respeta tal cual está, sin sobrescribirla.
    protegidas++;
    hechas.add(String(p.n));
    // Solo entra en el sitemap si su propio HTML no dice noindex.
    if (r.indexable && !/name="robots"[^>]*noindex|noindex[^>]*name="robots"/i.test(previo)) {
      indexables.push({ n: p.n, desde: r.desde });
    }
    return;
  }
  fs.mkdirSync(dir, { recursive: true });
  if (previo !== r.html) { fs.writeFileSync(f, r.html); previo === null ? nuevas++ : cambiadas++; }
  hechas.add(String(p.n));
  if (r.indexable) indexables.push({ n: p.n, desde: r.desde });
});

// borrar páginas de programas que ya no existen en la lista
let borradas = 0;
if (fs.existsSync('programa')) {
  for (const d of fs.readdirSync('programa')) {
    if (/^\d+$/.test(d) && !hechas.has(d) && !FICHAS_PROTEGIDAS.has(Number(d))) { fs.rmSync(`programa/${d}`, { recursive: true, force: true }); borradas++; }
  }
}

// ---- sitemap
const hoy = new Date().toISOString().slice(0, 10);
let previas = {};
if (fs.existsSync('sitemap.xml')) {
  for (const m of fs.readFileSync('sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)) previas[m[1]] = m[2];
}
const filas = [];
for (const r of SECCIONES) {
  const loc = `${WEB}/${r}`;
  filas.push([loc, ponerHoy ? hoy : (previas[loc] || hoy)]);
}
for (const x of indexables) {
  const loc = `${WEB}/programa/${x.n}/`;
  filas.push([loc, (x.desde && !isNaN(x.desde)) ? fechaISO(x.desde) : (previas[loc] || null)]);
}
const xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
  .concat(filas.map(([loc, mod]) => `  <url>\n    <loc>${loc}</loc>${mod ? `\n    <lastmod>${mod}</lastmod>` : ''}\n  </url>`))
  .concat(['</urlset>', '']).join('\n');
fs.writeFileSync('sitemap.xml', xml);

console.log(`Programas: ${lista.length} (${indexables.length} para Google, ${lista.length - indexables.length} fuera del sitemap por fecha o noindex). ` +
  `Páginas nuevas: ${nuevas}, modificadas: ${cambiadas}, borradas: ${borradas}, protegidas respetadas: ${protegidas}. Sitemap: ${filas.length} direcciones.`);
