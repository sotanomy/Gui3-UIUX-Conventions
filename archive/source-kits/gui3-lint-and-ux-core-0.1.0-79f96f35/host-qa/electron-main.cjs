const { app, BrowserWindow } = require('electron');

app.whenReady().then(async () => {
  const workbench = new BrowserWindow({ width: 680, height: 480, webPreferences: { sandbox: true } });
  workbench.webContents.setWindowOpenHandler(({url}) => ({action: url === process.env.GUI3_FIXTURE_URL ? 'allow' : 'deny'}));
  await workbench.loadURL(process.env.GUI3_FIXTURE_URL);
});
