import type { Fields } from "../src/domain.ts";
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {spawnSync} from 'node:child_process';
import {installSkills,parseInstallOptions,RUNTIME_ROOT} from './install-skill.mts';
import {bootstrap} from './bootstrap.mts';
import {initializeWorkspace} from './setup-workspace.mts';
import {diagnose} from './doctor.mts';
fs.mkdirSync('.tmp-evidence-checks',{recursive:true});
const temporary=()=>fs.mkdtempSync(path.resolve('.tmp-evidence-checks/install-'));
test('Install all clients in the chosen workspace; rerun safely; protect unrelated skills',()=>{
  const workspace=temporary();
  const options={tool:'all',scope:'project',workspace};
  assert.equal(installSkills({...options,dryRun:true}).length,9);
  assert.deepEqual(fs.readdirSync(workspace),[]);
  const results=installSkills(options);assert.equal(results.length,9);
  for(const result of results){
    const text=fs.readFileSync(path.join(result.target,'SKILL.md'),'utf8');
    assert.ok(text.includes(RUNTIME_ROOT.replaceAll('\\','/')));
    assert.doesNotMatch(text,/node scripts\//);
    assert.ok(fs.existsSync(path.join(result.target,'README.md')));
  }
  const before=fs.readFileSync(path.join(results[0].target,'SKILL.md'),'utf8');
  installSkills(options);assert.equal(fs.readFileSync(path.join(results[0].target,'SKILL.md'),'utf8'),before);
  const other=temporary(),target=path.join(other,'.agents/skills/awdf-assess');fs.mkdirSync(target,{recursive:true});fs.writeFileSync(path.join(target,'SKILL.md'),'User content');
  assert.throws(()=>installSkills({tool:'codex',scope:'project',workspace:other}),/non gestita/);
  assert.equal(fs.readFileSync(path.join(target,'SKILL.md'),'utf8'),'User content');
  assert.equal(fs.existsSync(path.join(other,'.agents/skills/awdf-describe')),false);
});
test('Personal installs use client namespaces without touching the real home',()=>{
  const home=temporary();const results=installSkills({tool:'all',scope:'user',home});
  assert.equal(results.length,9);assert.ok(results.some(item=>item.target.includes('.copilot')));
  assert.throws(()=>parseInstallOptions(['codex','--unknown']),/sconosciuta/);
  assert.throws(()=>parseInstallOptions(['codex','--scope=wrong']),/Uso/);
});

test('Targeted refresh updates existing managed descriptions only',()=>{
  const home=temporary();
  const options={home,tool:'all',scope:'user',existingOnly:true,skills:['awdf-describe']};
  assert.deepEqual(installSkills(options),[]);
  installSkills({home,tool:'codex',scope:'user'});
  const assessment=path.join(home,'.agents/skills/awdf-assess/SKILL.md');
  fs.writeFileSync(assessment,'Preserve existing assessment');
  const results=installSkills(options);
  assert.equal(results.length,1);
  assert.equal(results[0].skill,'awdf-describe');
  assert.equal(fs.readFileSync(assessment,'utf8'),'Preserve existing assessment');
  assert.equal(fs.existsSync(path.join(home,'.claude')),false);
});
test('Bootstrap checks destinations first and skips dependency install during preview',()=>{
  const workspace=temporary();let installs=0;
  const args=['codex','--scope=project','--workspace='+workspace];
  bootstrap([...args,'--dry-run'],()=>installs++);assert.equal(installs,0);assert.deepEqual(fs.readdirSync(workspace),[]);
  bootstrap(args,()=>installs++);assert.equal(installs,1);
  bootstrap([...args,'--skip-dependencies'],()=>installs++);assert.equal(installs,1);
  const failed=temporary();assert.throws(()=>bootstrap(['codex','--scope=project','--workspace='+failed],()=>{throw Error('dependency failure');}));assert.deepEqual(fs.readdirSync(failed),[]);
});
test('Workspace initialization authorizes exactly one explicit folder and preserves existing settings',()=>{
  const workspace=temporary(),settings=path.join(workspace,'settings.json');initializeWorkspace('codex',workspace,settings);
  const data=JSON.parse(fs.readFileSync(settings, 'utf8'));assert.deepEqual(data.workspace.folders,[fs.realpathSync(workspace)]);assert.equal(data.workspace.include_chat_history,false);
  assert.throws(()=>initializeWorkspace('claude_code',workspace,settings));assert.equal(JSON.parse(fs.readFileSync(settings, 'utf8')).workspace.reference_tool,'codex');
  const validation=spawnSync(process.execPath,['scripts/validate-settings.mts',settings],{encoding:'utf8'});assert.equal(validation.status,0,validation.stderr);
});
test('Doctor distinguishes missing clients from readiness without claiming native observation',()=>{
  const good=diagnose('codex',()=>({status:0,stdout:'fixture-version'}));assert.equal(good.ok,true);
  const bad=diagnose('all',()=>({status:1,stdout:''}));assert.equal(bad.ok,false);assert.equal(bad.checks.filter(item=>!item.ok).length,3);
  assert.ok(bad.limitations[0].includes('non verifica login'));
});

test('Installed description scans the selected folders and the launching client home',()=>{
  const workspace=temporary();
  const second=temporary();
  const personalRoot=temporary();
  const [result]=installSkills({tool:'codex',scope:'project',workspace,skills:['awdf-describe']});
  const text=fs.readFileSync(path.join(result.target,'SKILL.md'),'utf8');
  const command=text.match(/node "([^"]+\/describe-skill\.mts)"/)?.[1];
  assert.ok(command);
  assert.match(text,/--host codex/);
  assert.ok(fs.existsSync(path.join(result.target,'references/description-policy.md')));
  fs.mkdirSync(path.join(workspace,'.codex'));
  fs.writeFileSync(path.join(workspace,'.codex','config.toml'),'model = "fixture"\n');
  fs.writeFileSync(path.join(workspace,'AGENTS.md'),'# Instructions\n\nKeep this literal: </script><script>window.injected=true</script>\n');
  fs.writeFileSync(path.join(second,'AGENTS.md'),'Use the second project conventions.\n');
  const codexHome=path.join(personalRoot,'.codex');
  fs.mkdirSync(codexHome);
  fs.writeFileSync(path.join(codexHome,'AGENTS.override.md'),'Use personal Codex conventions.\n');
  fs.writeFileSync(path.join(codexHome,'config.toml'),'model = "personal-codex"\nsecret_file = "auth.json"\n');
  fs.writeFileSync(path.join(codexHome,'auth.json'),'{"value":"personal credential fixture"}\n');
  fs.mkdirSync(path.join(personalRoot,'.claude'));
  fs.writeFileSync(path.join(personalRoot,'.claude','CLAUDE.md'),'Unselected Claude personal instructions.\n');

  const scan=runDescription(command,workspace,personalRoot, ['--host','codex','--folder',second,'--folder',workspace]);
  assert.equal(scan.status,0,scan.stderr);
  const summary=JSON.parse(scan.stdout);
  assert.deepEqual(summary.primary_tool_keys,['codex']);
  assert.deepEqual(summary.authorized_folders,[path.basename(workspace),path.basename(second),'.codex']);
  assert.equal(summary.source_coverage.captured,3);
  assert.equal(fs.existsSync(path.join(workspace,'ai-setup-settings.json')),false);
  assert.equal(summary.artifacts.awdf,path.join(workspace,'ai-setup.awdf'));
  assert.equal(summary.artifacts.html,path.join(workspace,'ai-setup.html'));
  const data=JSON.parse(fs.readFileSync(summary.artifacts.awdf,'utf8'));
  const description=data.extensions['org.awdf.description'];
  assert.ok(description.snapshot.files.some((file: Fields)=>file.path==='.codex/config.toml'));
  assert.ok(description.instruction_sources.some((source: Fields)=>source.path==='.codex/AGENTS.override.md' && source.applicable_tool_ids.includes('codex')));
  assert.match(JSON.stringify(description.snapshot),/personal-codex/);
  assert.doesNotMatch(JSON.stringify(description.snapshot),/personal credential fixture|Unselected Claude personal instructions/);
  const html=fs.readFileSync(summary.artifacts.html,'utf8');
  const embedded=html.match(/<script id="awdf-data" type="application\/json">(.*?)<\/script>/s)?.[1];
  assert.ok(embedded);
  assert.deepEqual(JSON.parse(embedded).report,data);
  assert.ok(embedded!.includes('\\u003c/script>'));
  assert.equal((html.match(/^  <script[\s>]/gmi)||[]).length,2);
  assert.doesNotMatch(html,/^  (?:<script[^>]+src=|<link[^>]+stylesheet)/mi);
});

for (const [client, directory, config, instructions, mode] of [
  ['claude_code', '.claude', 'settings.json', 'CLAUDE.md', undefined],
  ['github_copilot', '.copilot', 'settings.json', 'copilot-instructions.md', 'copilot-cli']
] as const) {
  test(`Installed description includes ${client} personal settings and instructions`,()=>{
    const workspace=temporary(), personalRoot=temporary();
    const [result]=installSkills({tool:client,scope:'project',workspace,skills:['awdf-describe']});
    const skill=fs.readFileSync(path.join(result.target,'SKILL.md'),'utf8');
    const [,command,host]=skill.match(/node "([^"]+\/describe-skill\.mts)" "<FIRST_FOLDER>" --host (\w+)/)!;
    assert.equal(host,client);
    const personalFolder=path.join(personalRoot,directory);
    fs.mkdirSync(personalFolder);
    fs.writeFileSync(path.join(personalFolder,config),'{}\n');
    fs.writeFileSync(path.join(personalFolder,instructions),'Follow the personal instructions.\n');
    const scan=runDescription(command,workspace,personalRoot,['--host',host]);
    assert.equal(scan.status,0,scan.stderr);
    const summary=JSON.parse(scan.stdout);
    assert.deepEqual(summary.authorized_folders,[path.basename(workspace),directory]);
    const report=JSON.parse(fs.readFileSync(summary.artifacts.awdf,'utf8'));
    const description=report.extensions['org.awdf.description'];
    assert.ok(description.snapshot.files.some((file: Fields)=>file.path===directory+'/'+config));
    assert.ok(description.instruction_sources.some((source: Fields)=>source.path===directory+'/'+instructions && source.applicable_tool_ids.includes(client)));
    if (mode) assert.equal(description.snapshot.tool_context.tool_modes[client],mode);
  });
}

function runDescription(command: string,workspace: string,personalRoot: string,args: string[]) {
  const mockHome=`import os from 'node:os'; os.homedir = () => ${JSON.stringify(personalRoot)};`;
  const preloader='data:text/javascript,'+encodeURIComponent(mockHome);
  return spawnSync(process.execPath,['--import',preloader,command,workspace,...args],{encoding:'utf8',cwd:workspace});
}
