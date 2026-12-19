import type { Fields } from "../src/domain.ts";
import {buildGraphModel,mapRelations,mapRoutes} from '../src/utils/graphModel.ts';
import {orderedHistory,graphChanges,checkReview} from '../src/utils/graphHistory.ts';
import {dashboard,summarize} from '../src/evaluator/governance.ts';
import {createRunReport} from '../src/runtime/report.ts';
import {setupReference} from '../src/evaluator/assessment.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {inspectSetup,sourceNote} from '../src/evaluator/aiSef.ts';
import {installSkills} from './install-skill.mts';
import {fixture} from './lib/fixtures-v2.mts';

const file='examples/codex-workspace.ai-setup.json';
const current=JSON.parse(fs.readFileSync(file, 'utf8'));
const cli=(...args: string[])=>spawnSync(process.execPath,['scripts/ai-sef-inspect.mts',...args],{encoding:'utf8'});
fs.mkdirSync('.tmp-evidence-checks',{recursive:true});
const temp=()=>fs.mkdtempSync(path.resolve('.tmp-evidence-checks/sef-'));

test('Copilot and its instruction document retain distinct roles at the same path',()=>{
  const file='.github/copilot-instructions.md';
  const {report}=fixture('codex',{
    'AGENTS.md':'Read `.github/copilot-instructions.md`.\n',
    'CLAUDE.md':'Run `npm test`.\n',
    '.claude/settings.json':'{}',
    '.github/copilot/settings.json':'{}',
    [file]:'Run `npm test`.\n'
  },{tools:[]});
  const {manifest}=inspectSetup(report);
  assert.deepEqual(manifest.filter(r=>r.path===file).map(r=>r.kind+':'+r.field).sort(),
    ['document:instructions','tool:channels']);
  assert.equal(manifest.filter(r=>r.field==='channels').length,3);
  const original=structuredClone(report.relationships);
  const graph=buildGraphModel(report);
  const view=mapRelations(report,graph);
  const doc=(path: string)=>view.components.find(c=>c.kind==='document'&&c.path===path)!.id;
  const tool=(id: string)=>view.tools.find(c=>c.properties.tool_id===id)!.id;
  const routes=mapRoutes([...view.relations,...view.referenceRelations],new Map(),new Set(view.byId.keys()));
  const link=(a: string,b: string)=>routes.find(r=>r.source_id===a&&r.target_id===b);
  assert.ok(link(tool('codex'),doc('AGENTS.md')));
  assert.ok(link(tool('github_copilot'),doc(file)));
  assert.equal(link(tool('codex'),doc(file)),undefined);
  const indirect=link(doc('AGENTS.md'),doc(file));
  assert.ok(indirect.members.some((id: string)=>original.some((e: Fields)=>e.id===id&&e.properties?.contract_id)));
  assert.ok(view.conditional.length);
  assert.ok(mapRelations(report,graph,true).relations.some(e=>e.properties?.conditional));
  assert.deepEqual(report.relationships,original);
});

test('Manifest, controls and no implicit baseline',()=>{
  const result=inspectSetup(current,null,{required:['AGENTS.md','missing'],forbidden:['.codex/config.toml']});
  assert.equal(result.changes,null);
  assert.deepEqual(result.checks.map(x=>x.review),[false,true,true]);
  for(const field of ['skills','instructions','knowledge_sources','channels'])assert.ok(result.manifest.some(r=>r.field===field));
  assert.doesNotMatch(JSON.stringify(result),/"content"|"excerpt"/);
  assert.throws(()=>inspectSetup(current,null,{require:[]}));
  assert.throws(()=>sourceNote(result,'../bad'));
  assert.deepEqual(inspectSetup(current,current).changes,[]);
});

test('Compare by item and captured digest, reject mismatched scope and time',()=>{
  const old=structuredClone(current);
  old.extensions['org.awdf.description'].snapshot.files[0].sha256='0'.repeat(64);
  old.components[0].name='Prior client';
  assert.deepEqual(inspectSetup(current,old).changes!.map(c=>c.change).sort(),['added','modified','removed']);
  old.metadata.created_at='2099-01-01T00:00:00Z';
  assert.throws(()=>inspectSetup(current,old),/recente/);
  old.workspace.name='Different';
  assert.throws(()=>inspectSetup(current,old),/Workspace/);
});

test('Register only a linked source pair, refuse overwrite and invalid baseline',()=>{
  const root=temp();
  for(const d of ['raw/sources','wiki/sources']) fs.mkdirSync(path.join(root,d),{recursive:true});
  for(const f of ['AGENTS_WIKI.md','index.md'])fs.writeFileSync(path.join(root,f),'# Registry');
  const args=[file,'--wiki-root',root,'--setup-id','DEMO'];
  const bad=structuredClone(current);
  bad.extensions['org.awdf.description'].snapshot.files[0].content+='tampered';
  const previous=path.join(root,'bad.awdf');
  fs.writeFileSync(previous,JSON.stringify(bad));
  assert.notEqual(cli(...args,'--previous',previous).status,0);
  assert.deepEqual(fs.readdirSync(path.join(root,'raw/sources')),[]);
  const run=cli(...args);
  assert.equal(run.status,0,run.stderr);
  const {raw,page,sha256}=JSON.parse(run.stdout);
  assert.equal(JSON.parse(fs.readFileSync(raw, 'utf8')).setup_id,'DEMO');
  const note=fs.readFileSync(page,'utf8');
  assert.match(note,/type: source/);
  assert.ok(note.includes(sha256)&&note.includes(path.basename(raw)));
  assert.notEqual(cli(...args).status,0);
  assert.equal(fs.readFileSync(page,'utf8'),note);
});

test('Optional skill is installable with resolved runtime',()=>{
  const [skill]=installSkills({workspace:temp(),tool:'codex',scope:'project',skills:['ai-sef-inspect']});
  assert.doesNotMatch(fs.readFileSync(path.join(skill.target,'SKILL.md'),'utf8'),/node scripts\//);
});

const org={setup_id:'DEMO',team:'QA Team',version:'1',task_family:'Test',risk_tier:2};
test('Classify declared and observed changes without exporting config secrets',()=>{
  const old=structuredClone(current);
  const config=old.extensions['org.awdf.description'].snapshot.files[1];
  config.content='model="private-value"\napproval_policy="always"';
  config.sha256='a'.repeat(64);
  const inspection=inspectSetup(current,old,{}, {current:org,previous:{...org,risk_tier:1}});
  const axis=(k: string)=>inspection.materiality.axes.find(a=>a.key===k);
  assert.equal(axis('model')!.status,'candidate');
  assert.equal(axis('control')!.priority,'risk_review');
  assert.equal(axis('risk_tier')!.status,'declared_change');
  assert.equal(axis('autonomy')!.status,'unknown');
  assert.doesNotMatch(JSON.stringify(inspection),/private-value/);
  assert.equal(dashboard([inspection,inspection]).setups.length,1);
  assert.throws(()=>inspectSetup(current,old,{}, {current:org,previous:{...org,team:'other'}}));
});
test('Install AI-SEF on all client paths and both scopes',()=>{
  for(const scope of ['user','project']) {
    const home=temp();
    const results=installSkills({workspace:home,home,tool:'all',scope,skills:['ai-sef-inspect']});
    assert.deepEqual(results.map(r=>path.relative(home,r.target).split(path.sep)[0]),['.agents','.claude',scope==='user'?'.copilot':'.github']);
    for(const r of results)assert.ok(fs.existsSync(path.join(r.target,'SKILL.md')));
  }
});
test('Real exit codes, agent evidence checks and comparable series only',()=>{
  const dir=temp(),ctx=path.join(dir,'org.json'),runFile=path.join(dir,'run.json');
  fs.writeFileSync(ctx,JSON.stringify({current:org}));
  const execute=(name: string,args:string[]=[],status=0)=>{
    const out=path.join(dir,name);
    const p=spawnSync(process.execPath,['scripts/ai-sef-benchmark.mts',file,'--context',ctx,'--task','test','--protocol','P1','--out',out,...args,'--',process.execPath,'-e','process.exit('+status+')'],{encoding:'utf8'});
    return {p,s:fs.existsSync(out)?JSON.parse(fs.readFileSync(out, 'utf8')):null};
  };
  const good=execute('pass'),bad=execute('fail',[],1);
  assert.equal(good.p.status,0,good.p.stderr);
  assert.equal(bad.p.status,1,bad.p.stderr);
  assert.equal(bad.s.exit_code,1);
  const next={...good.s,at:'2099-01-01T00:00:00Z',organization:{...org,version:'2'},id:'next',exit_code:1};
  const groups=summarize(dashboard([good.s,good.s,bad.s,next]).samples);
  assert.equal(groups.length,2);
  assert.equal(groups[0][1].delta_pp,-100);
  assert.equal(groups[0][1].tokens.mean,null);
  const start='2026-10-10T00:00:00Z';
  const base={...setupReference(current),objective:'Test',task:'Test',task_path:'.',tool_id:'codex',session_id:'s',run_id:'r',started_at:start,client_version:'fixture-only',prompt:'Test'};
  const events=['tool_result','turn_end'].map((type,i)=>({id:String(i),type,session_id:'s',tool_id:'codex',phase:'task',provenance:'native_hook',timestamp:new Date(Date.parse(start)+1000*i).toISOString()}));
  const run=createRunReport(current,base,events);
  fs.writeFileSync(runFile,JSON.stringify(run));
  assert.equal(execute('rejected',['--run',runFile]).s,null);
  fs.writeFileSync(runFile,JSON.stringify({...run,client_version:'1.0'}));
  const observed=execute('observed',['--run',runFile]);
  assert.equal(observed.p.status,0,observed.p.stderr);
  assert.equal(observed.s.task_ms,1000);
  assert.throws(()=>dashboard([observed.s,{...observed.s,id:'other'}]));
});

test('Graph history is scoped, ordered and respects explicit review provenance',()=>{
  const past=structuredClone(current);
  past.metadata.report_id='earlier';
  past.metadata.created_at='2025-01-01T00:00:00Z';
  const skill=past.components.find((c: Fields)=>c.kind==='skill');
  past.components=past.components.filter((c: Fields)=>c!==skill);
  assert.deepEqual(orderedHistory(current,[past]),[past,current]);
  assert.throws(()=>orderedHistory(current,[current]));
  assert.throws(()=>orderedHistory(past,[current]));
  assert.throws(()=>orderedHistory(current,[{...past,workspace:{name:'unrelated'}}]));
  const analysis=graphChanges(current,past);
  assert.equal(analysis.items.get(skill.id).change,'added');
  assert.equal(analysis.items.get(skill.id).status,'changed');
  const review={format:'atlas-review',report_id:current.metadata.report_id,
    snapshot_id:current.extensions['org.awdf.description'].snapshot.id,
    decisions:[{id:skill.id,status:'confirmed',reason:'Explicit review'}]};
  assert.equal(graphChanges(current,past,checkReview(current,review)).items.get(skill.id).status,'confirmed');
  assert.throws(()=>checkReview(current,{...review,snapshot_id:'wrong'}));
  const inspection=inspectSetup(current,null,{forbidden:[skill.path]});
  assert.equal(graphChanges(current,null,checkReview(current,inspection)).items.get(skill.id).status,'changed');
});
