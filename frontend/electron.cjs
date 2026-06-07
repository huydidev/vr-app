const { app, BrowserWindow } = require("electron");

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
  });
  win.loadURL("http://localhost:5173/layout");
}

app.whenReady().then(createWindow);
