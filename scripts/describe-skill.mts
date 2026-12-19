import type { Fields, Report } from "../src/domain.ts";
import {validateAwdfDocument} from './validate-awdf.mts';
import {orderedHistory} from '../src/utils/graphHistory.ts';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import react from '@vitejs/plugin-react';
import { build } from 'vite';
import { DEFAULT_SETTINGS } from '../src/defaultSettings.ts';
import { describeWorkspace } from './lib/describe-workspace.mts';
import { writeDescription } from './lib/write-description.mts';

const runtime = fileURLToPath(new URL('../', import.meta.url));
const personalFolders = { codex: '.codex', claude_code: '.claude', github_copilot: '.copilot' };

async function buildViewer() {
  const result = await build({
    root: runtime,
    configFile: false,
    mode: 'standalone',
    publicDir: false,
    logLevel: 'silent',
    plugins: [react()],
    define: { 'process.env.NODE_ENV': JSON.stringify('production') },
    build: {
      write: false,
      lib: {
        entry: path.join(runtime, 'src/description-viewer.tsx'),
        name: 'AwdfDescription',
        formats: ['iife']
      }
    }
  });
  const output = (Array.isArray(result) ? result : [result]).flatMap(bundle => 'output' in bundle ? bundle.output : []);
  const script = output.find(item => item.type === 'chunk' && item.isEntry);
  const stylesheet = output.find(item => item.type === 'asset' && item.fileName.endsWith('.css'));
  if (script?.type!=="chunk" || stylesheet?.type!=="asset" || output.length !== 2) throw Error('Il visualizzatore richiede asset esterni.');
  return { script: script.code.replace(/<\/script/gi, '<\\/script'), css: typeof stylesheet.source==="string"?stylesheet.source:new TextDecoder().decode(stylesheet.source) };
}

function renderHtml(report: Report, viewer: Fields, { script, css }: { script: string; css: string }, history: Report[]) {
  // The scanned sources are data. Escaping all "<" keeps even closing tags in the JSON block.
  const data = JSON.stringify({ report, viewer, history }).replaceAll('<', '\\u003c');
  return `<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>AWDF · Descrizione del setup</title>
  <style>${css}</style>
</head>
<body>
  <div id="root"></div>
  <noscript>Attiva JavaScript per esplorare il setup AWDF.</noscript>
  <script id="awdf-data" type="application/json">${data}</script>
  <script>${script}</script>
</body>
</html>
`;
}

try {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      settings: { type: 'string' },
      tool: { type: 'string' },
      host: { type: 'string' },
      history: { type:'string', multiple:true },
      folder: { type: 'string', multiple: true }
    }
  });
  if (positionals.length !== 1 || (values.settings && values.tool)) {
    throw Error('Uso: node scripts/describe-skill.mts <workspace> [--folder <cartella> ...] [--host <client>] [--settings <file> | --tool <client>]');
  }
  if (values.host !== undefined && !Object.hasOwn(personalFolders, values.host)) {
    throw Error('Client di avvio non supportato. Usa codex, claude_code o github_copilot.');
  }
  const extraFolders = (values.folder ?? []).map(folder => fs.realpathSync(folder));
  if (values.host) {
    const personalFolder = path.join(os.homedir(), personalFolders[values.host as keyof typeof personalFolders]);
    const info = fs.statSync(personalFolder, { throwIfNoEntry: false });
    if (info?.isDirectory()) extraFolders.push(personalFolder);
    else console.warn(`Cartella personale del client non disponibile: ${personalFolder}`);
  }
  const workspace = fs.realpathSync(positionals[0]);
  if (!fs.statSync(workspace).isDirectory()) throw Error('Workspace non valido.');
  const output = path.join(workspace, 'ai-setup.awdf');
  const companionOutput = path.join(workspace, 'ai-setup.html');
  const settingsPath = values.settings === undefined
    ? path.join(workspace, 'ai-setup-settings.json')
    : fs.realpathSync(values.settings);
  if ([output, companionOutput].some(filename => path.relative(filename, settingsPath) === '')) {
    throw Error('Il file delle impostazioni coincide con un file di output.');
  }
  const settingsOverride = values.settings === undefined ? structuredClone(DEFAULT_SETTINGS) : null;
  if (settingsOverride) {
    settingsOverride.initialized = true;
    settingsOverride.workspace.name = path.basename(workspace) || workspace;
    settingsOverride.workspace.folders = [workspace];
    settingsOverride.workspace.reference_tool = values.tool ?? 'auto';
  }
  const history=(values.history||[]).map(file=>{
    const report=JSON.parse(fs.readFileSync(file,'utf8'));
    const errors=validateAwdfDocument(report);
    if(errors.length)throw Error(errors.join('\n'));
    return report;
  });
  const assets = await buildViewer();
  describeWorkspace([workspace, output, settingsPath, '--summary'], {
    settingsOverride,
    extraFolders,
    defaultToolModes: values.host === 'github_copilot' ? { github_copilot: 'copilot-cli' } : {},
    companionOutput,
    publish: (report, filename, settings) => writeDescription(report, filename, {
      filename: companionOutput,
      render: () => renderHtml(report, settings.viewer, assets, orderedHistory(report,history).slice(0,-1))
    })
  });
} catch (cause) { const error = cause instanceof Error ? cause : new Error(String(cause));
  console.error(error.message);
  process.exitCode = 1;
}
