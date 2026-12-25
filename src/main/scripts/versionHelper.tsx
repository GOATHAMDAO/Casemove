import axios from 'axios';
import { GithubResponse } from '../../main/interfaces/mainInterfaces';


/** Compares dotted versions number by number: 2.4.0 is newer than 2.3.12. */
export function isNewerVersion(candidate: string, current: string) {
  const parse = (value: string) => String(value || '').replace(/^v/i, '').split('.')
    .map((part) => parseInt(part, 10) || 0);
  const first = parse(candidate);
  const second = parse(current);
  for (let index = 0; index < Math.max(first.length, second.length); index += 1) {
    const difference = (first[index] || 0) - (second[index] || 0);
    if (difference !== 0) return difference > 0;
  }
  return false;
}

export async function getGithubVersion(platform: string): Promise<GithubResponse> {
  try {
    const response = await axios.get('https://api.github.com/repos/GOATHAMDAO/Casemove/releases', {
      timeout: 10000,
    });
    const releases = Array.isArray(response.data) ? response.data : [];
    const release = releases.find((value: any) => value?.prerelease === false);

    if (!release) {
      return { version: '', downloadLink: '' };
    }

    let downloadLink: string = release.html_url;
    console.log('Platform: ', platform);

    switch (platform) {
      case 'win32':
        release.assets.forEach((element: any) => {
          if (element.name.includes('.exe') && !element.name?.toLowerCase()?.includes('blockmap')) {
            downloadLink = element.browser_download_url;
          }
        });
        break;

      case 'linux':
        release.assets.forEach((element: any) => {
          if (element.name.includes('.dmg')) {
            downloadLink = element.browser_download_url;
          }
        });
        break;

      default:
        break;
    }

    return {
      version: String(release.tag_name || ''),
      downloadLink,
    };
  } catch (error: any) {
    console.warn('Unable to check GitHub releases:', error?.message || error);
    return { version: '', downloadLink: '' };
  }
}
