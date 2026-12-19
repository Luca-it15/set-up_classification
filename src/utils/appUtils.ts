import type { Fields, ComponentRow, Report } from "../domain.ts";
import { saveText } from './download.ts';
import { validateAwdfDocument } from '../evaluator/validate.ts';
import { verifySnapshotWeb } from '../evaluator/snapshot.ts';
import { PALETTES, TYPE_TO_CATEGORY } from '../data.ts';

export const categoryFor = (component: Fields) => {
  if (component.subtype === 'installed_plugin') return 'plugins';
  if (component.kind === 'mcp_server') return 'mcp_servers';
  if (component.kind === 'tool') return 'tools';
  return component.properties?.setup_category || TYPE_TO_CATEGORY[component.kind as keyof typeof TYPE_TO_CATEGORY] || 'other';
};

export const isVisibleSetupComponent = (component: ComponentRow) => component.kind !== 'chat_source'
  && !(component.kind === 'configuration' && component.subtype === 'ai_configuration');

export function validateAwdf(value: unknown) {
 const errors=validateAwdfDocument(value);
 if(errors.length) throw Error(String(errors[0]));
 return value as Report;
}

export function download(value: unknown,name: string) { saveText(JSON.stringify(value,null,2),name,'application/json;charset=utf-8'); }

export const clonePalette = (palette: Fields) => ({ ...palette, canvas: { ...palette.canvas }, centralTool: { ...palette.centralTool }, categories: { ...palette.categories }, severity: { ...palette.severity } });
export const defaultPaletteConfigs = () => ({ dark: clonePalette(PALETTES.dark), light: clonePalette(PALETTES.light) });

export function loadSettings(settingsFile: Fields) {
  try {
    const stored = JSON.parse(localStorage.getItem('ai-setup-classifier-settings')||'null');
    if (stored?.version === '1.0' && stored.workspace && stored.viewer) return stored;
  } catch { /* Fall back to the file-backed settings. */ }
  return structuredClone(settingsFile);
}

export function loadPaletteConfigs(settings: Fields) {
 return settings?.viewer?.palettes?.dark?.categories && settings?.viewer?.palettes?.light?.categories ? settings.viewer.palettes : defaultPaletteConfigs();
}

export async function validateAwdfAsync(value: unknown) {
 const report=validateAwdf(value);
 const snapshot=report.extensions?.['org.awdf.description']?.snapshot;
 if(snapshot){const errors=await verifySnapshotWeb(snapshot);if(errors.length)throw Error(String(errors[0]));}
 return report;
}
