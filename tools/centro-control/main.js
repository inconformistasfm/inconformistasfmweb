const { app, BrowserWindow, ipcMain, safeStorage } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

const REPO = 'inconformistasfm/inconformistasfmweb';
const BRANCH = 'centro-control-inconformistas';
const API = 'https://api.github.com';
let win;

function tokenFile() { return path.join(app.getPath('userData'), 'github-token.bin'); }
function readToken() {
  try {
    if (!fs.existsSync(tokenFile()) || !safeStorage.isEncryptionAvailable()) return null;
    return safeStorage.decryptString(fs.readFileSync(tokenFile()));
  } catch { return null; }
}
function writeToken(token) {
  if (!safeStorage.isEncryptionAvailable()) throw new Error('Windows no ofrece almacenamiento cifrado en este momento.');
  fs.writeFileSync(tokenFile(), safeStorage.encryptString(token));
}
async function gh(pathname, options = {}) {
  const token = readToken();
  if (!token) throw new Error('Primero conecta GitHub desde Ajustes.');
  const response = await fetch(API + pathname, {
    ...options,
    headers: {
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Authorization': 'Bearer ' + token,
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {})
    }
  });
  const raw = await response.text();
  let data = {};
  try { data = raw ? JSON.parse(raw) : {}; } catch {}
  if (!response.ok) {
    const message = data.message || ('Error de GitHub: ' + response.status);
    if (response.status === 401) throw new Error('GitHub no acepta el token. Comprueba que sea correcto.');
    if (response.status === 403) throw new Error('GitHub ha denegado el acceso. Revisa los permisos Contents: Read and write.');
    if (response.status === 404) throw new Error('No se encuentra el repositorio, la rama o el archivo solicitado.');
    throw new Error(message);
  }
  return data;
}
function contentPath(p) { return p.split('/').map(encodeURIComponent).join('/'); }
async function getTextFile(p) {
  const data = await gh('/repos/' + REPO + '/contents/' + contentPath(p) + '?ref=' + encodeURIComponent(BRANCH));
  if (!data.content) throw new Error('GitHub no devolvió el contenido de ' + p);
  return Buffer.from(data.content, 'base64').toString('utf8');
}
async function getRef() {
  return gh('/repos/' + REPO + '/git/ref/heads/' + encodeURIComponent(BRANCH));
}
async function loadData() {
  const [programSource, photosSource, ref] = await Promise.all([
    getTextFile('datos/programas.js'),
    getTextFile('fotos.json'),
    getRef()
  ]);
  const start = programSource.indexOf('window.PROGRAMAS=[');
  const end = programSource.indexOf('];', start);
  if (start < 0 || end < 0) throw new Error('No reconozco el formato de datos/programas.js. No se ha modificado nada.');
  const body = programSource.slice(start + 'window.PROGRAMAS=['.length, end);
  const programs = [];
  for (const match of body.matchAll(/\{[^\n]*\}/g)) {
    try { programs.push(JSON.parse(match[0])); } catch { throw new Error('Hay una ficha de programa que no se puede leer. No se ha modificado nada.'); }
  }
  let photos;
  try { photos = JSON.parse(photosSource); } catch { throw new Error('No se puede leer fotos.json. No se ha modificado nada.'); }
  return {
    programs: programs.sort((a,b) => b.n-a.n),
    programSource,
    photos,
    branch: BRANCH,
    commit: ref.object.sha,
    repo: REPO
  };
}
ipcMain.handle('cc:token-status', () => ({ connected: !!readToken(), encrypted: safeStorage.isEncryptionAvailable() }));
ipcMain.handle('cc:save-token', async (_e, token) => {
  if (typeof token !== 'string' || token.trim().length < 20) throw new Error('El token parece incompleto.');
  const previous = readToken();
  try {
    // Comprueba acceso al repositorio antes de guardar el token.
    const response = await fetch(API + '/repos/' + REPO, {
      headers: { 'Accept': 'application/vnd.github+json', 'Authorization': 'Bearer ' + token.trim(), 'X-GitHub-Api-Version': '2022-11-28' }
    });
    if (!response.ok) throw new Error(response.status === 401 ? 'Token incorrecto.' : 'No se puede acceder al repositorio con este token.');
    writeToken(token.trim());
    await getRef();
    return { connected: true };
  } catch (err) {
    if (previous) writeToken(previous);
    throw err;
  }
});
ipcMain.handle('cc:clear-token', () => {
  try { fs.rmSync(tokenFile(), { force: true }); } catch {}
  return { connected: false };
});
ipcMain.handle('cc:load', async () => loadData());
ipcMain.handle('cc:commit', async (_e, payload) => {
  if (!payload || !Array.isArray(payload.files) || !Array.isArray(payload.deletions)) throw new Error('Los cambios recibidos no son válidos.');
  if (payload.files.length > 35 || payload.deletions.length > 60) throw new Error('Has seleccionado demasiados archivos para una sola operación. Divide el trabajo.');
  const initialRef = await getRef();
  const parentSha = initialRef.object.sha;
  const parent = await gh('/repos/' + REPO + '/git/commits/' + parentSha);
  const treeItems = [];
  for (const file of payload.files) {
    if (!file || typeof file.path !== 'string' || !file.path.startsWith('datos/') && !file.path.startsWith('fotos-programas/') && !file.path.startsWith('galeria/')) {
      throw new Error('Ruta no permitida: el Centro de Control solo puede modificar datos y fotografías.');
    }
    const encoding = file.encoding === 'base64' ? 'base64' : 'utf-8';
    const blob = await gh('/repos/' + REPO + '/git/blobs', { method: 'POST', body: JSON.stringify({ content: file.content, encoding }) });
    treeItems.push({ path: file.path, mode: '100644', type: 'blob', sha: blob.sha });
  }
  for (const p of payload.deletions) {
    if (typeof p !== 'string' || !p.startsWith('fotos-programas/') && !p.startsWith('galeria/')) throw new Error('Solo se permite retirar fotografías desde el Centro de Control.');
    treeItems.push({ path: p, mode: '100644', type: 'blob', sha: null });
  }
  if (!treeItems.length) throw new Error('No hay cambios pendientes.');
  const tree = await gh('/repos/' + REPO + '/git/trees', { method: 'POST', body: JSON.stringify({ base_tree: parent.tree.sha, tree: treeItems }) });
  const commit = await gh('/repos/' + REPO + '/git/commits', { method: 'POST', body: JSON.stringify({
    message: (payload.message || 'Actualizar contenidos desde Centro de Control').slice(0, 120),
    tree: tree.sha,
    parents: [parentSha]
  }) });
  const latest = await getRef();
  if (latest.object.sha !== parentSha) throw new Error('La rama ha cambiado mientras preparábamos los cambios. No se ha guardado el commit. Pulsa Actualizar y vuelve a intentarlo.');
  await gh('/repos/' + REPO + '/git/refs/heads/' + encodeURIComponent(BRANCH), {
    method: 'PATCH',
    body: JSON.stringify({ sha: commit.sha, force: false })
  });
  return { commit: commit.sha, branch: BRANCH, files: treeItems.length };
});
function createWindow() {
  win = new BrowserWindow({
    width: 1240, height: 850, minWidth: 980, minHeight: 700,
    backgroundColor: '#111318',
    title: 'Inconformistas FM - Centro de Control',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.loadFile(path.join(__dirname, 'index.html'));
}
app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
