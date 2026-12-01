import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execute = promisify(execFile);
const scanner = fileURLToPath(new URL('../describe-setup.mjs', import.meta.url));
const failure = (message, status = 400) => Object.assign(new Error(message), { status });

// One child process per local server. Only the saved settings authorize roots.
export function createDescriptionJob({ runtimeRoot, validateSettings, run = execute }) {
  const settingsPath = path.join(runtimeRoot, 'ai-setup-settings.json');
  const reportPath = path.join(runtimeRoot, 'ai-setup.json');
  let state = { status: 'idle' }, pending, controller;
  return {
    status: () => structuredClone(state),
    start() {
      if (state.status === 'running') throw failure('Una scansione è già in corso.', 409);
      let settings;
      try { settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8')); }
      catch { throw failure('Configura e salva le cartelle autorizzate prima della scansione.'); }
      if (!validateSettings(settings) || !settings.initialized || !settings.workspace?.folders?.length
        || settings.workspace.folders.some(folder => !path.isAbsolute(folder))) {
        throw failure('Configura e salva le cartelle autorizzate prima della scansione.');
      }
      controller = new AbortController();
      state = { id: randomUUID(), status: 'running', started_at: new Date().toISOString() };
      // Deferring also makes synchronous executor failures observable as job failures.
      pending = Promise.resolve().then(() => run(process.execPath,
        [scanner, settings.workspace.folders[0], reportPath, settingsPath, '--summary'],
        { cwd: runtimeRoot, windowsHide: true, maxBuffer: 4 * 1024 * 1024, signal: controller.signal }
      )).then(({ stdout }) => {
        const summary = JSON.parse(stdout);
        if (!summary.report_id || summary.format_version !== '2.0.0') throw Error('Riepilogo della scansione non valido.');
        state = { ...state, status: 'succeeded', completed_at: new Date().toISOString(), summary };
      }).catch(error => {
        state = { ...state, status: 'failed', completed_at: new Date().toISOString(),
          error: error.stderr?.trim() || error.message || 'Scansione non riuscita.' };
      });
      return structuredClone(state);
    },
    async close() {
      if (state.status === 'running') controller.abort();
      await pending;
    }
  };
}
