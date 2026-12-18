import type { ExecFileOptions } from 'node:child_process';
import type { AddressInfo } from 'node:net';
import { execFile } from 'node:child_process';

export function appBrowserUrl(address: Pick<AddressInfo, 'address' | 'port'>) {
  const host = ['0.0.0.0', '::'].includes(address.address) ? '127.0.0.1' : address.address;
  return `http://${host.includes(':') ? `[${host}]` : host}:${address.port}/`;
}

type LaunchProcess = (command: string, args: string[], options: ExecFileOptions, callback: (error: Error | null) => void) => void;

export function openAppBrowser(url: string, { run = execFile, platform = process.platform, onError = console.error }: {
  run?: LaunchProcess;
  platform?: NodeJS.Platform;
  onError?: (message: string) => void;
} = {}) {
  const options: ExecFileOptions = { windowsHide: true };
  let command, args;
  if (platform === 'win32') {
    command = 'powershell.exe';
    args = ['-NoProfile', '-WindowStyle', 'Hidden', '-Command', 'Start-Process -FilePath $env:AWDF_BROWSER_URL'];
    options.env = { ...process.env, AWDF_BROWSER_URL: url };
  } else {
    command = platform === 'darwin' ? 'open' : 'xdg-open';
    args = [url];
  }
  run(command, args, options, error => {
    if (error) onError(`Browser non aperto automaticamente. Apri ${url}`);
  });
}
