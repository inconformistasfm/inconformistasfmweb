// Sube la versión de los archivos de la web (app, datos y estilos) en
// todas las páginas, para que el navegador no reutilice una copia vieja
// de su caché tras publicar un cambio (p. ej. programas nuevos en Archive).
//
//   node scripts/subir-version-web.mjs 2026-12-28-archive2
//
// Hay que ejecutarlo cada vez que cambien assets/app.js,
// assets/estilos.css, datos/programas.js o datos/cancion-semana.js,
// con una versión distinta de la anterior.
import fs from 'fs';
import path from 'path';

const version = process.argv[2];
if (!version || !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(version)) {
  console.error('Uso: node scripts/subir-version-web.mjs VERSION');
  console.error('Ejemplo: node scripts/subir-version-web.mjs 2026-12-28-archive2');
  process.exit(1);
}

const ACTIVOS = [
  '/assets/estilos.css',
  '/assets/analitica.js',
  '/assets/app.js',
  '/datos/programas.js',
  '/datos/cancion-semana.js',
];

function* htmls(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* htmls(p);
    else if (e.name.endsWith('.html')) yield p;
  }
}

let paginas = 0, enlaces = 0;
for (const f of htmls('.')) {
  const antes = fs.readFileSync(f, 'utf8');
  let txt = antes;
  for (const a of ACTIVOS) {
    const re = new RegExp(a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(\\?v=[^"\']*)?"', 'g');
    txt = txt.replace(re, (m) => { enlaces++; return a + '?v=' + version + '"'; });
  }
  if (txt !== antes) { fs.writeFileSync(f, txt); paginas++; }
}

// La canción de la semana también se carga desde app.js en algunas páginas.
const app = 'assets/app.js';
const antesApp = fs.readFileSync(app, 'utf8');
const despuesApp = antesApp.replace(
  /\/datos\/cancion-semana\.js(\?v=[^"']*)?"/g,
  '/datos/cancion-semana.js?v=' + version + '"'
);
if (despuesApp !== antesApp) fs.writeFileSync(app, despuesApp);

console.log(`Versión ${version}: ${enlaces} enlaces en ${paginas} páginas actualizados.`);
