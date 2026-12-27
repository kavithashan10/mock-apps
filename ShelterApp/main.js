const { app, BrowserWindow, shell, Menu } = require('electron');
const path = require('path');

function isInternal(url) { return url.startsWith('file://'); }

function createWindow() {
  const win = new BrowserWindow({
    width: 1200, height: 860, minWidth: 380, minHeight: 600,
    title: 'No One Should Be Without Shelter',
    icon: path.join(__dirname, 'app', 'logo.png'),
    backgroundColor: '#062019',
    show: false,
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true, spellcheck: false }
  });
  win.once('ready-to-show', () => win.show());
  // Phone calls, maps, WhatsApp, websites -> the user's default apps/browser
  win.webContents.setWindowOpenHandler(({ url }) => { if (!isInternal(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!isInternal(url)) { e.preventDefault(); shell.openExternal(url); } });
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
}

Menu.setApplicationMenu(null);
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
