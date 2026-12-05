const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('centroControl', {
  tokenStatus: () => ipcRenderer.invoke('cc:token-status'),
  saveToken: token => ipcRenderer.invoke('cc:save-token', token),
  clearToken: () => ipcRenderer.invoke('cc:clear-token'),
  load: () => ipcRenderer.invoke('cc:load'),
  commit: payload => ipcRenderer.invoke('cc:commit', payload)
});
