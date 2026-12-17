import {useMemo,useState} from 'react';
import {inspectSetup,sourceNote} from '../evaluator/aiSef.js';
import {download,validateAwdfAsync} from '../utils/appUtils.js';
import {saveText} from '../utils/download.js';
import {statusLabel} from './ContentControls.jsx';

const statuses={candidate:'Da confermare',declared_change:'Variazione dichiarata',declared_same:'Invariato secondo il team',unknown:'Non determinabile'};
const labels={added:'Aggiunto',removed:'Rimosso',modified:'Modificato'};
export function AiSefPage({report,active}) {
  const [previous,setPrevious]=useState(null);
  const [context,setContext]=useState(null);
  const [policy,setPolicy]=useState({});
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const [setup,setSetup]=useState('');
  const result=useMemo(()=>active?inspectSetup(report,previous,policy,context):null,[active,report,previous,policy,context]);
  if(!active)return null;
  async function load(event,isPolicy) {
    const file=event.target.files[0];
    event.target.value='';
    if(!file)return;
    setBusy(true);
    try {
      const value=JSON.parse(await file.text());
      if(isPolicy==='context') {
        if(!value?.current)throw Error('Manca il contesto corrente');
        inspectSetup(report,previous,policy,value);
        setContext(value);setSetup(value.current.setup_id);
      } else if(isPolicy) {
        inspectSetup(report,previous,value,context);
        setPolicy(value);
      } else {
        const candidate=await validateAwdfAsync(value);
        inspectSetup(report,candidate,policy,context);
        setPrevious(candidate);
      }
      setError('');
    } catch(e) {setError(e.message);}
    finally {setBusy(false);}
  }
  return <section className="evaluation-page sef-page">
    <header className="evaluation-hero"><div>
      <p className="eyebrow">AI-SEF · Setup Review</p>
      <h1>Evidenze tecniche</h1>
      <p>{result.current.workspace} · {result.current.created_at}</p>
      <p>{result.manifest.length} elementi · {result.unverified} aspetti non verificati</p>
    </div></header>
    <div className="rule-list">
      <section className="rule-card">
        <h2>Cambiamenti da valutare</h2>
        <label>Report precedente <input type="file" accept=".awdf,.json" disabled={busy} onChange={e=>load(e,false)}/></label>
        {previous?<><p>Confronto con {result.previous.created_at} · {result.changes.length} differenze</p>
          <button disabled={busy} onClick={()=>{setPrevious(null);if(context)setContext({current:context.current});}}>Rimuovi confronto</button>
          {result.changes.map((c,i)=>{const r=(c.after||c.before)[0];return <p key={i}><strong>#{i+1} · {labels[c.change]}</strong> · {r.name} · {r.path}</p>;})}
          {result.snapshot_changed&&<p>Lo snapshot è cambiato. Controlla anche il contesto e le relazioni.</p>}
        </>:<p>Carica una scansione precedente dello stesso progetto e della stessa famiglia di task.</p>}
        {error&&<p role="alert">Importazione rifiutata. {error}</p>}
      </section>
      <section className="rule-card">
        <h2>Materialità delle modifiche</h2>
        <div className="sef-actions">
          <label>Contesto del team <input disabled={busy} type="file" accept=".json" onChange={e=>load(e,'context')}/></label>
          <button onClick={()=>download({current:{setup_id:'TEAM-BUGFIX',team:'Team',task_family:'Bugfix',version:'1.0'}},'contesto.json')}>Modello JSON</button>
          {context&&<button disabled={busy} onClick={()=>{setContext(null);setSetup('');}}>Rimuovi contesto</button>}
        </div>
        {context?<p>{context.current.team} · {setup} · {context.current.task_family} · {context.current.version}</p>:<p>Per la dashboard compila il modello e caricalo prima di esportare il JSON. Se contiene anche previous, carica prima il report precedente.</p>}
        <div className="sef-scroll"><table><thead><tr><th>Dimensione</th><th>Esito</th><th>Differenze</th><th>Azione suggerita</th></tr></thead>
          <tbody>{result.materiality.axes.map(a=><tr key={a.key}><td>{a.label}</td><td>{statuses[a.status]}</td><td>{a.evidence.map(n=>'#'+(n+1)).join(', ')||'—'}</td>
            <td>{a.priority==='risk_review'?'Riesaminare il rischio':a.priority?'Verificare la versione':'—'}</td></tr>)}</tbody></table></div>
        {!!result.materiality.other.length&&<p>Da classificare manualmente · {result.materiality.other.map(n=>'#'+(n+1)).join(', ')}</p>}
      </section>
      <details className="rule-card"><summary>Manifest tecnico · {result.manifest.length}</summary>
        {result.manifest.map((r,i)=><p key={i}><strong>{r.field}</strong> · {r.name} · {r.path}</p>)}
      </details>
      <section className="rule-card"><h2>Controlli</h2>
        {result.static_checks.results.map(r=><p key={r.rule_id}>{r.rule_id} · {statusLabel(r.outcome)}</p>)}
        <label>Regole sui percorsi <input type="file" accept=".json" disabled={busy} onChange={e=>load(e,true)}/></label>
        <p>Formato JSON · <code>{'{"required":["AGENTS.md"],"forbidden":[]}'}</code></p>
        {result.checks.map((c,i)=><p key={i}>{c.rule} · {c.path} · {c.review?'Da verificare':'Riscontro atteso'}</p>)}
        {result.checks.length>0&&<button disabled={busy} onClick={()=>setPolicy({})}>Rimuovi regole</button>}
      </section>
      <section className="rule-card"><h2>Prepara la review</h2>
        {result.limits.map(l=><p key={l}>{l}</p>)}
        <p>Gli export includono nomi e percorsi. Verifica che siano condivisibili.</p>
        <div className="header-actions">
          <button disabled={busy} onClick={()=>download(result,'ai-sef-inspection.json')}>Esporta JSON</button>
          <label>Setup ID <input readOnly={!!context} value={setup} placeholder="TEAM-BUGFIX" onChange={e=>setSetup(e.target.value)}/></label>
          <button disabled={busy||!/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(setup)} onClick={()=>saveText(sourceNote(result,setup),'awdf-'+setup+'.md')}>Scarica nota Markdown</button>
        </div>
      </section>
    </div>
  </section>;
}
