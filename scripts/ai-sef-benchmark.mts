import type { Fields } from "../src/domain.ts";
import fs from 'node:fs';
import {parseArgs} from 'node:util';
import {randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {validateAwdfDocument} from './validate-awdf.mts';
import {validateRunReport} from '../src/runtime/report.ts';
import {identity,dashboard} from '../src/evaluator/governance.ts';
import {digest} from './lib/snapshot.mts';

const read=(file: string)=>JSON.parse(fs.readFileSync(file,'utf8'));
try {
  const args=process.argv.slice(2), split=args.indexOf('--');
  if(split<0||!args[split+1])throw Error('Indicare il comando di accettazione dopo --');
  const command=args.slice(split+1);
  const {values:v,positionals}=parseArgs({args:args.slice(0,split),allowPositionals:true,
    options:Object.fromEntries(['context','run','task','protocol','out','cost-eur','tokens','review-minutes'].map(k=>[k,{type:'string'}]))});
  if(positionals.length!==1||!v.context||!v.out||!v.task||!v.protocol||Object.values(v).some(x=>!x?.trim()))
    throw Error('Uso: report --context org.json --task ID --protocol ID --out file.json [--run run.json] -- comando argomenti');
  if(fs.existsSync(v.out))throw Error('Il file di output esiste già');
  const report=read(positionals[0]), errors=validateAwdfDocument(report);
  if(errors.length)throw Error(errors.join('\n'));
  const organization=identity(read(v.context).current);
  const sample:Fields={format:'ai-sef-benchmark',version:1,id:randomUUID(),organization,
    snapshot_id:report.extensions['org.awdf.description'].snapshot.id,report_id:report.metadata.report_id,
    mode:'acceptance',tool:'local',task:v.task,protocol:v.protocol,command_hash:digest(JSON.stringify(command)),
    at:new Date().toISOString(),test_ms:0,exit_code:0};
  for(const key of ['cost-eur','tokens','review-minutes'])if(key in v)sample[key.replace('-','_')]=Number(v[key]);
  if(v.run) {
    const run=validateRunReport(read(v.run),report);
    const native=run.events.filter(e=>e.provenance==='native_hook');
    const end=native.find(e=>['session_end','turn_end'].includes(e.type));
    if(run.status!=='completed'||!end||!native.some(e=>e.phase==='task'&&e.type==='tool_result')||
      /fixture|synthetic|mock/i.test(run.client_version))throw Error('Necessaria una run conclusa con eventi nativi di lavoro e chiusura');
    Object.assign(sample,{mode:'agent',run_id:run.run_id,tool:run.tool_id,client_version:run.client_version,
      prompt_hash:digest(run.prompt),task_ms:Date.parse(end.timestamp)-Date.parse(run.started_at),
      native_errors:native.filter(e=>e.type==='tool_result'&&e.success===false).length});
  }
  dashboard([sample]);
  const start=performance.now();
  const result=spawnSync(command[0],command.slice(1),{shell:false,stdio:['ignore',2,2],timeout:300000,windowsHide:true});
  if(result.error||result.signal||result.status==null)throw result.error||Error('Verifica interrotta');
  sample.test_ms=Math.round(performance.now()-start);
  sample.exit_code=result.status;
  dashboard([sample]);
  fs.writeFileSync(v.out,JSON.stringify(sample,null,2)+'\n',{flag:'wx'});
  console.log(JSON.stringify({file:v.out,exit_code:sample.exit_code,test_ms:sample.test_ms}));
  if(sample.exit_code!==0)process.exitCode=1;
} catch(cause) { const error = cause instanceof Error ? cause : new Error(String(cause)); console.error(error.message);process.exitCode=2;}
