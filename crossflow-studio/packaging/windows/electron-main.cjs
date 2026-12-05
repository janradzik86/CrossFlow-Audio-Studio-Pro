const { app, BrowserWindow } = require('electron');
const path = require('path');
const { fork } = require('child_process');

let serverProc;

function createWindow() {
  serverProc = fork(path.join(__dirname, '../../server/index.js'), [], {
    env: { ...process.env, PORT: '3000' }
  });

  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    title: 'CrossFlow Audio Studio Pro — Platinum VIP Edition',
    backgroundColor: '#06070c',
    webPreferences: { nodeIntegration: false, contextIsolation: true }
  });

  setTimeout(() => win.loadURL('http://127.0.0.1:3000'), 1500);
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  if (serverProc) serverProc.kill();
  if (process.platform !== 'darwin') app.quit();
});
