import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {inspectSetup,sourceNote} from '../src/evaluator/aiSef.js';
import {installSkills} from './install-skill.mjs';

const file='examples/codex-workspace.ai-setup.json';
const current=JSON.parse(fs.readFileSync(file));
const cli=(...args)=>spawnSync(process.execPath,['scripts/ai-sef-inspect.mjs',...args],{encoding:'utf8'});
fs.mkdirSync('.tmp-evidence-checks',{recursive:true});
const temp=()=>fs.mkdtempSync(path.resolve('.tmp-evidence-checks/sef-'));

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
  assert.deepEqual(inspectSetup(current,old).changes.map(c=>c.change).sort(),['added','modified','removed']);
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
  assert.equal(JSON.parse(fs.readFileSync(raw)).setup_id,'DEMO');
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
