import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import Ajv2020 from 'ajv/dist/2020.js';
import { appBrowserUrl, openAppBrowser } from './scripts/lib/open-browser.mts';
import { createDescriptionJob } from './scripts/lib/description-job.mts';
import { DEFAULT_SETTINGS } from './src/defaultSettings.ts';

const root = path.dirname(fileURLToPath(import.meta.url));
const schema = JSON.parse(fs.readFileSync(path.join(root, 'schemas', 'setup-settings.schema.json'), 'utf8'));
const validateSettings = new Ajv2020({ allErrors: true, strict: false }).compile<typeof DEFAULT_SETTINGS>(schema);
const execFileAsync = promisify(execFile);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.gif': 'image/gif', '.webp': 'image/webp', '.avif': 'image/avif',
  '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.ttf': 'font/ttf', '.otf': 'font/otf', '.wasm': 'application/wasm',
  '.txt': 'text/plain; charset=utf-8', '.pdf': 'application/pdf',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav', '.map': 'application/json; charset=utf-8'
};

function isInside(directory: string, target: string) {
  const relative = path.relative(directory, target);
  return relative === '' || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative));
}

async function serveStatic(request: http.IncomingMessage, response: http.ServerResponse, dist: string) {
  if (!['GET', 'HEAD'].includes(request.method??'')) {
    response.setHeader('Allow', 'GET, HEAD');
    return sendJson(response, 405, { error: 'Metodo non consentito.' });
  }
  // Decode before normalization so traversal attempts cannot become SPA routes.
  const pathname = decodeURIComponent((request.url??'/').split('?')[0]);
  const segments = pathname.split('/').filter(Boolean);
  if (!pathname.startsWith('/') || /[\\\0:]/.test(pathname) || segments.some(segment => segment.startsWith('.'))) {
    return sendJson(response, 404, { error: 'File non trovato.' });
  }
  let target = path.resolve(dist, `.${pathname}`);
  if (!isInside(dist, target)) return sendJson(response, 404, { error: 'File non trovato.' });
  try {
    if (!(await fs.promises.stat(target)).isFile()) target = '';
  } catch (cause) { const error: NodeJS.ErrnoException = cause instanceof Error ? cause : new Error(String(cause));
    if (!['ENOENT', 'ENOTDIR'].includes(error.code??'')) throw error;
    target = '';
  }
  if (!target) {
    const reserved = ['api', 'assets', 'src', 'scripts', 'schemas', 'node_modules'];
    if (segments.some(segment => segment.includes('.')) || reserved.includes(segments[0])) {
      return sendJson(response, 404, { error: 'File non trovato.' });
    }
    target = path.join(dist, 'index.html');
  }
  // A symlink inside dist must not expose files outside the build directory.
  if (!isInside(dist, await fs.promises.realpath(target))) return sendJson(response, 404, { error: 'File non trovato.' });
  const content = await fs.promises.readFile(target);
  response.writeHead(200, {
    'Content-Type': MIME_TYPES[path.extname(target).toLowerCase() as keyof typeof MIME_TYPES] || 'application/octet-stream',
    'Content-Length': content.length,
    'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff'
  });
  response.end(request.method === 'HEAD' ? undefined : content);
}

function sendJson(response: http.ServerResponse, status: number, value: unknown) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(`${JSON.stringify(value, null, 2)}\n`);
}

async function readBody(request: http.IncomingMessage) {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 1024 * 1024) throw Object.assign(new Error('Il file settings supera 1 MB.'), { status: 413 });
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

async function selectFolder() {
  if (process.platform === 'win32') {
    const script = path.join(root, 'scripts', 'select-folder.ps1');
    const { stdout } = await execFileAsync('powershell.exe', ['-NoProfile', '-STA', '-WindowStyle', 'Hidden', '-ExecutionPolicy', 'Bypass', '-File', script], { windowsHide: true });
    return stdout.trim();
  }
  if (process.platform === 'darwin') {
    const { stdout } = await execFileAsync('osascript', ['-e', 'POSIX path of (choose folder with prompt "Scegli una cartella del workspace AI")']);
    return stdout.trim().replace(/\/$/, '');
  }
  const { stdout } = await execFileAsync('zenity', ['--file-selection', '--directory', '--title=Scegli una cartella del workspace AI']);
  return stdout.trim();
}

async function api(request: http.IncomingMessage, response: http.ServerResponse, settingsPath: string, reportPath: string, descriptionJob: ReturnType<typeof createDescriptionJob>) {
  const url = new URL(request.url??'/', 'http://localhost');
  if (url.pathname === '/api/settings' && request.method === 'GET') {
    const value = fs.existsSync(settingsPath) ? JSON.parse(fs.readFileSync(settingsPath, 'utf8')) : DEFAULT_SETTINGS;
    return sendJson(response, 200, value);
  }
  if (url.pathname === '/api/describe' && request.method === 'GET') return sendJson(response, 200, descriptionJob.status());
  if (url.pathname === '/api/describe' && request.method === 'POST') {
    const origin = request.headers.origin;
    if (origin && origin !== `http://${request.headers.host}`) return sendJson(response, 403, { error: 'Origine non consentita.' });
    if (!request.headers['content-type']?.startsWith('application/json')) return sendJson(response, 415, { error: 'È richiesto Content-Type application/json.' });
    // Request bodies cannot supply paths or override authorization.
    const body = await readBody(request);
    if (body.trim() && body.trim() !== '{}') return sendJson(response, 400, { error: 'La scansione usa soltanto le impostazioni salvate.' });
    return sendJson(response, 202, descriptionJob.start());
  }
  if (url.pathname === '/api/settings' && request.method === 'PUT') {
    if (descriptionJob.status().status === 'running') return sendJson(response, 409, { error: 'Attendi il completamento della scansione prima di salvare le impostazioni.' });
    const value = JSON.parse(await readBody(request));
    if (!validateSettings(value)) return sendJson(response, 400, { error: 'Settings non validi.', details: validateSettings.errors });
    const relativeFolders = value.workspace.folders.filter(folder => !path.isAbsolute(folder));
    if (relativeFolders.length) return sendJson(response, 400, { error: `Sono ammessi soltanto path assoluti: ${relativeFolders.join(', ')}` });
    const temporaryPath = `${settingsPath}.tmp`;
    fs.writeFileSync(temporaryPath, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
    fs.renameSync(temporaryPath, settingsPath);
    return sendJson(response, 200, value);
  }
  if (url.pathname === '/api/report' && request.method === 'GET') {
    if (!fs.existsSync(reportPath)) return sendJson(response, 200, null);
    return sendJson(response, 200, JSON.parse(fs.readFileSync(reportPath, 'utf8')));
  }
  if (url.pathname === '/api/select-folder' && request.method === 'POST') {
    const selectedPath = await selectFolder();
    return sendJson(response, 200, { path: selectedPath || null });
  }
  return false;
}

export async function createAppServer({ runtimeRoot = root, dev = false } = {}) {
  const settingsPath = path.join(runtimeRoot, 'ai-setup-settings.json');
  const reportPath = path.join(runtimeRoot, 'ai-setup.json');
  let vite: import('vite').ViteDevServer|undefined;
  let dist: string|undefined;
  if (dev) {
    const { createServer } = await import('vite');
    vite = await createServer({ root: runtimeRoot, appType: 'spa', server: { middlewareMode: true } });
  } else {
    try {
      dist = await fs.promises.realpath(path.join(runtimeRoot, 'dist'));
      const index = path.join(dist, 'index.html');
      if (!(await fs.promises.stat(index)).isFile() || !isInside(dist, await fs.promises.realpath(index))) throw Error('Invalid index');
    } catch {
      throw Error('Build assente o non valida: esegui npm start oppure npm run build.');
    }
  }
  const descriptionJob = createDescriptionJob({ runtimeRoot, validateSettings });
  const server = http.createServer(async (request, response) => {
    try {
      const pathname = new URL(request.url??'/', 'http://localhost').pathname;
      if (pathname === '/api' || pathname.startsWith('/api/')) {
        const handled = await api(request, response, settingsPath, reportPath, descriptionJob);
        if (handled !== false) return;
        return sendJson(response, 404, { error: 'Endpoint non trovato.' });
      }
      if (!vite) return await serveStatic(request, response, dist!);
      vite.middlewares(request, response, (error: Error) => {
        if (error) vite.ssrFixStacktrace(error);
        if (error && !response.headersSent) sendJson(response, 500, { error: error.message });
      });
    } catch (cause) { const error: NodeJS.ErrnoException = cause instanceof Error ? cause : new Error(String(cause));
      if (!response.headersSent) sendJson(response, ("status" in error && typeof error.status==="number" ? error.status : 0) || 400, { error: error.message });
    }
  });
  return { server, close: async () => {
    await descriptionJob.close();
    await vite?.close();
    if (server.listening) await new Promise<void>((resolve, reject) => {
      server.close(error => error ? reject(error) : resolve());
      server.closeIdleConnections();
    });
  } };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const host = process.env.AWDF_HOST || '127.0.0.1';
    const port = Number(process.env.AWDF_PORT || 3000);
    const dev = process.argv.includes('--dev');
    const app = await createAppServer({ dev });
    app.server.once('error', async error => {
      console.error(error.message);
      await app.close();
      process.exitCode = 1;
    });
    app.server.listen(port, host, () => {
      const address = app.server.address();
      if (!address || typeof address === 'string') return;
      console.log(`AI Setup Classifier avviato: http://${host}:${address.port}/ (${dev ? 'sviluppo' : 'dist'})`);
      console.log(`Settings locali: ${path.join(root, 'ai-setup-settings.json')}`);
      if (process.argv.includes('--open')) openAppBrowser(appBrowserUrl(address));
    });
    for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, async () => {
      await app.close();
      process.exit(0);
    });
  } catch (cause) { const error: NodeJS.ErrnoException = cause instanceof Error ? cause : new Error(String(cause));
    console.error(error.message);
    process.exitCode = 1;
  }
}
