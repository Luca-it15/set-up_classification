import type { Fields, Report } from "../domain.ts";
import {classifyChanges} from './governance.ts';
import {stableJson} from './snapshot.ts';
import {classifyDescription} from './static-classifier.ts';

const description = (report: Report) => report.extensions['org.awdf.description'];
const snapshot = (report: Report) => description(report).snapshot;
const fields = {
  tool:'channels', skill:'skills', knowledge_base:'knowledge_sources',
  mcp_server:'connectors', integration:'connectors', agent:'agents',
  model:'models', configuration:'configuration'
};

function inventory(report: Report): Fields[] {
  const sources = new Map<string,Fields>(description(report).instruction_sources.map(s => [s.path,s]));
  const files = new Map<string,Fields>(snapshot(report).files.map(f => [f.path,f]));
  const rows: Fields[] = report.components.map(c => {
    // A client may use its instruction document as its detection path.
    const source = c.kind==='document' ? sources.get(c.path) : undefined;
    const field = source ? 'instructions' : fields[c.kind as keyof typeof fields] || 'resources';
    return {field, kind:c.kind, name:c.name, path:c.path, subtype:c.subtype,
      status:c.usage_status, tools:source?.applicable_tool_ids.slice().sort(),
      id:c.id};
  });
  const paths = new Set(rows.map(r => r.path));
  const instructionPaths = new Set(rows.filter(r=>r.field==='instructions').map(r=>r.path));
  for (const [path,source] of sources) if (!instructionPaths.has(path)) {
    rows.push({field:'instructions',kind:'instruction',name:path,path,tools:source.applicable_tool_ids.slice().sort()});
  }
  for (const path of files.keys()) if (!paths.has(path) && !sources.has(path)) {
    rows.push({field:'resources',kind:'file',name:path,path});
  }
  return rows.map(row => {
    const file = files.get(row.path);
    return {...row,sha256:file?.sha256,truncated:file?.truncated};
  });
}

function compare(before: Fields[],after: Fields[]) {
  const changes = [];
  function index(rows: Fields[]) {
    const groups = new Map();
    for (const {id,...row} of rows) {
      const key = JSON.stringify([row.kind,row.path,row.name]);
      if (!groups.has(key)) groups.set(key,[]);
      groups.get(key).push(row);
    }
    return groups;
  }
  const a = index(before), b = index(after);
  for (const key of new Set([...a.keys(),...b.keys()])) {
    const prev = a.get(key), next = b.get(key);
    const signature = (rows: Fields[]) => rows?.map(stableJson).sort().join('\n');
    if (signature(prev) !== signature(next)) {
      changes.push({change:!prev?'added':!next?'removed':'modified',before:prev,after:next});
    }
  }
  return changes;
}

function reference(report: Report) {
  return {report_id:report.metadata.report_id, snapshot_id:snapshot(report).id,
    created_at:report.metadata.created_at,workspace:report.workspace.name,
    task_path:snapshot(report).context.task_path};
}

function scope(report: Report) {
  return stableJson([report.workspace.name,report.scope.authorized_folders,
    [...report.scope.excluded].sort(),report.metadata.analysis_level,snapshot(report).context.task_path]);
}

export function inspectSetup(report: Report,previous:Report|null=null,policy:Record<string,string[]>={},context:Fields|null=null) {
  if (previous && scope(previous)!==scope(report)) throw Error('Workspace, radici, esclusioni, livello o percorso del task diversi.');
  if (previous && Date.parse(previous.metadata.created_at)>Date.parse(report.metadata.created_at)) throw Error('La versione precedente è più recente del report attivo.');
  if (!policy || typeof policy!=='object' || Array.isArray(policy) || Object.keys(policy).some(k=>!['required','forbidden'].includes(k) || !Array.isArray(policy[k]))) throw Error('Policy non valida');
  const rows = inventory(report);
  const changes = previous ? compare(inventory(previous),rows) : null;
  const checks = [];
  for (const key of ['required','forbidden']) {
    const paths = policy[key] ?? [];
    if (!Array.isArray(paths) || paths.some(p=>typeof p!=='string'||!p.trim())) throw Error('Elenco percorsi non valido');
    for (const path of paths) {
      const found = rows.some(r=>r.path===path);
      checks.push({rule:key,path,found,review:key==='required'?!found:found});
    }
  }
  const {summary,outcomes} = classifyDescription(report);
  return {format:'ai-sef-inspection',version:1,current:reference(report),
    materiality:classifyChanges(changes,context,[...rows,...(previous?inventory(previous):[])],previous?snapshot(previous).files:[],snapshot(report).files),
    previous:previous && reference(previous),changes,checks,
    snapshot_changed:previous ? snapshot(previous).id!==snapshot(report).id : null,
    manifest:rows,static_checks:{summary,results:outcomes.map(({rule_id,outcome})=>({rule_id,outcome}))},
    unverified:report.unverified_items.length,
    limits:['Inventario statico e hash dei file acquisiti. Relazioni e contenuti non acquisiti richiedono verifica separata.',
      'Un percorso assente può essere fuori copertura. Una risorsa rilevata non dimostra uso o autorizzazione.',
      'Confermare identità del progetto, team, famiglia di task, periodo, versione, owner e rischio.',
      'Verificare modello e provider, permessi effettivi, autonomia, controlli umani e impatto sul lavoro.']};
}

export function sourceNote(result: Fields,setup: string,date=new Date().toISOString().slice(0,10)) {
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(setup)) throw Error('Setup ID non valido');
  const {current,previous,manifest,changes,limits,static_checks,checks}=result;
  const literal = (value: string) => String(value).replace(/[\r\n`]/g,' ').replace(/[<>]/g,'');
  const label = (row: Fields) => '`'+literal(row.field+' · '+row.name+' · '+(row.path||'—'))+'`';
  return ['---','type: source','title: AWDF '+setup+' '+current.snapshot_id.slice(0,12),
    'description: Inventario tecnico per la Setup Review AI-SEF','status: active','created: '+date,'updated: '+date,'---','',
    '# Setup Review · '+setup,'','Atlas AWDF · '+literal(current.created_at),
    'Report `'+literal(current.report_id)+'` · snapshot `'+current.snapshot_id+'`',
    previous?'Precedente `'+previous.snapshot_id+'` · '+literal(previous.created_at):'Prima osservazione, confronto non disponibile.',
    '','## Q1 · Manifest tecnico',...manifest.map((r: Fields)=>'- '+label(r)),
    '','## Q2 · Differenze da valutare',
    ...(changes?.length?changes.map((c: Fields)=>'- '+c.change+' '+label((c.after||c.before)[0])):
      [previous?'Nessuna differenza negli elementi confrontati.':'Manca una versione precedente.']),
    ...(result.snapshot_changed?['Lo snapshot è cambiato. Verificare anche contesto e relazioni.']:[]),
    '','## Materialità · conferma richiesta',...result.materiality.axes.map((a: Fields)=>'- '+a.label+' · '+a.status+' · '+a.evidence.length),
    'Altre differenze da esaminare · '+result.materiality.other.length,
    '','## Controlli statici',...static_checks.results.map((r: Fields)=>'- '+r.rule_id+' · '+r.outcome),
    ...checks.map((c: Fields)=>'- '+c.rule+' `'+literal(c.path)+'` · '+(c.review?'da verificare':'riscontro atteso')),
    '','## Limiti e conferme',...limits.map((s: Fields)=>'- '+s),''].join('\n');
}
