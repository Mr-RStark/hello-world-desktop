const { contextBridge } = require('electron');

const PLATFORM_NAMES = {
  darwin: 'macOS',
  win32: 'Windows',
  linux: 'Linux'
};

// The page runs with no Node access. Only these read-only values cross over.
contextBridge.exposeInMainWorld('appInfo', {
  platform: PLATFORM_NAMES[process.platform] || process.platform,
  arch: process.arch,
  versions: {
    electron: process.versions.electron,
    chrome: process.versions.chrome,
    node: process.versions.node
  }
});
