const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("quadDesktopApi", {
  setUrls: (urls) => ipcRenderer.invoke("quad:set-urls", urls),
  setBounds: (bounds) => ipcRenderer.send("quad:set-bounds", bounds),
  refreshTile: (index) => ipcRenderer.send("quad:refresh-tile", index),
  refreshAll: () => ipcRenderer.send("quad:refresh-all"),
  openExternal: (index) => ipcRenderer.send("quad:open-external", index),
  onStatus: (handler) => {
    const wrapped = (_event, message) => handler(message);
    ipcRenderer.on("quad:status", wrapped);
    return () => ipcRenderer.off("quad:status", wrapped);
  }
});
