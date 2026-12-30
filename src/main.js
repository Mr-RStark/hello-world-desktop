const { app, BrowserWindow, nativeTheme, shell } = require('electron');
const path = require('node:path');

const isMac = process.platform === 'darwin';

function createWindow() {
  const win = new BrowserWindow({
    width: 760,
    height: 540,
    minWidth: 520,
    minHeight: 420,
    show: false,
    title: 'Hello World',
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#0f1117' : '#f4f5f8',
    titleBarStyle: isMac ? 'hiddenInset' : 'default',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  win.once('ready-to-show', () => win.show());

  // Keep the app self-contained: any external link opens in the real browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  win.loadFile(path.join(__dirname, 'index.html'));
}

app.whenReady().then(() => {
  createWindow();

  // macOS: clicking the dock icon reopens a window when none are left.
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// macOS keeps the app alive after the last window closes; Windows quits.
app.on('window-all-closed', () => {
  if (!isMac) app.quit();
});
