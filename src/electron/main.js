const path = require("path");
const { app, BrowserWindow, BrowserView, ipcMain, shell } = require("electron");

const TILE_COUNT = 4;
const BLANK_PAGE = "about:blank";

let mainWindow = null;
let views = [];
let currentUrls = new Array(TILE_COUNT).fill("");

function normalizeUrl(value) {
  const input = String(value || "").trim();
  if (!input) {
    return "";
  }
  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(input)) {
    return input;
  }
  return `https://${input}`;
}

function sendStatus(message) {
  if (!mainWindow || mainWindow.isDestroyed()) {
    return;
  }
  mainWindow.webContents.send("quad:status", message);
}

function createViews() {
  views = [];
  for (let index = 0; index < TILE_COUNT; index += 1) {
    const view = new BrowserView({
      webPreferences: {
        javascript: true,
        contextIsolation: true,
        sandbox: true
      }
    });

    view.setBounds({ x: 0, y: 0, width: 0, height: 0 });
    view.webContents.setWindowOpenHandler(({ url }) => {
      if (!url) {
        return { action: "deny" };
      }

      // Keep auth/login popups inside Electron so session cookies stay in-app.
      if (/^https?:\/\//i.test(url)) {
        return {
          action: "allow",
          overrideBrowserWindowOptions: {
            width: 520,
            height: 760,
            autoHideMenuBar: true,
            backgroundColor: "#0b1018",
            webPreferences: {
              contextIsolation: true,
              sandbox: true,
              nodeIntegration: false
            }
          }
        };
      }

      shell.openExternal(url).catch(() => {});
      return { action: "deny" };
    });

    view.webContents.on("did-fail-load", (_event, code, description) => {
      if (code < 0) {
        sendStatus(`Pane ${index + 1} failed to load: ${description}`);
      }
    });

    mainWindow.addBrowserView(view);
    views.push(view);
  }
}

function loadView(index) {
  const view = views[index];
  if (!view) {
    return;
  }
  const url = currentUrls[index] || BLANK_PAGE;
  if (view.webContents.getURL() === url) {
    return;
  }
  view.webContents.loadURL(url).catch(() => {
    sendStatus(`Pane ${index + 1} could not load: ${url}`);
  });
}

function refreshView(index) {
  const view = views[index];
  if (!view) {
    return;
  }
  if (!currentUrls[index]) {
    return;
  }
  view.webContents.reloadIgnoringCache();
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1520,
    height: 980,
    minWidth: 980,
    minHeight: 700,
    backgroundColor: "#0b1018",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.removeMenu();
  createViews();
  mainWindow.loadFile(path.join(__dirname, "renderer", "desktop.html"));

  mainWindow.on("closed", () => {
    views = [];
    mainWindow = null;
  });
}

ipcMain.handle("quad:set-urls", (_event, urls) => {
  const next = Array.from({ length: TILE_COUNT }, (_x, index) => normalizeUrl((urls || [])[index]));
  currentUrls = next;
  for (let index = 0; index < TILE_COUNT; index += 1) {
    loadView(index);
  }
  return currentUrls;
});

ipcMain.on("quad:set-bounds", (_event, bounds) => {
  if (!Array.isArray(bounds)) {
    return;
  }
  for (let index = 0; index < TILE_COUNT; index += 1) {
    const view = views[index];
    const raw = bounds[index] || {};
    if (!view) {
      continue;
    }
    const x = Number(raw.x);
    const y = Number(raw.y);
    const width = Number(raw.width);
    const height = Number(raw.height);
    if (![x, y, width, height].every(Number.isFinite)) {
      continue;
    }
    view.setBounds({
      x: Math.max(0, Math.round(x)),
      y: Math.max(0, Math.round(y)),
      width: Math.max(0, Math.round(width)),
      height: Math.max(0, Math.round(height))
    });
  }
});

ipcMain.on("quad:refresh-tile", (_event, rawIndex) => {
  const index = Number(rawIndex);
  if (!Number.isInteger(index) || index < 0 || index >= TILE_COUNT) {
    return;
  }
  refreshView(index);
});

ipcMain.on("quad:refresh-all", () => {
  for (let index = 0; index < TILE_COUNT; index += 1) {
    refreshView(index);
  }
});

ipcMain.on("quad:open-external", (_event, rawIndex) => {
  const index = Number(rawIndex);
  if (!Number.isInteger(index) || index < 0 || index >= TILE_COUNT) {
    return;
  }
  const url = currentUrls[index];
  if (!url) {
    return;
  }
  shell.openExternal(url).catch(() => {
    sendStatus(`Pane ${index + 1} failed to open externally.`);
  });
});

app.whenReady().then(() => {
  createMainWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
