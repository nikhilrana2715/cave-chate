// ============================================================
// MRS Chat — Electron Preload Script
// Expose limited APIs to the renderer process
// ============================================================

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
  // Window controls
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close'),

  // Desktop notifications
  showNotification: (title, body) => {
    ipcRenderer.send('show-notification', { title, body });
  },

  // Platform detection
  platform: process.platform,
  isDesktop: true,

  // File drag and drop
  onFileDrop: (callback) => {
    ipcRenderer.on('file-dropped', (event, filePath) => {
      callback(filePath);
    });
  },
});
