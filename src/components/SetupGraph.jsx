import { useEffect, useMemo, useRef, useState } from 'react';
import { BaseEdge, ReactFlow, Background, Controls, Handle, Position, MarkerType } from '@xyflow/react';
import { siAnthropic, siGithubcopilot } from 'simple-icons';
import '@xyflow/react/dist/style.css';
import '../graph.css';
import '../map-theme.css';
import { t, getLocale } from '../i18n/index.js';
import { SearchField, Pagination } from './ContentControls.jsx';
import { buildGraphModel, projectGroupEdges, toolScope } from '../utils/graphModel.js';
import {MapHistory} from './MapHistory.jsx';
import {graphChanges,states,changeLabels} from '../utils/graphHistory.js';
import {nodeSize,ecosystem,layered,radialPath} from '../utils/mapLayout.js';
import {categoryFor} from '../utils/appUtils.js';
import { componentColor } from '../utils/paletteColors.js';
import { relationKind } from '../evaluator/contracts.js';
import { ContractPanel, RelationshipPanel, RELATION_LABELS } from './ContractPanel.jsx';

const PAGE_SIZE = 12;
const nodeTypes = { resource: ResourceNode };
const patterns = { configured: '8 5', available: '2 5', observed: '12 3 2 3', structural: '3 3' };
function useViewport() {
  const size=()=>window.innerWidth+'x'+window.innerHeight;
  const [viewport,setViewport]=useState(size);
  useEffect(()=>{
    let timer;
    function resize(){
      clearTimeout(timer);
      timer=setTimeout(()=>setViewport(size()),100);
    }
    window.addEventListener('resize',resize);
    return ()=>{clearTimeout(timer);window.removeEventListener('resize',resize);};
  },[]);
  return viewport;
}
const edgeTypes={route:({id,data,style,markerEnd})=><BaseEdge id={id} path={data.path} style={style} markerEnd={markerEnd} interactionWidth={24}/>};
const shortLabels={behavior_contract:'Istruzioni',tool_integrations:'Configurazione',knowledge_bases:'Knowledge base'};
const hints={behavior_contract:'Regole operative',tool_integrations:'Impostazioni dei client',skills:'Capacità specializzate',knowledge_bases:'Fonti e raccolte'};
const icons={
  skills:'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z',
  behavior_contract:'M5 3h10l4 4v14H5Z M9 11h6M9 15h5M14 3v5h5',
  knowledge_bases:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  tool_integrations:'M3 6h6m4 0h8M3 18h10m4 0h4M9 4h4v4H9zM13 16h4v4h-4z',
  codex:'M4 5l7 7-7 7m9-1h7',other:'M12 2L2 7l10 5 10-5zM2 12l10 5 10-5M2 17l10 5 10-5'
};
function ResourceNode({data}) {
  const mark=data.toolId==='claude_code'?siAnthropic:data.toolId==='github_copilot'?siGithubcopilot:null;
  return <div className={'awdf-flow-node nopan'+(data.isTool?' is-tool':'')} style={{'--node-accent':data.color}} title={data.label+' · '+data.subtitle}>
    <Handle type="target" position={Position.Left}/>
    <div className="map-card-title">
      <span className="awdf-node-icon" aria-hidden="true">{mark?<svg viewBox="0 0 24 24"><path d={mark.path}/></svg>:
        <svg viewBox="0 0 24 24" style={{fill:'none'}} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"><path d={icons[data.toolId]||icons[data.category]||icons.other}/></svg>}</span>
      <strong>{data.label}</strong>{data.count!=null&&<b>{data.count}</b>}
    </div>
    <div className="awdf-node-description">{data.status&&<i style={{background:states[data.status][1]}}/>}{data.subtitle}</div>
    <Handle type="source" position={Position.Right}/>
  </div>;
}
function ToolOrigins({item,report}) {
  if (!item.properties?.tool_id) return null;
  const signals = item.properties.detection_signals || [];
  return <section className="atlas-tool-origins"><h3>{t('Come è stato riconosciuto')}</h3><p>{t('I file del workspace indicano un setup; installazione ed esecuzione del client non sono verificate.')}</p>
    {signals.length ? <ul>{signals.map((signal,index)=><li key={index}><code>{signal.path}</code><p>{signal.kind === 'workspace_directory' ? t('Cartella dedicata') : t('File o configurazione')} · {signal.detail}</p></li>)}</ul> : <p>{t('Dichiarato nelle impostazioni')}</p>}
    {(item.evidence_ids || []).map(id=>{const evidence=report.evidence.find(record=>record.id===id);return evidence&&<details key={id}><summary>{evidence.path}</summary><p>{evidence.summary}</p>{evidence.content_hash&&<code>{evidence.content_hash}</code>}</details>;})}
  </section>;
}
const emptyHistory=[];
export function SetupGraph({report,palette,history=emptyHistory}) {
  return <Atlas key={report.metadata.report_id} current={report} palette={palette} history={history}/>;
}
function Atlas({current,palette,history}) {
  const [versions,setVersions]=useState(()=>[...history,current]);
  const [index,setIndex]=useState(history.length);
  const [reviews,setReviews]=useState({});
  const report=versions[index],review=reviews[report.metadata.report_id];
  const analysis=useMemo(()=>graphChanges(report,versions[index-1],review),[versions,index,review]);
  const [mode,setMode]=useState('ecosystem'),[timeline,setTimeline]=useState(history.length>0);
  const [collapsed,setCollapsed]=useState(false),[full,setFull]=useState(false);
  const [hover,setHover]=useState(null),[hotEdge,setHotEdge]=useState(null);
  const [paths,setPaths]=useState(new Map());
  const expanded=mode!=='ecosystem',governance=mode==='governance';
  const setExpanded=value=>setMode(value?'dependencies':'ecosystem');
  useEffect(()=>{
    if(!full)return;
    const escape=e=>{if(e.key==='Escape')setFull(false);};
    document.addEventListener('keydown',escape);
    return ()=>document.removeEventListener('keydown',escape);
  },[full]);
  const model = useMemo(() => buildGraphModel(report), [report]);
  const detailRef = useRef(null);
  const viewport=useViewport();
  const narrow=parseInt(viewport,10)<680;
  const [query, setQuery] = useState(''), [tool, setTool] = useState('all'), [kind, setKind] = useState('all');
  const [category, setCategory] = useState('all'), [page, setPage] = useState(0);
  const [selected, setSelected] = useState(null), [relation, setRelation] = useState(null), [bundle, setBundle] = useState([]), [bundlePage, setBundlePage] = useState(0);
  const [focus, setFocus] = useState(false), [positions, setPositions] = useState(new Map()), [layoutError, setLayoutError] = useState(''), [layoutBusy, setLayoutBusy] = useState(false);
  const scope = useMemo(() => tool === 'all' ? null : toolScope(model, tool), [model, tool]);
  const visible = useMemo(() => model.elements.filter(item => (!scope || scope.visibleIds.has(item.id)) && [item.name, item.description, item.path].join(' ').toLowerCase().includes(query.toLowerCase())), [model, scope, query]);
  const ids = new Set(visible.map(item => item.id));
  const groups = model.groups.map(group => ({ ...group, items: group.items.filter(item => ids.has(item.id)) })).filter(group => group.items.length);
  const tools = model.tools.filter(item => tool === 'all' || item.id === tool);
  const matching = category === 'all' ? visible : groups.find(group => group.id === category)?.items || [];
  const pageItems = matching.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const allRelations = useMemo(() => (scope ? scope.relations : [...model.relations, ...model.availableRelations, ...model.referenceRelations]).filter(edge => kind === 'all' || relationKind(edge) === kind), [scope, model, kind]);
  const relationsById = useMemo(() => new Map(allRelations.map(edge => [edge.id, edge])), [allRelations]);
  // A detail page exposes twelve real components. Others remain reachable through search and pages.
  const nodes = expanded ? [...tools, ...pageItems] : [...tools, ...groups];
  const nodeIds = new Set(nodes.map(item => item.id));
  const edges = expanded ? allRelations.filter(edge => nodeIds.has(edge.source_id) && nodeIds.has(edge.target_id)) : projectGroupEdges(allRelations, model.groupFor, nodeIds);
  const signature = JSON.stringify({ mode, nodes: nodes.map(item => item.id), edges: edges.map(edge => [edge.id, edge.source_id, edge.target_id]) });
  useEffect(() => {
    let active = true;
    setLayoutError('');
    if (!expanded) { setPositions(new Map()); setLayoutBusy(false); return () => { active = false; }; }
    setLayoutBusy(true);
    layered(nodes,edges,mode==='architecture'?'DOWN':'RIGHT').then(layout=>{
      if(active){setPositions(layout.positions);setPaths(layout.paths);setLayoutBusy(false);}
    }).catch(error=>{if(active){setLayoutError(error.message);setLayoutBusy(false);}});
    return () => { active = false; };
  }, [signature]);
  useEffect(() => { setSelected(null); setRelation(null); setBundle([]); setQuery(''); setTool('all'); setKind('all'); setCategory('all'); setPage(0); setFocus(false); setHover(null); setHotEdge(null); }, [report]);
  const clearSelection = () => { setSelected(null); setRelation(null); setBundle([]); setBundlePage(0); setFocus(false); setHover(null); setHotEdge(null); };
  const resetFilters = () => { setQuery(''); setTool('all'); setKind('all'); setCategory('all'); setExpanded(false); setPage(0); setFocus(false); clearSelection(); };
  const openCategory = id => { setCategory(id); if(!expanded)setExpanded(true); setPage(0); clearSelection(); };
  const chooseItem = item => { setSelected(item.id); setRelation(null); setBundle([]); };
  const chooseEdge = edge => {
    setBundle(edge.members || edge.data?.members || [edge.id]); setBundlePage(0);
    setRelation((edge.members || edge.data?.members || [edge.id])[0]); setSelected(null);
    requestAnimationFrame(() => { detailRef.current?.focus({ preventScroll: true }); detailRef.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' }); });
  };
  const highlighted=hover||selected;
  const neighbors=new Set([highlighted]);
  for(const e of edges)if(e.source_id===highlighted||e.target_id===highlighted||hotEdge===e.id){
    neighbors.add(e.source_id);neighbors.add(e.target_id);
  }
  const dim=hover||hotEdge||(focus&&selected);
  const overview=ecosystem(tools,groups,narrow);
  const boxes=new Map();
  const flowNodes=nodes.map(item=>{
    const position=(expanded?positions:overview).get(item.id)||{x:0,y:0};
    const size=nodeSize(item);
    boxes.set(item.id,{...position,...size});
    const isTool=tools.includes(item),info=analysis.items.get(item.id);
    const category=item.category||categoryFor(item);
    const subtitle=item.kind==='group'?t(hints[category]||item.description):isTool?t(item.properties?.detection_basis==='workspace_directory'?'Dedotto dalle cartelle':item.properties?.detection_signals?.length?'Rilevato nel workspace':'Dichiarato nelle impostazioni'):item.path||item.description;
    const status=governance&&info?.status;
    const toolId=isTool?item.properties?.tool_id:null;
    // The cards have fixed layout dimensions. Keep React Flow's handle bounds
    // when hover or selection replaces the controlled node objects.
    return {id:item.id,type:'resource',position,measured:size,data:{
      label:item.kind==='group'?t(shortLabels[category]||item.name):item.name,count:item.items?.length,category,toolId,isTool,status,
      color:isTool?({codex:'#40d6bc',claude_code:'#f59c79',github_copilot:'#ae9bfc'}[toolId]||palette.centralTool.background):componentColor(item,palette),
      subtitle:status?[states[status][0],changeLabels[info.change]].filter(Boolean).join(' · '):subtitle
    },style:{...size,opacity:dim&&!neighbors.has(item.id) ? .24 : 1},selected:selected===item.id,draggable:false,ariaLabel:item.name};
  });
  const top=52-Math.min(0,...flowNodes.map(n=>n.position.y));
  const lanes=new Map();
  const flowEdges=edges.map(edge=>{
    const active=hotEdge===edge.id||edge.source_id===highlighted||edge.target_id===highlighted||edge.id===relation||edge.members?.includes(relation);
    const color=active?'var(--ui-accent)':'var(--map-line)';
    const key=JSON.stringify([edge.source_id,edge.target_id]);
    const lane=lanes.get(key)||0;
    lanes.set(key,lane+1);
    const path=expanded?paths.get(edge.id):radialPath({...boxes.get(edge.source_id),top},boxes.get(edge.target_id),lane*10);
    return {id:edge.id,source:edge.source_id,target:edge.target_id,type:'route',data:{path:path||'M0 0',members:edge.members||[edge.id]},
      style:{stroke:color,strokeWidth:active?3:1.9,opacity:dim&&!active ? .1 : 1,strokeDasharray:patterns[relationKind(edge)]},
      markerEnd:{type:MarkerType.ArrowClosed,color,width:14,height:14},selected:!!active,
      ariaLabel:t(RELATION_LABELS[relationKind(edge)])+': '+nodes.find(n=>n.id===edge.source_id)?.name+' → '+(nodes.find(n=>n.id===edge.target_id)?.name||edge.target_id)};
  });
  const detail = model.byId.get(selected), group = groups.find(item => item.id === selected);
  const related = detail ? allRelations.filter(edge => edge.source_id === detail.id || edge.target_id === detail.id) : [];
  return <section className={'atlas'+(full?' map-full':'')+(collapsed?' map-collapsed':'')} data-report-id={report.metadata.report_id}>
    <header className="atlas-heading">
      <div><h1>{report.workspace.name}</h1><p>{new Date(report.metadata.created_at).toLocaleString(getLocale())} · AWDF 2.0</p></div>
      <div className="atlas-summary"><span><b>{model.tools.length}</b>{t('Tool AI')}</span><span><b>{model.elements.length}</b>{t('elementi')}</span><span><b>{model.groups.length}</b>{t('Categorie')}</span></div>
      <div className="map-actions">
        <button aria-pressed={timeline||governance} disabled={governance} onClick={()=>setTimeline(!timeline)}>Cronologia · {index+1}/{versions.length}</button>
        <button onClick={()=>setFull(!full)}>{full?'Esci da schermo intero':'Schermo intero'}</button>
      </div>
    </header>
    {(timeline||governance)&&<MapHistory versions={versions} index={index} select={setIndex}
      extend={list=>{setVersions(list);setIndex(list.length-1);}} review={review}
      update={value=>setReviews({...reviews,[report.metadata.report_id]:value})} analysis={analysis} governance={governance}/>}
    <div className="atlas-layout"><aside className="atlas-inventory" hidden={collapsed}>
      <SearchField id="map-search" label={t('Cerca elementi')} placeholder={t('Nome, percorso o istruzione')} value={query} onChange={value=>{setQuery(value);setPage(0);clearSelection();}}/>
      <label htmlFor="map-tool">{t('Tool AI')}</label><select id="map-tool" value={tool} onChange={event => { setTool(event.target.value); setPage(0); clearSelection(); }}><option value="all">{t('Tutti')}</option>{model.tools.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
      <label htmlFor="map-kind">{t('Relazioni')}</label><select id="map-kind" value={kind} onChange={event => { setKind(event.target.value); clearSelection(); }}><option value="all">{t('Tutte')}</option>{Object.entries(RELATION_LABELS).map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}</select>
      <div className="atlas-section-label">{t('Categorie')}<button onClick={resetFilters}>{t('Reset')}</button></div>
      <div className="atlas-category-list"><button aria-pressed={category === 'all'} onClick={() => { setCategory('all'); setPage(0); clearSelection(); }}>{t('Tutti gli elementi')}<b>{visible.length.toLocaleString()}</b></button>{groups.map(group => <button key={group.id} aria-pressed={category === group.id} onClick={() => openCategory(group.id)}><span>{t(shortLabels[group.category]||group.name)}</span><b>{group.items.length.toLocaleString()}</b></button>)}</div>
      <div className="atlas-section-label">{t('Elementi')}<span>{matching.length ? `${page * PAGE_SIZE + 1}–${Math.min((page + 1) * PAGE_SIZE, matching.length)} / ${matching.length}` : '0'}</span></div>
      <div className="atlas-inventory-list">{pageItems.map(item => <button key={item.id} aria-pressed={selected === item.id} onClick={() => chooseItem(item)}><strong>{item.name}</strong><small title={item.path}>{item.path || item.kind}</small></button>)}{!matching.length && <p>{t('Nessun elemento corrisponde ai filtri.')}</p>}</div>
      <Pagination page={page} total={matching.length} onChange={value => { setPage(value); clearSelection(); }}/>
    </aside><div className="atlas-map">
      <header className="atlas-map-top">
        <button className="map-toggle" title={collapsed?'Mostra filtri':'Nascondi filtri'} aria-label={collapsed?'Mostra filtri':'Nascondi filtri'} onClick={()=>setCollapsed(!collapsed)}>
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="3" width="16" height="14" rx="2"/><path d="M8 3v14"/></svg>
        </button>
        <div className="map-switch">{Object.entries({ecosystem:'Ecosistema',architecture:'Architettura',dependencies:'Dipendenze',governance:'Governance'}).map(([id,name])=>
          <button key={id} aria-pressed={mode===id} onClick={()=>{setMode(id);setCategory('all');setPage(0);clearSelection();}}>{name}</button>)}</div>
        <button aria-pressed={focus} disabled={!selected} onClick={()=>setFocus(!focus)}>{t('Focus collegamenti')}</button>
        <button onClick={()=>{setExpanded(!expanded);clearSelection();}}>{expanded?t('Panoramica'):t('Espandi elementi')}</button>
      </header>
      <section className="awdf-flow-panel" aria-label={t('Collegamenti del setup')}>
        {hotEdge&&<span className="map-edge-hint">{t(RELATION_LABELS[relationKind(edges.find(e=>e.id===hotEdge)||{})])}</span>}
        {layoutBusy ? <p className="atlas-map-state" role="status">{t('Organizzazione dei collegamenti…')}</p> : layoutError ? <p className="atlas-map-state" role="alert">{t('Layout non disponibile')}: {layoutError}</p> : <ReactFlow colorMode={palette.mode} key={signature+viewport+collapsed+full+timeline} edgeTypes={edgeTypes} onNodeMouseEnter={(_,n)=>setHover(n.id)} onNodeMouseLeave={()=>setHover(null)} onEdgeMouseEnter={(_,e)=>setHotEdge(e.id)} onEdgeMouseLeave={()=>setHotEdge(null)} onPaneClick={clearSelection} nodes={flowNodes} edges={flowEdges} nodeTypes={nodeTypes} fitView fitViewOptions={{ padding: expanded||narrow ? .09 : .18, minZoom: 0.22, maxZoom: 1.16 }} minZoom={0.2} maxZoom={2} nodesConnectable={false} nodesDraggable={false} onNodeClick={(_, node) => { setSelected(node.id); setRelation(null); setBundle([]); }} onEdgeClick={(_, edge) => chooseEdge(edge)}><Background color="var(--map-dot)" gap={22} size={1}/><Controls showInteractive={false}/></ReactFlow>}
      </section>
      <footer className="atlas-map-legend">{Object.entries(RELATION_LABELS).map(([value, label]) => <span key={value}><i className={value}/>{t(label)}</span>)}<p>{expanded ? `${pageItems.length} / ${matching.length} ${t('elementi')} · ${edges.length} ${t('collegamenti visibili')}` : `${edges.length} ${t('collegamenti tra gruppi')}`} · {t('Trascina per spostarti · rotella per lo zoom')}</p></footer>
      <details className="atlas-visible-connections"><summary>{t('Collegamenti mostrati')} · {edges.length}</summary><div>{edges.map(edge => <button key={edge.id} onClick={() => chooseEdge(edge)}><strong>{nodes.find(node => node.id === edge.source_id)?.name} → {nodes.find(node => node.id === edge.target_id)?.name}</strong><span>{t(RELATION_LABELS[relationKind(edge)])} · {edge.members?.length || 1} · {t('Mostra origine')}</span></button>)}</div></details>
    </div><aside ref={detailRef} tabIndex={-1} className="atlas-detail" aria-label={t('Dettagli')}>
      <p className="eyebrow">{t('DETTAGLI E PROVE')}</p>
      {bundle.length ? <><h2>{t('Collegamenti del gruppo')}</h2><p>{bundle.length} {t('relazioni originali, ognuna con le proprie prove.')}</p><div className="atlas-relation-list">{bundle.slice(bundlePage * PAGE_SIZE, (bundlePage + 1) * PAGE_SIZE).map(id => { const edge = relationsById.get(id); return edge && <button key={id} aria-pressed={relation === id} onClick={() => setRelation(id)}><small>{t(RELATION_LABELS[relationKind(edge)])}</small><strong>{model.byId.get(edge.source_id)?.name} → {model.byId.get(edge.target_id)?.name}</strong></button>; })}</div><Pagination page={bundlePage} total={bundle.length} onChange={setBundlePage}/><RelationshipPanel report={{ ...report, relationships: allRelations }} relationshipId={relation}/></> : group ? <><h2>{t(group.name)}</h2><p>{t(group.description)}</p><p className="atlas-detail-count"><b>{group.items.length.toLocaleString()}</b> {t('elementi')}</p><button className="atlas-explore" onClick={() => openCategory(group.id)}>{t('Esplora categoria')} →</button></> : detail ? <><h2>{detail.name}</h2>{governance&&analysis.items.has(detail.id)&&<p>{states[analysis.items.get(detail.id).status][0]} · {analysis.items.get(detail.id).reason||'Nessuna decisione esplicita'}</p>}<p>{detail.description}</p>{detail.path && <code className="atlas-path">{detail.path}</code>}<ToolOrigins item={detail} report={report}/><ContractPanel report={report} targetId={detail.id}/><RelationshipPanel report={{ ...report, relationships: related }} targetId={detail.id}/></> : <><h2>{t('Da dove vuoi partire?')}</h2><ol className="atlas-reading-guide"><li><b>{t('Scegli il tool')}</b><span>{t('Filtra le capacità collegate al tuo assistente.')}</span></li><li><b>{t('Apri una categoria')}</b><span>{t('Skills, regole, plugin e server restano separati.')}</span></li><li><b>{t('Leggi le prove')}</b><span>{t('Seleziona un elemento o una linea per risalire alla fonte.')}</span></li></ol><p className="atlas-guidance">{t('Disponibile non significa eseguito. La mappa descrive il setup; le esecuzioni osservate hanno una vista dedicata.')}</p></>}
    </aside></div>
  </section>;
}
