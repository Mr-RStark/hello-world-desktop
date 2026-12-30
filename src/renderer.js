const { platform, arch, versions } = window.appInfo;

const setText = (id, value) => {
  document.getElementById(id).textContent = value;
};

setText('platform', platform);
setText('arch', `(${arch})`);
setText('v-electron', versions.electron);
setText('v-chrome', versions.chrome);
setText('v-node', versions.node);
