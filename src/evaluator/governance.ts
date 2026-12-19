import type { Fields } from "../domain.ts";
import {stableJson} from './snapshot.ts';

export const dimensions={
  model:'Modello o provider',agent:'Agente',skill:'Skill',knowledge:'Fonte di conoscenza',
  instruction:'Istruzione primaria',permission:'Permessi',autonomy:'Autonomia',
  control:'Controllo umano',task_family:'Famiglia di task',risk_tier:'Livello di rischio'
};
const fields={models:'model',agents:'agent',skills:'skill',knowledge_sources:'knowledge',instructions:'instruction'};
const required=['setup_id','team','task_family','version'];
const validText=(v: unknown)=>typeof v==='string' && v.trim()===v && v.length>0 && v.length<=160 && !/[\r\n]/.test(v);
export function identity(value: Fields) {
  if(!value || !required.every(k=>validText(value[k])) || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(value.setup_id))
    throw Error('Servono setup_id, team, task_family e version validi.');
  if(value.risk_tier!==undefined && ![1,2,3].includes(value.risk_tier))throw Error('Livello di rischio atteso da 1 a 3.');
  const keys=[...required,...Object.keys(dimensions),'owner','next_review'];
  for(const key of keys)if(key!=='risk_tier' && value[key]!==undefined && !validText(value[key]))throw Error('Campo non valido · '+key);
  if(value.next_review && (!/^\d{4}-\d{2}-\d{2}$/.test(value.next_review)||!Number.isFinite(Date.parse(value.next_review))||new Date(value.next_review).toISOString().slice(0,10)!==value.next_review))throw Error('Data review non valida');
  return Object.fromEntries([...new Set(keys)].filter(k=>value[k]!==undefined).map(k=>[k,value[k]]));
}

// Compare only explicit settings. Never include their values in the evidence export.
function settings(files: { path: string; content: string }[]) {
  const keys={model:'model',model_provider:'model',provider:'model',agent:'agent',
    sandbox_mode:'permission',permissions:'permission',allowedTools:'permission',
    approval_policy:'control',defaultMode:'control',autonomy:'autonomy'};
  return new Map(files.map(f=>{
    const groups=new Map<string, string[]>();
    function add(k: string,v: unknown) {
      if(!Object.hasOwn(keys,k))return;
      const axis=keys[k as keyof typeof keys];
      groups.set(axis,[...(groups.get(axis)||[]),stableJson(v)]);
    }
    if(f.path.endsWith('.toml')) {
      for(const line of f.content.split('\n')) {
        const match=line.match(/^\s*([\w]+)\s*=\s*(.+)$/);
        if(match)add(match[1],match[2].trim());
      }
    } else if(f.path.endsWith('.json')) {
      try {
        const data=JSON.parse(f.content);
        for(const [k,v] of Object.entries(data))add(k,v);
        if(data.permissions?.defaultMode)add('defaultMode',data.permissions.defaultMode);
      } catch { /* Partial content remains unclassified. */ }
    }
    return [f.path,groups];
  }));
}

export function classifyChanges(changes: Fields[]|null,context: Fields|null,rows: Fields[],before: {path:string;content:string}[],after: {path:string;content:string}[]) {
  const configPaths=new Set((changes||[]).flatMap(c=>c.after||c.before).filter(r=>r.field==='configuration').map(r=>r.path));
  const select=(files: {path:string;content:string}[])=>settings(files.filter(f=>configPaths.has(f.path)));
  const oldSettings=select(before),newSettings=select(after);
  const current=context?identity(context.current):null;
  const previous=context?.previous?identity(context.previous):null;
  if(previous && (!current||!changes || previous.setup_id!==current.setup_id || previous.team!==current.team))
    throw Error('Il confronto richiede due report dello stesso setup e team.');
  const hits=new Map<string,number[]>(Object.keys(dimensions).map(key=>[key,[]]));
  const other=[];
  for(const [index,c] of (changes||[]).entries()) {
    const row=(c.after||c.before)[0];
    const path=row.path||'';
    const category=fields[row.field as keyof typeof fields] ||
      (rows.some(r=>r.field==='knowledge_sources' && r.path && path.startsWith(r.path+'/'))?'knowledge':
       /permission|execution_policy|execpolicy/i.test(row.subtype||'')?'permission':null);
    const categories=new Set(category?[category]:[]);
    if(row.field==='configuration') {
      const a=oldSettings.get(path),b=newSettings.get(path);
      for(const key of hits.keys())if(stableJson(a?.get(key))!==stableJson(b?.get(key)))categories.add(key);
    }
    for(const key of categories)hits.get(key)?.push(index);
    if(!categories.size)other.push(index);
  }
  const axes=Object.entries(dimensions).map(([key,label])=>{
    const evidence=hits.get(key)??[];
    const declared=previous?.[key]!=null && current?.[key]!=null;
    const changed=declared && previous[key]!==current[key];
    const status=changed?'declared_change':evidence.length?'candidate':declared?'declared_same':'unknown';
    return {key,label,status,evidence,priority:status==='unknown'||status==='declared_same'?null:
      ['permission','autonomy','control','risk_tier'].includes(key)?'risk_review':'setup_review'};
  });
  return {current,previous,axes,other};
}

const hash=(v: unknown)=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const time=(v: string)=>validText(v)&&Number.isFinite(Date.parse(v));
const groupKey=(v: Fields,keys: string[])=>JSON.stringify(keys.map(k=>v[k]));
export function dashboard(records: Fields[]) {
  const inspections=new Map(), samples=new Map(), runs=new Map();
  for(const r of records) {
    if(r?.version!==1)throw Error('Versione documento non supportata');
    if(r.format==='ai-sef-inspection') {
      const org=identity(r.materiality?.current);
      if(!hash(r.current?.snapshot_id)||!time(r.current.created_at)||!Array.isArray(r.checks)||
        !Array.isArray(r.materiality.axes)||!Array.isArray(r.materiality.other)||
        r.materiality.axes.length!==Object.keys(dimensions).length||
        r.materiality.axes.some((axis: Fields,i: number)=>axis.key!==Object.keys(dimensions)[i]||
          !['declared_change','candidate','declared_same','unknown'].includes(axis.status))||
        r.checks.some(c=>typeof c.review!=='boolean'))throw Error('Ispezione non valida');
      const key=groupKey(org,['team','setup_id','task_family']);
      const prev=inspections.get(key);
      const item={...org,date:r.current.created_at,snapshot:r.current.snapshot_id,
        candidates:r.materiality.axes.filter((a: Fields)=>['declared_change','candidate'].includes(a.status)).length,
        unknown:r.materiality.axes.filter((a: Fields)=>a.status==='unknown').length,
        other:r.materiality.other.length,alerts:r.checks.filter(c=>c.review).length};
      if(prev && Date.parse(item.date)===Date.parse(prev.date)&&stableJson(item)!==stableJson(prev))
        throw Error('Ispezioni discordanti per la stessa data');
      if(!prev||Date.parse(item.date)>Date.parse(prev.date))inspections.set(key,item);
    } else if(r.format==='ai-sef-benchmark') {
      const org=identity(r.organization);
      if(![r.id,r.task,r.protocol,r.tool].every(validText)||!validText(r.report_id)||!hash(r.snapshot_id)||!hash(r.command_hash)||
        !time(r.at)||!Number.isInteger(r.exit_code)||r.exit_code<0||!Number.isFinite(r.test_ms)||r.test_ms<0||
        !['acceptance','agent'].includes(r.mode)||
        (r.mode==='agent'&&(!validText(r.run_id)||!Number.isFinite(r.task_ms)||r.task_ms<0||!hash(r.prompt_hash)))||
        (r.mode==='acceptance'&&(r.task_ms!=null||r.run_id!=null||r.prompt_hash!=null||r.tool!=='local'))||
        (r.tokens!=null&&!Number.isSafeInteger(r.tokens))||
        ['cost_eur','review_minutes','tokens'].some(k=>r[k]!=null&&(!Number.isFinite(r[k])||r[k]<0)))
        throw Error('Benchmark non valido');
      if(samples.has(r.id)&&stableJson(samples.get(r.id))!==stableJson(r))throw Error('ID benchmark duplicato');
      if(r.run_id && runs.has(r.run_id)&&runs.get(r.run_id)!==r.id)throw Error('Run già misurata');
      if(r.run_id)runs.set(r.run_id,r.id);
      samples.set(r.id,{...r,organization:org});
    } else throw Error('Seleziona ispezioni AI-SEF o benchmark.');
  }
  return {setups:[...inspections.values()],samples:[...samples.values()]};
}

export function summarize(samples: Fields[]) {
  const groups=new Map();
  for(const s of samples) {
    const key=groupKey(s.organization,['team','setup_id','task_family'])+
      groupKey(s,['mode','tool','task','protocol','command_hash','prompt_hash']);
    if(!groups.has(key))groups.set(key,new Map());
    const versions=groups.get(key);
    const id=JSON.stringify([s.organization.version,s.snapshot_id]);
    if(!versions.has(id))versions.set(id,[]);
    versions.get(id).push(s);
  }
  return [...groups.values()].map(versions=>{
    const rows=[...versions.values()].map(list=>{
      const first=list[0];
      const avg=(k: string)=>{
        const values=list.map((s: Fields)=>s[k]).filter(Number.isFinite);
        return {n:values.length,mean:values.length?values.reduce((a: number,b: number)=>a+b,0)/values.length:null};
      };
      const passed=list.filter((s: Fields)=>s.exit_code===0).length;
      return {...first.organization,snapshot:first.snapshot_id,mode:first.mode,task:first.task,tool:first.tool,
        protocol:first.protocol,command_hash:first.command_hash,prompt_hash:first.prompt_hash,
        start:Math.min(...list.map((s: Fields)=>Date.parse(s.at))),n:list.length,passed,rate:100*passed/list.length,
        task_ms:avg('task_ms'),test_ms:avg('test_ms'),cost_eur:avg('cost_eur'),tokens:avg('tokens'),review_minutes:avg('review_minutes')};
    }).sort((a,b)=>a.start-b.start);
    return rows.map((row,i)=>({...row,delta_pp:i&&row.start>rows[0].start?row.rate-rows[0].rate:null}));
  });
}
