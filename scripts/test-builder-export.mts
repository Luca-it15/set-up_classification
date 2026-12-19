import type { Fields, Report } from "../src/domain.ts";
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { blankSetup, newBuilderComponent, buildInstructions, validateBuilder, componentToBuilder } from '../src/utils/setupBuilder.ts';
import { createSetupExport, exportSetupPng } from '../src/utils/setupExport.ts';
import { PALETTES } from '../src/data.ts';
import { DEFAULT_SETTINGS } from '../src/defaultSettings.ts';
import { setLanguage, LANGUAGES } from '../src/i18n/index.ts';
import { featureMessages } from '../src/i18n/featureMessages.ts';
const report = JSON.parse(fs.readFileSync('examples/codex-workspace.ai-setup.json', 'utf8'));
const draft = { ...blankSetup(), name: 'Team setup', components: [{ ...newBuilderComponent(), type: 'knowledge_base', name: 'Manuale', path: 'handbook/' }] };
assert.equal(componentToBuilder({kind:'mcp_server',subtype:'configured_mcp_server',name:'github',path:'.codex/config.toml'}).path, 'github');
assert.equal(componentToBuilder({kind:'integration',subtype:'installed_plugin',name:'review-plugin',path:'.claude/settings.json'}).path, 'review-plugin');
assert.equal(componentToBuilder({kind:'document',name:'Guide'}).path, '');
assert.ok(validateBuilder(blankSetup()).name);
assert.throws(() => buildInstructions(blankSetup()));
assert.equal(buildInstructions(draft).filename, 'AGENTS.md');
assert.match(buildInstructions(draft).content, /Leggi `handbook\/`\./);
assert.equal(buildInstructions({ ...draft, tool: 'claude_code' }).filename, 'CLAUDE.md');
const conditional = { ...draft, components: [{ ...draft.components[0], when: 'modifichi il codice' }] };
assert.match(buildInstructions(conditional).content, /Quando modifichi il codice: Leggi/);
assert.doesNotMatch(buildInstructions(conditional).content, /^Leggi/m);
assert.ok(Object.keys(validateBuilder({ ...draft, components: [{ ...draft.components[0], path: 'bad`\npath' }] })).length);
for (const language of LANGUAGES) { setLanguage(language.code); assert.ok(buildInstructions(draft).content.includes('handbook/')); }
setLanguage('it');
assert.ok(Object.values(featureMessages).every(row => row.length === 5 && row.every(Boolean)));
const malicious = structuredClone(report);
malicious.workspace.name = '<script>alert(1)</script>';
malicious.components[0].name = '<img src=x onerror=alert(1)>';
malicious.components[0].path = 'PRIVATE_PATH_EXAMPLE';
malicious.extensions ||= {}; malicious.extensions.private_test = { secret: 'HIDDEN_SNAPSHOT_VALUE' };
const exported = createSetupExport(malicious, PALETTES.dark);
assert.doesNotMatch(exported.html, /<script|<img|PRIVATE_PATH_EXAMPLE|HIDDEN_SNAPSHOT_VALUE/);
assert.match(exported.html, /&lt;script&gt;/);
assert.match(createSetupExport(malicious, PALETTES.light, { includePaths: true }).html, /PRIVATE_PATH_EXAMPLE/);
assert.match(exported.svg, /<svg/);
assert.match(exported.svg, /class="node-plate"/);
assert.match(exported.mapSvg, /class="hotspot"/);
assert.match(exported.html, /class="map-frame"/);
assert.match(exported.html, /id="tool-0"/);
assert.match(exported.html, /Componenti per tool AI/);
assert.doesNotMatch(exported.html, /Inventario della mappa/);
assert.doesNotMatch(exported.html, /<script/i);
assert.ok(exported.height > 1000);
assert.ok(exported.html.includes('Content-Security-Policy'));
const twoToolReport = { extensions: { 'org.awdf.description': { snapshot: { static_contracts: { records: [] } } } }, workspace: { name: 'Two tools and a wiki' }, components: [
  { id: 'tool-a', kind: 'tool', subtype: 'reference_ai_coding_tool', name: 'Codex', properties: { tool_id: 'codex' } },
  { id: 'tool-b', kind: 'tool', subtype: 'reference_ai_coding_tool', name: 'Copilot', properties: { tool_id: 'copilot' } },
  { id: 'skill-a', kind: 'skill', name: 'Only Codex', description: 'A' },
  { id: 'skill-b', kind: 'skill', name: 'Only Copilot', description: 'B' },
  { id: 'wiki', kind: 'folder', subtype: 'documentation_collection', name: 'gea-wiki', path: 'gea-wiki', description: 'Scanned wiki' }
], relationships: [
  { id: 'a', source_id: 'tool-a', target_id: 'skill-a', type: 'uses', properties: { relation_kind: 'configured' } },
  { id: 'b', source_id: 'tool-b', target_id: 'skill-b', type: 'uses', properties: { relation_kind: 'configured' } }
] };
function exportFixture(data:Fields): Report {
  return {...data,format_version:'2.0.0',metadata:{report_id:'demo',created_at:'2026-01-01'},evidence:[],workspace:data.workspace,components:data.components.map((c:Fields)=>({properties:{},...c})),relationships:data.relationships,extensions:data.extensions}
}
const twoToolHtml = createSetupExport(exportFixture(twoToolReport), PALETTES.dark).html;
const codexSection = twoToolHtml.split('id="tool-0"')[1].split('id="tool-1"')[0];
const copilotSection = twoToolHtml.split('id="tool-1"')[1].split('class="wiki-discovery"')[0];
assert.match(codexSection, /Only Codex/);
assert.doesNotMatch(codexSection, /Only Copilot/);
assert.match(copilotSection, /Only Copilot/);
assert.doesNotMatch(copilotSection, /Only Codex|gea-wiki/);
assert.match(twoToolHtml, /class="wiki-discovery"/);
assert.match(twoToolHtml, /gea-wiki.*Collegamento non rilevato/);
const citedWikiReport: typeof twoToolReport & { extensions: Record<string, unknown> } = structuredClone(twoToolReport);
citedWikiReport.extensions = { ...citedWikiReport.extensions, 'ai-setup-classifier.instruction-links': { data: { references: [
  { tool_id: 'codex', target_id: 'wiki', source_path: 'AGENTS.md', binding: true }
] } } };
const citedWikiHtml = createSetupExport(exportFixture(citedWikiReport), PALETTES.dark).html;
assert.match(citedWikiHtml.split('id="tool-0"')[1].split('id="tool-1"')[0], /gea-wiki/);
assert.doesNotMatch(citedWikiHtml.split('id="tool-1"')[1].split('class="wiki-discovery"')[0], /gea-wiki/);
assert.match(citedWikiHtml, /Citata nelle istruzioni del tool/);
const empty = createSetupExport(exportFixture({ extensions: { 'org.awdf.description': { snapshot: { static_contracts: { records: [] } } } }, workspace: { name: 'Empty' }, components: [], relationships: [] }), PALETTES.light);
assert.match(empty.svg, /Nessuna componente/);
await assert.rejects(() => exportSetupPng({ width: 1400, height: 50000 }), /troppo grande/);
// Round trip generated instructions through the actual scanner for both hosts.
const tmp = fs.mkdtempSync(path.join(path.resolve('.tmp-evidence-checks'), 'awdf-builder-test-'));
for (const tool of ['codex', 'claude_code']) {
  const root = path.join(tmp, tool); fs.mkdirSync(path.join(root, 'handbook'), { recursive: true });
  fs.writeFileSync(path.join(root, 'handbook', 'one.md'), '# First source');
  fs.writeFileSync(path.join(root, 'handbook', 'two.md'), '# Second source');
  const output = buildInstructions({ ...draft, tool }); fs.writeFileSync(path.join(root, output.filename), output.content);
  const settings = structuredClone(DEFAULT_SETTINGS); settings.initialized = true; settings.workspace.folders = [root]; settings.workspace.reference_tool = tool;
  const settingsFile = path.join(tmp, tool + '-settings.json'), outputFile = path.join(tmp, tool + '-report.json');
  fs.writeFileSync(settingsFile, JSON.stringify(settings));
  const result = spawnSync(process.execPath, ['scripts/describe-setup.mts', root, outputFile, settingsFile], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  const snapshot = JSON.parse(fs.readFileSync(outputFile, 'utf8')).extensions['org.awdf.description'];
  assert.ok(snapshot.snapshot.static_contracts.records.some((item: Fields) => item.tool_id === tool && item.status === 'contract_present'));
}
console.log('Builder/export tests PASS: validation, conditional instructions, both host scanner round trips, locale coverage, HTML injection, path opt-in, empty and oversized export.');
