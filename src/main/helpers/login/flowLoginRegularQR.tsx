import { EAuthTokenPlatformType, LoginSession } from 'steam-session';
import { LoginOptions } from '../../../shared/Interfaces.tsx/store';
import { storeRefreshToken } from '../classes/steam/settings';
import { emitterAccount } from '../../../emitters';

interface QRLoginResult {
  responseStatus: keyof LoginOptions;
  session?: LoginSession;
  errorMessage?: string;
}

// Each attempt connects to a randomly chosen Steam server. Some of them accept
// the connection but never answer, so one silent server must not end the login.
const MAX_FAILURES = 6;
const START_TIMEOUT_MS = 20000;
const RETRY_DELAY_MS = 1000;

const NO_ANSWER_MESSAGE =
  'Steam did not answer after several tries. Check your internet connection, turn off any VPN or proxy, and click "Get a new QR code".';

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

export async function flowLoginRegularQR(doStoreLogin: boolean): Promise<QRLoginResult> {
  return new Promise((resolve) => {
    let session: LoginSession | null = null;
    let isFinished = false;
    let failures = 0;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let startTimer: ReturnType<typeof setTimeout> | undefined;

    const dropSession = () => {
      clearTimeout(startTimer);
      if (!session) return;
      const oldSession = session;
      session = null;
      oldSession.removeAllListeners('authenticated');
      oldSession.removeAllListeners('timeout');
      oldSession.removeAllListeners('error');
      // A request that is still running may report an error later.
      oldSession.on('error', () => {});
      try {
        oldSession.cancelLoginAttempt();
      } catch (error) {
        console.warn('Unable to close a Steam QR session:', getErrorMessage(error));
      }
    };

    // A cancelled login has been replaced by another one, so it never answers.
    const cancel = () => {
      isFinished = true;
      clearTimeout(retryTimer);
      dropSession();
    };

    const finish = (result: QRLoginResult) => {
      if (isFinished) return;
      isFinished = true;
      clearTimeout(retryTimer);
      clearTimeout(startTimer);
      emitterAccount.removeListener('qrLogin:cancel', cancel);
      resolve(result);
    };

    const fail = (error: unknown) => {
      if (isFinished) return;
      failures += 1;
      const message = getErrorMessage(error);
      console.warn(`Steam QR login attempt ${failures} failed: ${message}`);
      dropSession();
      if (failures >= MAX_FAILURES) {
        finish({
          responseStatus: 'defaultError',
          errorMessage: /timed? ?out/i.test(message) ? NO_ANSWER_MESSAGE : message,
        });
        return;
      }
      retryTimer = setTimeout(start, RETRY_DELAY_MS);
    };

    const start = async () => {
      if (isFinished) return;
      const current = new LoginSession(EAuthTokenPlatformType.SteamClient);
      session = current;

      current.once('authenticated', () => {
        if (isFinished || session !== current) return;
        if (doStoreLogin) {
          storeRefreshToken(current.accountName, current.refreshToken);
        }
        finish({ responseStatus: 'loggedIn', session: current });
      });

      current.once('timeout', () => {
        if (session !== current) return;
        finish({
          responseStatus: 'defaultError',
          errorMessage: 'Steam QR login timed out. Generate a new QR code and scan it again.',
        });
      });

      // Also fires when a server stops answering while the code is on screen.
      // The old code is dead then, so a new one replaces it.
      current.on('error', (error) => {
        if (session === current) fail(error);
      });

      startTimer = setTimeout(() => {
        if (session === current) fail(new Error('Connecting to Steam timed out'));
      }, START_TIMEOUT_MS);

      try {
        const { qrChallengeUrl } = await current.startWithQR();
        if (isFinished || session !== current) return;
        clearTimeout(startTimer);
        emitterAccount.emit('qrLogin:show', qrChallengeUrl);
      } catch (error) {
        if (session === current) fail(error);
      }
    };

    emitterAccount.once('qrLogin:cancel', cancel);
    start();
  });
}
