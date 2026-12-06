const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('financeOS', {
  loadState: () => ipcRenderer.sendSync('finance:load'),
  saveState: state => ipcRenderer.sendSync('finance:save', state),
  createBackup: () => ipcRenderer.invoke('finance:backup'),
  restoreBackup: () => ipcRenderer.invoke('finance:restore'),
  backupInfo: () => ipcRenderer.invoke('finance:backup-info'),
  openBackupFolder: () => ipcRenderer.invoke('finance:open-backup-folder'),
  appVersion: () => ipcRenderer.invoke('app:version'),
  updateStatus: () => ipcRenderer.invoke('app:update-status'),
  checkUpdates: () => ipcRenderer.invoke('app:check-updates'),
  downloadUpdate: () => ipcRenderer.invoke('app:download-update'),
  installUpdate: () => ipcRenderer.invoke('app:install-update'),
  onUpdateStatus: callback => ipcRenderer.on('app:update-status', (_event, status) => callback(status))
});
