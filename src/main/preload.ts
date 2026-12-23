const { contextBridge, ipcRenderer } = require('electron');
var ByteBuffer = require('bytebuffer');

contextBridge.exposeInMainWorld('electron', {
  ipcRenderer: {
    myPing(message = 'ping') {
      ipcRenderer.send('ipc-example', message);
    },

    // User commands
    refreshInventory() {
      ipcRenderer.send('refreshInventory');
    },

    checkSteam() {
      return ipcRenderer.invoke('check-steam');
    },

    closeSteam() {
      return ipcRenderer.invoke('close-steam');
    },
    // User commands
    needUpdate() {
      return new Promise((resolve) => {
        ipcRenderer.send('needUpdate');
        ipcRenderer.once('needUpdate-reply', (evt, message) => {
          resolve(message);
        });
      });
    },
    // User account
    getAccountDetails() {
      return new Promise((resolve) => {
        ipcRenderer.send('electron-store-getAccountDetails');
        ipcRenderer.once(
          'electron-store-getAccountDetails-reply',
          (evt, message) => {
            resolve(message);
          }
        );
      });
    },

    refreshSavedProfileDetails() {
      return ipcRenderer.invoke('refresh-saved-profile-details');
    },

    exportSavedProfileInventoryReport() {
      return ipcRenderer.invoke('export-saved-profile-inventory-report');
    },

    setSavedAccountTradeURL(username, tradeURL) {
      return ipcRenderer.invoke('saved-account-trade-url', username, tradeURL);
    },

    sendSavedAccountTrade(payload) {
      return ipcRenderer.invoke('saved-account-trade', payload);
    },

    getSavedAccountCapacity(username) {
      return ipcRenderer.invoke('saved-account-capacity', username);
    },

    // User account
    deleteAccountDetails(username) {
      ipcRenderer.send('electron-store-deleteAccountDetails', username);
    },

    // User account
    setAccountPosition(username, indexPosition) {
      ipcRenderer.send(
        'electron-store-setAccountPosition',
        username,
        indexPosition
      );
    },

    downloadFile(data) {
      ipcRenderer.send('download', data);
    },
    priceEmpireApiKeyConfigured() {
      return ipcRenderer.invoke('pricempire-api-key-configured');
    },
    setPriceEmpireApiKey(apiKey) {
      return ipcRenderer.invoke('set-pricempire-api-key', apiKey);
    },
    getPriceEmpireExcludedPortfolios() {
      return ipcRenderer.invoke('get-pricempire-excluded-portfolios');
    },
    setPriceEmpireExcludedPortfolios(portfolioNames) {
      return ipcRenderer.invoke('set-pricempire-excluded-portfolios', portfolioNames);
    },
    // User commands
    retryConnection() {
      ipcRenderer.send('retryConnection');
    },
    // User commands
    logUserOut() {
      ipcRenderer.send('signOut');
    },
    // User commands
    handleWindowsActions(action_type) {
      ipcRenderer.send('windowsActions', action_type);
    },

    // Send Confirm Force
    forceLogin() {
      ipcRenderer.send('forceLogin');
    },

    startQRLogin(shouldRemember) {
      return new Promise((resolve) => {
        ipcRenderer.removeAllListeners('login-reply');

        ipcRenderer.send('startQRLogin', shouldRemember);
        ipcRenderer.once('login-reply', (event, arg) => {
          resolve(arg);
        });
      });
    },

    cancelQRLogin() {
      ipcRenderer.send('qrLogin:cancel');
    },

    // USER CONNECTIONS
    loginUser(
      username,
      password,
      shouldRemember,
      authcode,
      sharedSecret,
      clientjstoken
    ) {
      if (authcode == '') {
        authcode = null;
      }
      if (sharedSecret == '') {
        sharedSecret = null;
      }
      if (clientjstoken == '') {
        clientjstoken = null;
      }
      return new Promise((resolve) => {
        // An abandoned QR login must not receive this answer as well.
        ipcRenderer.removeAllListeners('login-reply');
        ipcRenderer.once('login-reply', (event, arg) => {
          resolve(arg);
        });
        ipcRenderer.send(
          'login',
          username,
          password,
          shouldRemember,
          authcode,
          sharedSecret,
          clientjstoken
        );
      });
    },

    forceLoginReply() {
      return new Promise((resolve) => {
        ipcRenderer.once('login-reply', (event, arg) => {
          resolve(arg);
        });
      });
    },

    // Calls back for every Steam event. Returns a function that stops it.
    onUserEvents(callback) {
      const listener = (_event, message) => callback(message);
      ipcRenderer.on('userEvents', listener);
      return () => {
        ipcRenderer.removeListener('userEvents', listener);
      };
    },

    // Commands
    renameStorageUnit(itemID, newName) {
      return ipcRenderer.invoke('storage-rename', itemID, newName);
    },

    getStorageUnitData(itemID) {
      return ipcRenderer.invoke('storage-contents', itemID);
    },

    moveFromStorageUnit(casketID, itemID, fastMode) {
      return ipcRenderer.invoke(
        'storage-move',
        { direction: 'from', casketID, itemID },
        Boolean(fastMode)
      );
    },

    moveToStorageUnit(casketID, itemID, fastMode) {
      return ipcRenderer.invoke(
        'storage-move',
        { direction: 'to', casketID, itemID },
        Boolean(fastMode)
      );
    },

    // Fast mode: returns the IDs of items that Steam has not moved.
    verifyStorageMoves(moves) {
      return ipcRenderer.invoke('storage-verify', moves);
    },

    on(channel, func) {
      const validChannels = [
        'ipc-example',
        'login',
        'userEvents',
        'refreshInventory',
        'errorMain',
        'signOut',
        'retryConnection',
        'needUpdate',
        'download',
        'electron-store-getAccountDetails',
        'electron-store-get',
        'electron-store-set',
        'windowsActions',
        'forceLogin',
        'checkSteam',
        'closeSteam',
        'updater',
        'startQRLogin',
        'qrLogin:show',
      ];
      if (validChannels.includes(channel)) {
        // Deliberately strip event as it includes `sender`
        ipcRenderer.on(channel, (event, ...args) => func(...args));
      }
    },
    once(channel, func) {
      const validChannels = [
        'ipc-example',
        'login',
        'userEvents',
        'refreshInventory',
        'errorMain',
        'signOut',
        'retryConnection',
        'needUpdate',
        'download',
        'electron-store-getAccountDetails',
        'electron-store-get',
        'electron-store-set',
        'windowsActions',
        'forceLogin',
        'checkSteam',
        'closeSteam',
        'updater',
        'startQRLogin',
        'qrLogin:show',
      ];
      if (validChannels.includes(channel)) {
        // Deliberately strip event as it includes `sender`
        ipcRenderer.once(channel, (event, ...args) => func(...args));
      }
    },
  },
  store: {
    // Commands
    get(val) {
      const key =
        Math.random().toString(36).substr(2, 3) +
        '-' +
        Math.random().toString(36).substr(2, 3) +
        '-' +
        Math.random().toString(36).substr(2, 4);
      return new Promise((resolve) => {
        ipcRenderer.send('electron-store-get', val, key);

        ipcRenderer.once('electron-store-get-reply' + key, (event, arg) => {
          resolve(arg);
        });
      });
    },
    set(property, val) {
      ipcRenderer.send('electron-store-set', property, val);
    },
  },
});
