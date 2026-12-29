// Genera fotos.json (lista de fotos) y las versiones ligeras de cada imagen.
// Se ejecuta solo con GitHub Actions cuando subes fotos a "galeria/" o "fotos-programas/".
// Nunca borra fotos ya apuntadas en fotos.json: solo añade las nuevas.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const EXT = /\.(jpe?g|png|webp|gif|avif|jfif)$/i;
const collator = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });
const OPT = 'optimizadas';          // optimizadas/min/... y optimizadas/med/...

function listar(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter(e => e.isFile() && EXT.test(e.name))
    .map(e => e.name)
    .sort(collator.compare);
}

const sinCeros = n => String(Number(n));
const unicasOrdenadas = lista => [...new Set(lista)].sort(collator.compare);

// Parte de la lista actual para no perder ninguna foto ya apuntada,
// aunque su carpeta ya no exista. Las claves se normalizan sin ceros
// ("036" pasa a "36") manteniendo las rutas exactas.
let anterior = { galeria: [], programas: {} };
try { anterior = JSON.parse(fs.readFileSync('fotos.json', 'utf8')); } catch (e) { /* primera vez */ }

const manifiesto = { galeria: [], programas: {} };
manifiesto.galeria = unicasOrdenadas([
  ...(Array.isArray(anterior.galeria) ? anterior.galeria : []),
  ...listar('galeria').map(n => `galeria/${n}`),
]);

const programas = {};
for (const [clave, fotos] of Object.entries(anterior.programas || {})) {
  if (!/^\d+$/.test(clave) || !Array.isArray(fotos)) continue;
  const numero = sinCeros(clave);
  programas[numero] = unicasOrdenadas([...(programas[numero] || []), ...fotos]);
}

if (fs.existsSync('fotos-programas')) {
  const carpetas = fs.readdirSync('fotos-programas', { withFileTypes: true })
    .filter(e => e.isDirectory() && /^\d+$/.test(e.name))
    .map(e => e.name)
    .sort((a, b) => Number(a) - Number(b));
  for (const c of carpetas) {
    const fotos = listar(`fotos-programas/${c}`).map(n => `fotos-programas/${c}/${n}`);
    if (fotos.length) {
      const numero = sinCeros(c);
      programas[numero] = unicasOrdenadas([...(programas[numero] || []), ...fotos]);
    }
  }
}

for (const numero of Object.keys(programas).sort((a, b) => Number(a) - Number(b))) {
  manifiesto.programas[numero] = programas[numero];
}

const todas = [...manifiesto.galeria, ...Object.values(manifiesto.programas).flat()]
  .filter(f => fs.existsSync(f));
const esperadas = new Set();

// Huellas de los originales ya optimizados: si una foto se sustituye por otra
// con el mismo nombre, su huella cambia y la versión WebP se regenera.
// Los originales nunca se tocan. El archivo de huellas vive en optimizadas/
// y se guarda en el repositorio junto a las versiones ligeras.
const FICHERO_HUELLAS = `${OPT}/huellas.json`;
let huellas = {};
try { huellas = JSON.parse(fs.readFileSync(FICHERO_HUELLAS, 'utf8')); } catch (e) { /* primera vez */ }
const huellasNuevas = {};
esperadas.add(FICHERO_HUELLAS);

const huellaDe = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');

async function crear(origen, destino, ancho, calidad) {
  esperadas.add(destino);
  const huella = huellaDe(origen);
  huellasNuevas[destino] = huella;
  const existia = fs.existsSync(destino);
  if (existia && huellas[destino] === huella) return; // ya está al día
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  try {
    await sharp(origen, { failOn: 'none' })
      .rotate()
      .resize({ width: ancho, withoutEnlargement: true })
      .webp({ quality: calidad })
      .toFile(destino);
    console.log(existia ? 'regenerada' : 'creada', destino);
  } catch (e) {
    console.warn('No se pudo optimizar', origen, e.message);
  }
}

for (const f of todas) {
  if (/\.gif$/i.test(f)) continue;   // los GIF se sirven tal cual
  // Versión móvil (320px) para las tarjetas de Programas, que en el móvil
  // se ven a unos 155px de ancho; la de 480px queda para pantallas retina.
  if (f.startsWith('fotos-programas/')) await crear(f, `${OPT}/movil/${f}.webp`, 320, 65);
  await crear(f, `${OPT}/min/${f}.webp`, 480, 70);
  await crear(f, `${OPT}/med/${f}.webp`, 1600, 78);
}

// Borra versiones ligeras de fotos que ya no existen
(function limpiar(dir) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name).split(path.sep).join('/');
    if (e.isDirectory()) { limpiar(p); try { fs.rmdirSync(p); } catch {} }
    else if (!esperadas.has(p)) fs.unlinkSync(p);
  }
})(OPT);

fs.mkdirSync(OPT, { recursive: true });
fs.writeFileSync(FICHERO_HUELLAS, JSON.stringify(huellasNuevas, null, 1) + '\n');
fs.writeFileSync('fotos.json', JSON.stringify(manifiesto, null, 1) + '\n');
console.log(`fotos.json: ${manifiesto.galeria.length} en galeria, ${Object.keys(manifiesto.programas).length} programas con fotos`);
