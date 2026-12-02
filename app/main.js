const { app, BrowserWindow, protocol, net, shell, Menu } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, corsEnabled: true } },
]);

const ROOT = __dirname;

function createWindow() {
  const win = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 980,
    minHeight: 640,
    title: 'Hán Tự Sinh Động · 汉字乐园 · Fun With Chinese Characters',
    backgroundColor: '#fffaf3',
    icon: path.join(ROOT, 'build', 'icon.ico'),
    webPreferences: {
      preload: path.join(ROOT, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
    show: false,
  });
  win.once('ready-to-show', () => win.show());
  const snapshot = process.env.HTSD_SNAPSHOT; // test hook: HTSD_SNAPSHOT=<png path> [HTSD_ROUTE=#/char/好]
  if (snapshot) {
    win.webContents.on('console-message', (e) => console.log('[renderer]', e.level, e.message));
    win.webContents.once('did-finish-load', () => {
      if (process.env.HTSD_ROUTE) {
        setTimeout(() => win.webContents.executeJavaScript(`location.hash = ${JSON.stringify(process.env.HTSD_ROUTE)}; location.href`)
          .then((h) => console.log('route set:', h)).catch((err) => console.log('route error', err.message)), 800);
      }
      if (process.env.HTSD_JS) { // test hook: run extra page script before the capture
        setTimeout(() => win.webContents.executeJavaScript(process.env.HTSD_JS)
          .then((r) => console.log('js result:', r)).catch((err) => console.log('js error', err.message)), 1800);
      }
      setTimeout(async () => {
        const img = await win.webContents.capturePage();
        require('fs').writeFileSync(snapshot, img.toPNG());
        console.log('snapshot saved', snapshot);
        app.quit();
      }, 4000);
    });
  }
  win.loadURL('app://local/renderer/index.html');
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http')) shell.openExternal(url);
    return { action: 'deny' };
  });
}

app.whenReady().then(() => {
  protocol.handle('app', (request) => {
    const u = new URL(request.url);
    let rel = decodeURIComponent(u.pathname).replace(/^\/+/, '');
    const abs = path.normalize(path.join(ROOT, rel));
    if (!abs.startsWith(ROOT)) return new Response('forbidden', { status: 403 });
    return net.fetch(pathToFileURL(abs).toString());
  });
  Menu.setApplicationMenu(null);
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
