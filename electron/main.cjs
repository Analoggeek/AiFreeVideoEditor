const { app, BrowserWindow, Menu, dialog, ipcMain, shell } = require("electron");
const http = require("node:http");
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const path = require("node:path");
const {
  ensureDirectories,
  getModelsDir,
  getProjectsDir,
  inspectBundledRuntimes,
  listLocalProjects,
  writeFileAtomic,
} = require("./offline-storage.cjs");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".wasm": "application/wasm",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".onnx": "application/octet-stream",
  ".tflite": "application/octet-stream",
  ".webmanifest": "application/manifest+json; charset=utf-8",
};

// Enable WebGPU & SharedArrayBuffer performance features in Chromium
app.commandLine.appendSwitch("enable-unsafe-webgpu");
app.commandLine.appendSwitch("ignore-gpu-blocklist");
app.commandLine.appendSwitch("enable-features", "SharedArrayBuffer,Vulkan");

let mainWindow = null;
let localServer = null;
let localServerPort = 0;

function resolveDistDir() {
  return path.join(__dirname, "..", "dist");
}

function startStaticOfflineServer(distDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer(async (req, res) => {
      try {
        const requestUrl = new URL(req.url || "/editor.html", "http://127.0.0.1");
        let pathname = decodeURIComponent(requestUrl.pathname);
        if (pathname === "/" || pathname === "/editor" || pathname === "/editor/") {
          pathname = "/editor.html";
        }
        const safeRelative = path.normalize(pathname).replace(/^(\.\.[/\\])+/, "");
        let targetPath = path.join(distDir, safeRelative);

        let stat;
        try {
          stat = await fsp.stat(targetPath);
          if (stat.isDirectory()) {
            targetPath = path.join(targetPath, "index.html");
            stat = await fsp.stat(targetPath);
          }
        } catch {
          // SPA fallback to editor.html for client routes
          targetPath = path.join(distDir, "editor.html");
          stat = await fsp.stat(targetPath);
        }

        const ext = path.extname(targetPath).toLowerCase();
        const contentType = MIME_TYPES[ext] || "application/octet-stream";

        res.writeHead(200, {
          "Content-Type": contentType,
          "Content-Length": stat.size,
          "Cross-Origin-Opener-Policy": "same-origin",
          "Cross-Origin-Embedder-Policy": "require-corp",
          "Cross-Origin-Resource-Policy": "same-origin",
          "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=31536000",
        });
        fs.createReadStream(targetPath).pipe(res);
      } catch {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Not found");
      }
    });

    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      resolve({ server, port: address.port });
    });
  });
}

function buildApplicationMenu() {
  const isMac = process.platform === "darwin";
  const template = [
    ...(isMac
      ? [
          {
            label: app.name,
            submenu: [
              { role: "about" },
              { type: "separator" },
              { role: "services" },
              { type: "separator" },
              { role: "hide" },
              { role: "hideOthers" },
              { role: "unhide" },
              { type: "separator" },
              { role: "quit" },
            ],
          },
        ]
      : []),
    {
      label: "File",
      submenu: [
        {
          label: "New Project",
          accelerator: "CmdOrCtrl+N",
          click: () => mainWindow?.webContents.executeJavaScript("window.dispatchEvent(new CustomEvent('cutaura-menu', { detail: 'new-project' }))").catch(() => {}),
        },
        {
          label: "Command Palette",
          accelerator: "CmdOrCtrl+K",
          click: () => mainWindow?.webContents.executeJavaScript("window.dispatchEvent(new CustomEvent('cutaura-menu', { detail: 'command-palette' }))").catch(() => {}),
        },
        { type: "separator" },
        isMac ? { role: "close" } : { role: "quit" },
      ],
    },
    {
      label: "Edit",
      submenu: [
        { role: "undo" },
        { role: "redo" },
        { type: "separator" },
        { role: "cut" },
        { role: "copy" },
        { role: "paste" },
        { role: "selectAll" },
      ],
    },
    {
      label: "View",
      submenu: [
        { role: "reload" },
        { role: "forceReload" },
        { role: "toggleDevTools" },
        { type: "separator" },
        { role: "resetZoom" },
        { role: "zoomIn" },
        { role: "zoomOut" },
        { type: "separator" },
        { role: "togglefullscreen" },
      ],
    },
    {
      label: "Window",
      submenu: [{ role: "minimize" }, { role: "zoom" }, ...(isMac ? [{ role: "front" }] : [{ role: "close" }])],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function registerIpcHandlers(distDir) {
  ipcMain.handle("desktop:get-system-info", async () => {
    await ensureDirectories(app);
    return {
      platform: process.platform,
      arch: process.arch,
      isMac: process.platform === "darwin",
      isIntelMac: process.platform === "darwin" && process.arch === "x64",
      isAppleSilicon: process.platform === "darwin" && process.arch === "arm64",
      isWindows: process.platform === "win32",
      appVersion: app.getVersion(),
      offlineReady: true,
      projectsDir: getProjectsDir(app),
      modelsDir: getModelsDir(app),
      bundledRuntimes: inspectBundledRuntimes(distDir),
    };
  });

  ipcMain.handle("desktop:open-project-dialog", async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: "Open CutAura / Timeline Studio Project",
      defaultPath: getProjectsDir(app),
      filters: [{ name: "Timeline Project", extensions: ["timeline", "zip"] }],
      properties: ["openFile"],
    });
    if (result.canceled || !result.filePaths.length) return null;
    const filePath = result.filePaths[0];
    const buf = await fsp.readFile(filePath);
    return { filePath, fileName: path.basename(filePath), base64: buf.toString("base64") };
  });

  ipcMain.handle("desktop:save-project-dialog", async (_event, suggestedName = "CutAura-Project.timeline") => {
    const { projectsDir } = await ensureDirectories(app);
    const result = await dialog.showSaveDialog(mainWindow, {
      title: "Save Offline Project",
      defaultPath: path.join(projectsDir, suggestedName),
      filters: [{ name: "Timeline Project", extensions: ["timeline"] }],
    });
    return result.canceled ? null : result.filePath;
  });

  ipcMain.handle("desktop:save-export-dialog", async (_event, suggestedName = "CutAura-Export.mp4", filters) => {
    const result = await dialog.showSaveDialog(mainWindow, {
      title: "Export Video / Audio",
      defaultPath: path.join(app.getPath("videos"), suggestedName),
      filters: Array.isArray(filters) && filters.length
        ? filters
        : [
            { name: "MP4 Video", extensions: ["mp4"] },
            { name: "WebM Video", extensions: ["webm"] },
            { name: "Audio", extensions: ["wav", "mp3", "m4a"] },
          ],
    });
    return result.canceled ? null : result.filePath;
  });

  ipcMain.handle("desktop:write-binary-file", async (_event, filePath, base64Data) => {
    const buffer = Buffer.isBuffer(base64Data) ? base64Data : Buffer.from(base64Data, "base64");
    await writeFileAtomic(filePath, buffer);
    return { ok: true, filePath, sizeBytes: buffer.length };
  });

  ipcMain.handle("desktop:read-binary-file", async (_event, filePath) => {
    const buf = await fsp.readFile(filePath);
    return { filePath, fileName: path.basename(filePath), base64: buf.toString("base64") };
  });

  ipcMain.handle("desktop:list-local-projects", async () => {
    return listLocalProjects(app);
  });

  ipcMain.handle("desktop:open-external", async (_event, url) => {
    if (typeof url === "string" && /^https?:\/\//i.test(url)) {
      await shell.openExternal(url);
      return true;
    }
    return false;
  });

  ipcMain.handle("desktop:reveal-in-folder", async (_event, filePath) => {
    if (typeof filePath === "string" && fs.existsSync(filePath)) {
      shell.showItemInFolder(filePath);
      return true;
    }
    return false;
  });
}

async function createMainWindow() {
  const distDir = resolveDistDir();
  if (!localServer) {
    const started = await startStaticOfflineServer(distDir);
    localServer = started.server;
    localServerPort = started.port;
    registerIpcHandlers(distDir);
  }

  buildApplicationMenu();

  mainWindow = new BrowserWindow({
    width: 1480,
    height: 920,
    minWidth: 1080,
    minHeight: 700,
    backgroundColor: "#07090f",
    title: "CutAura Studio — Local AI Video Editor",
    icon: path.join(__dirname, "..", "build", "icons", "icon.png"),
    titleBarStyle: process.platform === "darwin" ? "hiddenInset" : "default",
    trafficLightPosition: process.platform === "darwin" ? { x: 16, y: 18 } : undefined,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      webSecurity: true,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) {
      shell.openExternal(url);
    }
    return { action: "deny" };
  });

  const devUrl = process.env.CUTAURA_DEV_URL;
  await mainWindow.loadURL(devUrl ? `${devUrl}/editor.html` : `http://127.0.0.1:${localServerPort}/editor.html`);
}

app.whenReady().then(() => {
  void createMainWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      void createMainWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("before-quit", () => {
  if (localServer) {
    localServer.close();
    localServer = null;
  }
});
