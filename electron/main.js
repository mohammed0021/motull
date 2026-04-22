const { app, BrowserWindow, shell, ipcMain, dialog } = require("electron");
const path = require("path");
const { spawn } = require("child_process");
const fs = require("fs");
const http = require("http");

const isDev = !app.isPackaged;
let mainWindow = null;
let nextServerProcess = null;

function getBundledDatabasePath() {
  return path.join(app.getAppPath(), "prisma", "database.db");
}

function getWritableDatabasePath() {
  return path.join(app.getPath("userData"), "database.db");
}

function getDatabasePath() {
  if (isDev) {
    return path.join(process.cwd(), "prisma", "database.db");
  }
  return getWritableDatabasePath();
}

function ensureDatabaseFile() {
  if (isDev) {
    return;
  }

  const target = getWritableDatabasePath();
  const source = getBundledDatabasePath();

  if (!fs.existsSync(target)) {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    if (fs.existsSync(source)) {
      fs.copyFileSync(source, target);
    } else {
      fs.writeFileSync(target, "");
    }
  }

  process.env.DATABASE_URL = `file:${target.replace(/\\/g, "/")}`;
}

function waitForServer(url, maxAttempts = 60, intervalMs = 500) {
  return new Promise((resolve, reject) => {
    let attempts = 0;
    const tryConnect = () => {
      attempts += 1;
      const req = http.get(url, () => {
        req.destroy();
        resolve(true);
      });
      req.on("error", () => {
        if (attempts >= maxAttempts) {
          reject(new Error("Server did not start in time"));
          return;
        }
        setTimeout(tryConnect, intervalMs);
      });
    };
    tryConnect();
  });
}

function startNextServer() {
  if (isDev) {
    return;
  }

  ensureDatabaseFile();
  const serverPath = path.join(
    app.getAppPath(),
    ".next",
    "standalone",
    "server.js"
  );
  nextServerProcess = spawn(process.execPath, [serverPath], {
    env: {
      ...process.env,
      ELECTRON_RUN_AS_NODE: "1",
      NODE_ENV: "production",
      PORT: "3000",
      HOSTNAME: "127.0.0.1"
    },
    stdio: "ignore",
    detached: false
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1100,
    minHeight: 700,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  const startUrl = "http://127.0.0.1:3000";
  mainWindow.loadURL(startUrl);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (
      url.startsWith("http://127.0.0.1:3000") ||
      url.startsWith("https://127.0.0.1:3000")
    ) {
      return { action: "allow" };
    }
    shell.openExternal(url);
    return { action: "deny" };
  });

  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (!url.startsWith("http://127.0.0.1:3000")) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });
}

app.whenReady().then(() => {
  startNextServer();
  const launch = async () => {
    if (!isDev) {
      try {
        await waitForServer("http://127.0.0.1:3000");
      } catch (error) {
        console.error("Failed waiting for Next.js server:", error);
      }
    }
    createWindow();
  };
  launch();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("before-quit", () => {
  if (nextServerProcess) {
    nextServerProcess.kill();
    nextServerProcess = null;
  }
});

ipcMain.handle("backup:export", async () => {
  const source = getDatabasePath();
  const defaultPath = `motul-backup-${new Date().toISOString().slice(0, 10)}.db`;

  const { canceled, filePath } = await dialog.showSaveDialog({
    title: "Save Backup",
    defaultPath,
    filters: [{ name: "SQLite Database", extensions: ["db"] }]
  });

  if (canceled || !filePath) {
    return { success: false, canceled: true };
  }

  fs.copyFileSync(source, filePath);
  return { success: true, filePath };
});

ipcMain.handle("backup:restore", async () => {
  const target = getDatabasePath();
  const { canceled, filePaths } = await dialog.showOpenDialog({
    title: "Restore Backup",
    properties: ["openFile"],
    filters: [{ name: "SQLite Database", extensions: ["db"] }]
  });

  if (canceled || !filePaths.length) {
    return { success: false, canceled: true };
  }

  const source = filePaths[0];
  fs.copyFileSync(source, target);
  return { success: true, filePath: source };
});
