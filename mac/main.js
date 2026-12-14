// Digi Comp per Mac: la stessa pagina di https://pirazzifra.github.io/digicomp/ in una finestra sua, con MIDI e controller già permessi.
const { app, BrowserWindow, session, Menu, powerSaveBlocker, globalShortcut } = require('electron');
const path = require('path');
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) app.quit();
let win = null;
function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 900, backgroundColor: '#000000', title: 'Digi Comp', autoHideMenuBar: true,
    webPreferences: { backgroundThrottling: false, contextIsolation: true, nodeIntegration: false, spellcheck: false }
  });
  win.loadFile(path.join(__dirname, 'www', 'index.html'));
  win.maximize();
  win.on('closed', () => { win = null; });
}
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  if (!gotLock) return;
  const ses = session.defaultSession;
  const ok = new Set(['midi', 'midiSysex', 'media', 'audioCapture', 'hid', 'fullscreen', 'clipboard-sanitized-write']);
  ses.setPermissionRequestHandler((_wc, perm, cb) => cb(ok.has(perm)));
  ses.setPermissionCheckHandler((_wc, perm) => ok.has(perm));
  ses.setDevicePermissionHandler(d => d.deviceType === 'hid');
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { role: 'appMenu' },
    { label: 'Modifica', submenu: [{ role: 'undo' }, { role: 'redo' }, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }] },
    { label: 'Vista', submenu: [{ role: 'togglefullscreen' }, { role: 'reload' }, { role: 'toggleDevTools' }] },
    { role: 'windowMenu' }
  ]));
  powerSaveBlocker.start('prevent-app-suspension');
  createWindow();
  globalShortcut.register('CommandOrControl+Alt+I', () => { if (win) win.webContents.toggleDevTools(); });
  app.on('activate', () => { if (!win) createWindow(); });
});
app.on('window-all-closed', () => app.quit());
