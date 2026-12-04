const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("cutAuraDesktop", {
  isDesktop: true,
  platform: process.platform,
  arch: process.arch,
  getSystemInfo: () => ipcRenderer.invoke("desktop:get-system-info"),
  openProjectDialog: () => ipcRenderer.invoke("desktop:open-project-dialog"),
  saveProjectDialog: (suggestedName) => ipcRenderer.invoke("desktop:save-project-dialog", suggestedName),
  saveExportDialog: (suggestedName, filters) => ipcRenderer.invoke("desktop:save-export-dialog", suggestedName, filters),
  writeBinaryFile: (filePath, base64OrBuffer) => ipcRenderer.invoke("desktop:write-binary-file", filePath, base64OrBuffer),
  readBinaryFile: (filePath) => ipcRenderer.invoke("desktop:read-binary-file", filePath),
  listLocalProjects: () => ipcRenderer.invoke("desktop:list-local-projects"),
  openExternalUrl: (url) => ipcRenderer.invoke("desktop:open-external", url),
  revealInFolder: (filePath) => ipcRenderer.invoke("desktop:reveal-in-folder", filePath),
});
