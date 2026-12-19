import type { Fields } from "../src/domain.ts";
import fs from 'node:fs';
import path from 'node:path';
import {parseArgs} from 'node:util';
import {createHash} from 'node:crypto';
import {validateAwdfDocument} from './validate-awdf.mts';
import {inspectSetup,sourceNote} from '../src/evaluator/aiSef.ts';

function readReport(file: string) {
  const report=JSON.parse(fs.readFileSync(file,'utf8'));
  const errors=validateAwdfDocument(report);
  if(errors.length) throw Error(errors.join('\n'));
  return report;
}

// Publish a technical source only. The AI-SEF skill maintains governance records.
function register(root: string,setup: string,result: Fields) {
  const base=fs.realpathSync(root);
  for(const entry of ['AGENTS_WIKI.md','index.md','raw','raw/sources','wiki','wiki/sources']) {
    const target=path.join(base,entry);
    const stat=fs.lstatSync(target);
    if(stat.isSymbolicLink() || !(entry.endsWith('.md')?stat.isFile():stat.isDirectory()))
      throw Error('Registro AI-SEF non valido: '+entry);
  }
  const note=sourceNote(result,setup);
  const data=JSON.stringify({...result,setup_id:setup},null,2)+'\n';
  const digest=createHash('sha256').update(data).digest('hex');
  const name='awdf-'+setup+'-'+digest.slice(0,20);
  const raw=path.join(base,'raw/sources',name+'.json');
  const page=path.join(base,'wiki/sources',name+'.md');
  const body=note+'\n[Ispezione Atlas](../../raw/sources/'+name+'.json) · SHA-256 `'+digest+'`\n';
  if(fs.existsSync(page)) throw Error('Fonte già presente: '+page);
  fs.writeFileSync(raw,data,{flag:'wx'});
  try { fs.writeFileSync(page,body,{flag:'wx'}); }
  catch(error) { fs.unlinkSync(raw); throw error; }
  return {raw,page,sha256:digest};
}

try {
  const {values,positionals}=parseArgs({allowPositionals:true,options:{
    context:{type:'string'},previous:{type:'string'},policy:{type:'string'},'wiki-root':{type:'string'},'setup-id':{type:'string'}
  }});
  if(positionals.length!==1 || ('wiki-root' in values)!==('setup-id' in values) ||
    Object.values(values).some(v=>!v.trim())) throw Error('Uso: ai-sef-inspect <report> [--previous <report>] [--context org.json] [--policy <json>] [--wiki-root <registro> --setup-id <id>]');
  const result=inspectSetup(readReport(positionals[0]),values.previous?readReport(values.previous):null,
    values.policy?JSON.parse(fs.readFileSync(values.policy,'utf8')):{},values.context?JSON.parse(fs.readFileSync(values.context,'utf8')):null);
  if(values['setup-id'] && result.materiality.current && values['setup-id']!==result.materiality.current.setup_id)throw Error('Setup ID discordante');
  console.log(JSON.stringify(values['wiki-root']?register(values['wiki-root'],values['setup-id']!,result):result,null,2));
} catch(cause) { const error = cause instanceof Error ? cause : new Error(String(cause));  console.error(error.message);process.exitCode=1; }
