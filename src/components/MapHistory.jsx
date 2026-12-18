import {useState} from 'react';
import {validateAwdfAsync} from '../utils/appUtils.js';
import {orderedHistory,checkReview,changeLabels,states} from '../utils/graphHistory.js';

export function MapHistory({versions,index,select,extend,review,update,analysis,governance}) {
  const [error,setError]=useState(''),[busy,setBusy]=useState(false);
  async function load(e,isReview) {
    const files=[...e.target.files];
    e.target.value='';
    if(!files.length)return;
    setBusy(true);
    try {
      const values=await Promise.all(files.map(async file=>JSON.parse(await file.text())));
      if(isReview)update(checkReview(versions[index],values[0]));
      else extend(orderedHistory(versions.at(-1),[...versions.slice(0,-1),...await Promise.all(values.map(validateAwdfAsync))]));
      setError('');
    } catch(err){setError(err.message);}
    finally{setBusy(false);}
  }
  return <div className="map-history">
    <div className="map-dates">
      <label>Snapshot <select disabled={busy} value={index} onChange={e=>select(Number(e.target.value))}>
        {versions.map((r,i)=><option key={r.metadata.report_id} value={i}>{i+1} · {new Date(r.metadata.created_at).toLocaleString('it-IT')}</option>)}
      </select></label>
      {versions.length>1&&<input type="range" min="0" max={versions.length-1} aria-label="Scorri cronologia" disabled={busy} value={index} onChange={e=>select(Number(e.target.value))}/>}
      <label className="map-file">+ Snapshot<input type="file" multiple accept=".awdf,.json" disabled={busy} onChange={e=>load(e,false)}/></label>
      {governance&&<label className="map-file">+ Review AI-SEF<input type="file" accept=".json" disabled={busy} onChange={e=>load(e,true)}/></label>}
      {review&&<button disabled={busy} onClick={()=>update(null)}>Rimuovi review</button>}
      {index>0&&<details><summary>{analysis.changes.length} differenze da #{index}</summary>
        {analysis.changes.map((c,i)=>{const row=(c.after||c.before)[0];return <p key={i}><b>{changeLabels[c.change]}</b> · {row.name} · {row.path}</p>;})}
      </details>}
    </div>
    {governance&&<div className="map-statuses">{Object.values(states).map(([name,color])=><span key={name}><i style={{background:color}}/>{name}</span>)}</div>}
    {review&&<p role="status">Review caricata · {review.decisions.length} decisioni · {analysis.flagged.size} percorsi da verificare {Array.from(analysis.flagged).join(', ')}</p>}
    {error&&<p role="alert">{error}</p>}
  </div>;
}
