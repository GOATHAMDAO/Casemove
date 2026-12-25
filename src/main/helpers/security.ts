import { app, shell } from 'electron';

const EXTERNAL_HOSTS = new Set(['steamcommunity.com', 'github.com', 'forms.gle']);

/** Only known https pages may be opened in the user's browser. */
export function isAllowedExternalURL(url: string) {
  try {
    const { protocol, hostname, username, password } = new URL(url);
    return protocol === 'https:' && !username && !password && EXTERNAL_HOSTS.has(hostname);
  } catch {
    return false;
  }
}

function withoutHash(url: string) {
  return url.split('#')[0];
}

/** Keeps every window on the app's own page and refuses browser permissions. */
export function hardenApp(getAppURL: () => string) {
  app.on('web-contents-created', (_event, contents) => {
    contents.setWindowOpenHandler(({ url }) => {
      if (isAllowedExternalURL(url)) shell.openExternal(url);
      return { action: 'deny' };
    });
    contents.on('will-navigate', (event, url) => {
      if (withoutHash(url) !== withoutHash(getAppURL())) event.preventDefault();
    });
    contents.on('will-attach-webview', (event) => event.preventDefault());
    contents.session.setPermissionRequestHandler((_contents, permission, callback) => {
      // Needed by the copy buttons.
      callback(permission === 'clipboard-sanitized-write');
    });
  });
}
