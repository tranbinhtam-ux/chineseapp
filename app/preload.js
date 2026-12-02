const { contextBridge, webFrame } = require('electron');
contextBridge.exposeInMainWorld('appInfo', {
  platform: process.platform,
  version: '1.2.1',
  // whole-page zoom (keeps pointer coordinates correct for the writing quiz)
  setZoom: (f) => webFrame.setZoomFactor(Math.min(2, Math.max(0.6, Number(f) || 1))),
});
