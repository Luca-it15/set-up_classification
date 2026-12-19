import type { Fields } from "../src/domain.ts";
import assert from 'node:assert/strict';
import { analyzeInstructionLinks, inspectInstructionReferences, setupResourceReferences, filesystemPath } from './lib/instruction-links.mts';
const file = (relative: string) => ({ relative });
const artifact = (path: string, text: string, tools = ['codex']) => ({ path, file: { relative:path, text }, category:'behavior_contract', readable:true, syntaxStatus:'valid', recognizedToolIds:tools, recognizedBy:[] });
const scan = (text: string, extra = {}) => analyzeInstructionLinks({ artifacts:[artifact('AGENTS.md',text)], targets:[{id:'kb',path:'llm-wiki'}], toolIds:['codex'], readText:(f: Fields)=>f.text, ...extra });
assert.deepEqual(scan('Use `llm-wiki/` before answering.').records[0].conditions, [{ type: 'task_kind', value: 'answer' }]);
assert.deepEqual(scan('Documentation questions must use `llm-wiki/`.').records[0].conditions, [{ type: 'task_kind', value: 'documentation_query' }]);
assert.deepEqual(scan('Search `llm-wiki/` when you need domain information.').records[0].conditions, [{ type: 'task_kind', value: 'domain_information' }]);
assert.equal(scan('Consult llm-wiki.').bindings.length,1,'An explicit unquoted repository path in an imperative is a binding');
const scopedWiki = scan('Per richieste del tipo \"nella wiki\" o equivalenti:\n- usare direttamente `./llm-wiki/` come fonte primaria\n- non usare server MCP\n');
assert.deepEqual(scopedWiki.records[0].conditions, [{ type: 'task_kind', value: 'documentation_query' }]);
assert.equal(scan('Consult llm-wiki/wiki/index.md.').bindings.length,1,'A bare path inside the wiki binds its collection');
assert.equal(scan('The llm-wiki folder exists.').bindings.length,0,'A bare mention is not a binding');
assert.equal(scan('Never consult llm-wiki.').bindings.length,0,'A negative instruction is not a binding');
assert.equal(scan('Use `llm-wiki/` if relevant.').bindings.length,0,'An unknown condition cannot become an unconditional binding');
for (const text of ['There is a `llm-wiki/`.', 'Do not use `llm-wiki/`.', 'Use `llm-wiki/` unless irrelevant.', 'Example: Use `llm-wiki/`.', '```\nUse `llm-wiki/`.\n```', 'You may consult `llm-wiki/`.', '# Examples\nUse `llm-wiki/`.', 'Use `llm-wiki/`.\nNever use `llm-wiki/`.']) {
  assert.equal(scan(text).bindings.length,0,text);
  assert.equal(scan(text).gaps.length,1);
}
assert.equal(scan('Use `llm-wiki/`.',{toolIds:['claude_code']}).bindings.length,0);
assert.equal(scan('Use `llm-wiki/`.',{artifacts:[{...artifact('AGENTS.md','Use `llm-wiki/`.'),activation:'shadowed_by_override'}]}).bindings.length,0);
assert.equal(scan('',{artifacts:[artifact('frontend/AGENTS.md','Use `../llm-wiki/`.')], taskPath:'backend/a.js'}).bindings.length,0);
assert.equal(scan('',{artifacts:[artifact('frontend/AGENTS.md','Use `../llm-wiki/`.')], taskPath:'frontend/a.js'}).bindings.length,1);
assert.equal(scan('',{incomplete:true}).gaps[0].status,'insufficient_evidence');
const files = [{relative:'AGENTS.md',text:'Follow [Policy](policy.md)\n[Missing](missing.md)\n@../outside.md'}, {relative:'policy.md',text:'Follow [Cycle](AGENTS.md)'}];
const refs = inspectInstructionReferences({artifacts:[artifact('AGENTS.md','')].map(a=>({...a,file:files[0]})),files,readText:(f: Fields)=>f.text});
assert.ok(refs.issues.some(issue=>issue.code==='instruction_reference_cycle'));
assert.ok(refs.issues.some(issue=>issue.code==='instruction_reference_missing'));
assert.ok(refs.issues.some(issue=>issue.code==='instruction_reference_outside_scope'));
console.log('Instruction binding / scope / references tests passed.');

// A 143k-path inventory is indexed once; scanning does not iterate its members.
const largeIndex = new Set(Array.from({length:143000}, (_,i)=>'unused/'+i));
largeIndex.add('references');
largeIndex[Symbol.iterator] = () => { throw Error('Inventory was iterated during matching'); };
assert.equal(setupResourceReferences('Read references/topic.md.', largeIndex)[0].operational, true);
assert.deepEqual(setupResourceReferences('Useful examples and visual references.', largeIndex), []);
for (const prefix of ['./', '../', '../../']) {
  const sourceDirectory = prefix === './' ? 'a' : prefix === '../' ? 'a/b' : 'a/b/c';
  assert.equal(setupResourceReferences('Read '+prefix+'references/topic.md.', new Set(['a/references']), {sourceDirectory})[0].value, prefix+'references/topic.md');
}
assert.equal(scan('Consult ../llm-wiki/wiki/index.md.', {artifacts:[artifact('nested/AGENTS.md','Consult ../llm-wiki/wiki/index.md.')],taskPath:'nested/x'}).bindings.length, 1);
let reads=0;
assert.deepEqual(analyzeInstructionLinks({artifacts:[], targets:[], toolIds:['codex'], readText:()=>{reads++;return ''}}).records, []);
assert.equal(reads,0);
for (const command of ['rtk git add . && rtk git commit -m "msg"','git add .','uv run scripts/test.py','custom-cli ./path','cmd --foo ./file','x=./file','foo.bar()','echo ./path | cat','a / b','https://example.com/x']) assert.equal(filesystemPath(command), false, command);
for (const filename of ['Wiki Topic Routing.md','./My Folder/topic.md','../../guide.md','references/topic.md']) assert.equal(filesystemPath(filename),true,filename);
assert.equal(setupResourceReferences('Read `Wiki Topic Routing.md`.')[0].value,'Wiki Topic Routing.md');
assert.deepEqual(setupResourceReferences('Run `rtk git add . && rtk git commit -m "msg"`.'), []);
assert.ok(setupResourceReferences('Read `references/`. '+ 'text '.repeat(500))[0].excerpt.length <= 240);

assert.deepEqual(setupResourceReferences('Use the catalog to select maintained pages.', new Set(['a','a/b']), {sourceDirectory:'a/b'}), [], 'Source ancestors must not turn ordinary directive words into paths');
const deepest=scan('Read `llm-wiki/nested/topic.md`.',{targets:[{id:'outer',path:'llm-wiki'},{id:'inner',path:'llm-wiki/nested'},{id:'copy',path:'llm-wiki/nested'}]});
assert.deepEqual(deepest.bindings.map(binding=>binding.target_id),['inner','copy']);
assert.equal(scan('Read `..\\llm-wiki\\topic.md`.',{artifacts:[artifact('nested/AGENTS.md','Read `..\\llm-wiki\\topic.md`.')],taskPath:'nested/app.js'}).bindings.length,1);
