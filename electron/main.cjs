// SYM GLOBAL - Windows desktop wrapper 3.1.65.
// Loads the live production site; needs internet, same account/data as web/APK.
const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path');

const APP_URL = 'https://sym.bhsshop.store';
const APP_HOST = 'sym.bhsshop.store';
const IN_APP_HOSTS = [APP_HOST, 'accounts.google.com'];
const IN_APP_SUFFIXES = ['.firebaseapp.com', '.google.com'];
let mainWindow = null;

function isInAppUrl(raw) {
  try {
    const u = new URL(raw);
    if (u.protocol !== 'https:') return false;
    return IN_APP_HOSTS.includes(u.hostname) || IN_APP_SUFFIXES.some((s) => u.hostname.endsWith(s));
  } catch { return false; }
}
function openExternalIfSafe(raw) {
  try {
    const u = new URL(raw);
    if (u.protocol === 'https:' || u.protocol === 'http:' || u.protocol === 'mailto:') void shell.openExternal(raw);
  } catch { /* ignore */ }
}
function createWindow() {
  mainWindow = new BrowserWindow({
    title: 'SYM GLOBAL',
    width: 1400, height: 900, minWidth: 1024, minHeight: 640,
    autoHideMenuBar: true, backgroundColor: '#ffffff', show: false,
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, webSecurity: true }
  });
  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('page-title-updated', (e) => { e.preventDefault(); mainWindow.setTitle('SYM GLOBAL'); });
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (isInAppUrl(url)) return { action: 'allow' };
    openExternalIfSafe(url); return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!isInAppUrl(url)) { event.preventDefault(); openExternalIfSafe(url); }
  });
  mainWindow.webContents.on('did-fail-load', (_e, code, desc, url, isMainFrame) => {
    if (!isMainFrame || code === -3) return;
    if (url && url.startsWith('data:')) return;
    const html = '<!doctype html><meta charset=utf-8><title>SYM GLOBAL</title>' +
      '<body style="font-family:Segoe UI,Arial,sans-serif;text-align:center;padding:64px 24px;color:#171717">' +
      '<h1>SYM GLOBAL</h1><p>Connexion impossible. Verifiez votre connexion internet, puis reessayez.</p>' +
      '<p style="color:#737373;font-size:13px">' + desc + ' (' + code + ')</p>' +
      '<a href="' + APP_URL + '" style="display:inline-block;margin-top:16px;background:#171717;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Reessayer</a></body>';
    void mainWindow.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
  });
  void mainWindow.loadURL(APP_URL);
}
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) { app.quit(); } else {
  app.on('second-instance', () => {
    if (mainWindow) { if (mainWindow.isMinimized()) mainWindow.restore(); mainWindow.focus(); }
  });
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    createWindow();
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
  });
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
}
