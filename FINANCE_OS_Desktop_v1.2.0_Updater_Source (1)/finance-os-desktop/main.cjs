const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { autoUpdater } = require('electron-updater');

let win;
let dataPath;
let backupDir;
let stateCache;
let updateState = { status: 'idle', version: null, message: 'Atualizações não verificadas.' };

function defaultState() {
  return { transactions: [], initialized: true, people: [], goals: [], budgets: {} };
}

function atomicWriteJson(filePath, value) {
  const tempPath = `${filePath}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(value, null, 2), 'utf8');
  fs.renameSync(tempPath, filePath);
}

function openDataStore() {
  const userDir = app.getPath('userData');
  dataPath = path.join(userDir, 'finance-os-data.json');
  backupDir = path.join(userDir, 'backups');
  fs.mkdirSync(backupDir, { recursive: true });

  if (fs.existsSync(dataPath)) {
    try {
      stateCache = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    } catch (error) {
      const recoveryPath = path.join(backupDir, `finance-os-corrompido-${Date.now()}.json`);
      try { fs.copyFileSync(dataPath, recoveryPath); } catch {}
      stateCache = defaultState();
      atomicWriteJson(dataPath, stateCache);
      console.error('O arquivo de dados estava inválido. Uma cópia foi preservada em:', recoveryPath, error);
    }
  } else {
    stateCache = defaultState();
    atomicWriteJson(dataPath, stateCache);
  }
}

function readState() {
  return stateCache || defaultState();
}

function writeState(state) {
  if (!state || !Array.isArray(state.transactions) || !Array.isArray(state.people)) {
    throw new Error('Estrutura de dados inválida.');
  }
  atomicWriteJson(dataPath, state);
  stateCache = state;
  return true;
}

function runAutomaticBackup(force = false) {
  try {
    if (!dataPath || !fs.existsSync(dataPath)) return;
    const today = new Date().toISOString().slice(0, 10);
    const destination = path.join(backupDir, `finance-os-auto-${today}.json`);
    if (force || !fs.existsSync(destination)) {
      fs.copyFileSync(dataPath, destination);
    }
    const files = fs.readdirSync(backupDir)
      .filter(n => n.startsWith('finance-os-auto-') && n.endsWith('.json'))
      .sort();
    while (files.length > 30) fs.rmSync(path.join(backupDir, files.shift()), { force: true });
  } catch (err) { console.error('Falha no backup automático:', err); }
}

function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 940, minWidth: 1050, minHeight: 700,
    backgroundColor: '#080d18',
    title: 'FINANCE OS',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });
  win.loadFile(path.join(__dirname, 'src', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://')) shell.openExternal(url);
    return { action: 'deny' };
  });
}

ipcMain.on('finance:load', event => { event.returnValue = readState(); });
ipcMain.on('finance:save', (event, state) => {
  try { event.returnValue = { ok: writeState(state) }; }
  catch (error) { event.returnValue = { ok: false, error: error.message }; }
});
ipcMain.handle('finance:backup', async () => {
  const suggested = `finance-os-backup-${new Date().toISOString().slice(0,10)}.json`;
  const result = await dialog.showSaveDialog(win, {
    title: 'Salvar backup do FINANCE OS', defaultPath: path.join(app.getPath('documents'), suggested),
    filters: [{ name: 'Backup FINANCE OS', extensions: ['json'] }]
  });
  if (result.canceled || !result.filePath) return { canceled: true };
  fs.writeFileSync(result.filePath, JSON.stringify({ app: 'FINANCE OS', version: app.getVersion(), exportedAt: new Date().toISOString(), data: readState() }, null, 2), 'utf8');
  return { ok: true, filePath: result.filePath };
});
ipcMain.handle('finance:restore', async () => {
  const result = await dialog.showOpenDialog(win, {
    title: 'Restaurar backup do FINANCE OS', properties: ['openFile'],
    filters: [{ name: 'Backup FINANCE OS', extensions: ['json'] }]
  });
  if (result.canceled || !result.filePaths[0]) return { canceled: true };
  const parsed = JSON.parse(fs.readFileSync(result.filePaths[0], 'utf8'));
  const state = parsed.data || parsed;
  writeState(state);
  return { ok: true };
});
ipcMain.handle('finance:backup-info', () => ({
  database: dataPath, backupFolder: backupDir,
  automatic: true,
  lastBackup: fs.readdirSync(backupDir).filter(n => n.startsWith('finance-os-auto-')).sort().at(-1) || null
}));
ipcMain.handle('finance:open-backup-folder', () => shell.openPath(backupDir));


function sendUpdateStatus(patch) {
  updateState = { ...updateState, ...patch };
  if (win && !win.isDestroyed()) win.webContents.send('app:update-status', updateState);
}

function configureAutoUpdater() {
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.allowPrerelease = false;
  autoUpdater.on('checking-for-update', () => sendUpdateStatus({ status: 'checking', message: 'Verificando atualizações...' }));
  autoUpdater.on('update-available', info => sendUpdateStatus({ status: 'available', version: info.version, message: `Versão ${info.version} disponível.` }));
  autoUpdater.on('update-not-available', info => sendUpdateStatus({ status: 'current', version: info.version, message: 'Você já está utilizando a versão mais recente.' }));
  autoUpdater.on('download-progress', p => sendUpdateStatus({ status: 'downloading', percent: Math.round(p.percent), message: `Baixando atualização: ${Math.round(p.percent)}%` }));
  autoUpdater.on('update-downloaded', info => sendUpdateStatus({ status: 'downloaded', version: info.version, message: `Versão ${info.version} baixada. Reinicie para instalar.` }));
  autoUpdater.on('error', err => sendUpdateStatus({ status: 'error', message: `Não foi possível atualizar: ${err.message}` }));
}

ipcMain.handle('app:version', () => app.getVersion());
ipcMain.handle('app:update-status', () => updateState);
ipcMain.handle('app:check-updates', async () => {
  if (!app.isPackaged) return { status: 'dev', message: 'Verificação disponível na versão instalada.' };
  try { await autoUpdater.checkForUpdates(); return updateState; }
  catch (err) { sendUpdateStatus({ status: 'error', message: err.message }); return updateState; }
});
ipcMain.handle('app:download-update', async () => {
  try { await autoUpdater.downloadUpdate(); return { ok: true }; }
  catch (err) { sendUpdateStatus({ status: 'error', message: err.message }); return { ok: false, error: err.message }; }
});
ipcMain.handle('app:install-update', () => {
  runAutomaticBackup(true);
  autoUpdater.quitAndInstall();
});

app.whenReady().then(() => {
  app.setAppUserModelId('br.financeos.desktop');
  openDataStore();
  configureAutoUpdater();
  runAutomaticBackup();
  setInterval(runAutomaticBackup, 60 * 60 * 1000);
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('before-quit', () => { runAutomaticBackup(true); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
