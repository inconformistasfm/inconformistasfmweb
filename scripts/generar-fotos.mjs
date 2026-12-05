// Genera fotos.json y versiones ligeras; compara SHA-256 para regenerar fotos reemplazadas.
// La rama de pruebas permite comprobar el proceso sin activar la publicación web.
// Se ejecuta solo con GitHub Actions cuando subes fotos a "galeria/" o "fotos-programas/".
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

const EXT = /\.(jpe?g|png|webp|gif|avif)$/i;
const collator = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });
const OPT = 'optimizadas';          // optimizadas/min/... y optimizadas/med/...
const HASH_FILE = path.join(OPT, '.hashes.json');
let hashesPrevios = {};
try { hashesPrevios = JSON.parse(fs.readFileSync(HASH_FILE, 'utf8')); } catch {}
const hashesNuevos = {};

function listar(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter(e => e.isFile() && EXT.test(e.name))
    .map(e => e.name)
    .sort(collator.compare);
}

const manifiesto = { galeria: [], programas: {} };

for (const n of listar('galeria')) manifiesto.galeria.push(`galeria/${n}`);

if (fs.existsSync('fotos-programas')) {
  const carpetas = fs.readdirSync('fotos-programas', { withFileTypes: true })
    .filter(e => e.isDirectory() && /^\d+$/.test(e.name))
    .map(e => e.name)
    .sort((a, b) => Number(a) - Number(b));
  for (const c of carpetas) {
    const fotos = listar(`fotos-programas/${c}`).map(n => `fotos-programas/${c}/${n}`);
    if (fotos.length) manifiesto.programas[c] = fotos;
  }
}

const todas = [...manifiesto.galeria, ...Object.values(manifiesto.programas).flat()];
const esperadas = new Set();

async function crear(origen, destino, ancho, calidad) {
  esperadas.add(destino);
  const hash = createHash('sha256').update(fs.readFileSync(origen)).digest('hex');
  if (fs.existsSync(destino) && hashesPrevios[destino] === hash) {
    hashesNuevos[destino] = hash;
    return;
  }
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  const temporal = `${destino}.tmp.webp`;
  try {
    await sharp(origen, { failOn: 'none' })
      .rotate()
      .resize({ width: ancho, withoutEnlargement: true })
      .webp({ quality: calidad })
      .toFile(temporal);
    fs.renameSync(temporal, destino);
    hashesNuevos[destino] = hash;
    console.log('actualizada', destino);
  } catch (e) {
    try { fs.rmSync(temporal, { force: true }); } catch {}
    console.warn('No se pudo optimizar', origen, e.message);
  }
}

for (const f of todas) {
  if (/\.gif$/i.test(f)) continue;   // los GIF se sirven tal cual
  await crear(f, `${OPT}/min/${f}.webp`, 480, 70);
  await crear(f, `${OPT}/med/${f}.webp`, 1600, 78);
}

// Borra versiones ligeras de fotos que ya no existen
(function limpiar(dir) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name).split(path.sep).join('/');
    if (e.isDirectory()) { limpiar(p); try { fs.rmdirSync(p); } catch {} }
    else if (p !== HASH_FILE && !esperadas.has(p)) fs.unlinkSync(p);
  }
})(OPT);

fs.writeFileSync(HASH_FILE, JSON.stringify(hashesNuevos, null, 1) + '\n');
fs.writeFileSync('fotos.json', JSON.stringify(manifiesto, null, 1) + '\n');
console.log(`fotos.json: ${manifiesto.galeria.length} en galeria, ${Object.keys(manifiesto.programas).length} programas con fotos`);
