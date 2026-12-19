import type { Fields, LinkRow, Report } from "../domain.ts";
import { CATEGORY_META } from '../data.ts';
import { categoryFor, isVisibleSetupComponent } from './appUtils.ts';
import { relationKind } from '../evaluator/contracts.ts';

type GraphComponent = {
  id: string;
  name: string;
  path?: string;
  parent_id?: string;
  kind?: string;
  subtype?: string;
  properties?: Fields; description?: string|null;
};

type GraphContract = { status: string; target_id: string; tool_id: string; source_path?: string; line?: number };

// Preserve exact endpoints in the data; aggregate only their visual projection.
export function buildGraphModel(report: Report) {
  const components = report.components || [];
  const byId = new Map<string, GraphComponent>(components.map(item => [item.id, item]));
  const contracts = report.extensions['org.awdf.description'].snapshot.static_contracts.records;
  const byContract = new Map<string, GraphContract>(contracts.map(item => [item.id, item]));
  const relations = (report.relationships || []).filter(item => {
    if (!byId.has(item.source_id) || !byId.has(item.target_id)) return false;
    const kind = relationKind(item);
    if (kind !== 'contractual') return true;
    const contract = byContract.get(item.properties?.contract_id);
    return contract?.status === 'contract_present' && contract.target_id === item.target_id
      && byId.get(item.source_id)?.properties?.tool_id === contract.tool_id;
  });
  const tools = components.filter(item => item.subtype === 'reference_ai_coding_tool' || (item.properties?.tool_id && (!item.kind || item.kind === 'tool')));
  const instructionReferences = (report.extensions?.['ai-setup-classifier.instruction-links']?.data?.references || []).filter((item: Fields) => item.binding === true);
  const referencedIds = new Set<string>(instructionReferences.map((item: Fields) => item.target_id).filter((id: string) => byId.has(id)));
  const referenceRelations:LinkRow[] = [];
  const referenceKeys = new Set();
  for (const reference of instructionReferences) {
    const tool = tools.find(item => item.properties?.tool_id === reference.tool_id);
    if (!tool || !byId.has(reference.target_id)) continue;
    const key = tool.id + ':' + reference.target_id;
    if (referenceKeys.has(key) || relations.some(edge => edge.source_id === tool.id && edge.target_id === reference.target_id)) continue;
    referenceKeys.add(key);
    referenceRelations.push({
      id: 'instruction_reference_' + key, source_id: tool.id, target_id: reference.target_id,
      type: 'references', description: 'Risorsa citata nelle istruzioni applicabili al tool; obbligo d’uso da verificare.',
      evidence_ids: (report.evidence || []).filter(evidence => evidence.path === reference.source_path).map(evidence => evidence.id),
      properties: { relation_kind: 'structural', instruction_path: reference.source_path, line: reference.line, excerpt: reference.excerpt, derivation: 'instruction_reference', referenced_in_instructions: true }
    });
  }
  const availableRelations:LinkRow[] = [];
  for (const skill of components.filter(item => item.kind === 'skill' && item.subtype !== 'skill_collection')) {
    if (skill.properties?.disabled === true || skill.properties?.enabled === false || skill.activation?.mode === 'disabled') continue;
    const path = (skill.path || '').replaceAll('\\','/').toLowerCase();
    const owner = skill.properties?.tool_id || skill.properties?.owner_tool_id
      || (/(^|\/)\.claude\/skills\//.test(path) ? 'claude_code' : /(^|\/)\.(?:codex|agents)\/skills\//.test(path) ? 'codex' : null);
    const source = tools.find(tool => tool.properties?.tool_id === owner);
    if (!source || relations.some(edge => edge.source_id === source.id && edge.target_id === skill.id && ['configured', 'available'].includes(relationKind(edge)))) continue;
    availableRelations.push({id:'available_'+source.id+'_'+skill.id,source_id:source.id,target_id:skill.id,type:'uses',
      description:'Skill disponibile nel catalogo del tool. L’attivazione dipende dal task; non richiede una citazione in AGENTS.md o CLAUDE.md.',
      evidence_ids:skill.evidence_ids || [],properties:{relation_kind:'available',derivation:'skill_catalog',basis_path:skill.path}});
  }
  const linkedIds = new Set(), reachable = new Set(tools.map(item => item.id));
  const usableRelations = [...relations, ...availableRelations].filter(item => ['contractual', 'configured', 'available', 'observed'].includes(relationKind(item)) && byId.get(item.target_id)?.properties?.disabled !== true && byId.get(item.target_id)?.properties?.connection_ready !== false);
  let changed = true;
  while (changed) {
    changed = false;
    for (const edge of usableRelations) if (reachable.has(edge.source_id)) {
      linkedIds.add(edge.source_id); linkedIds.add(edge.target_id);
      if (!reachable.has(edge.target_id)) { reachable.add(edge.target_id); changed = true; }
    }
  }
  const groups = new Map(), groupFor = new Map();
  for (const item of components.filter(isVisibleSetupComponent)) {
    if (tools.some(tool => tool.id === item.id)) continue;
    // Documents remain evidence, not a separate map category. Consultation
    // entry points belong to the knowledge base and do not count as extra nodes.
    if (categoryFor(item) === 'documentation') continue;
    if (item.kind === 'document' && categoryFor(item) === 'knowledge_bases' && byId.get(item.parent_id)?.kind === 'knowledge_base') continue;
    // Documentation is visible in the setup map only when an AI-host link
    // reaches the document or its collection. It remains in the AWDF inventory.
    if ((item.kind === 'document' && item.subtype !== 'behavior_contract' && !linkedIds.has(item.id) && !linkedIds.has(item.parent_id) && !referencedIds.has(item.id) && !referencedIds.has(item.parent_id))
      || (item.subtype === 'documentation_collection' && !linkedIds.has(item.id) && !referencedIds.has(item.id))) continue;
    // A skill definition and its support files describe one element, not additional skills.
    if (item.subtype === 'agent_skill_artifact' || (/_collection$/.test(item.subtype || '') && item.subtype !== 'documentation_collection') || item.subtype === 'custom_agents') continue;
    const category = categoryFor(item), id = 'group:'+category, meta = CATEGORY_META[category as keyof typeof CATEGORY_META] || CATEGORY_META.other;
    if (!groups.has(id)) groups.set(id,{id,name:meta.label,description:meta.description,kind:'group',category,properties:{setup_category:category},items:[]});
    groups.get(id).items.push(item); groupFor.set(item.id,id);
  }
  return { elements: [...groups.values()].flatMap(group => group.items), components, byId, contracts, byContract, relations, availableRelations, referenceRelations, instructionReferences, referencedIds, tools, linkedIds, groups:[...groups.values()], groupFor };
}

// Project instructions through the document that actually contains the directive.
// Keep report IDs and the original consumer for the evidence panel and tool filters.
export function mapRelations(report: Report, model: ReturnType<typeof buildGraphModel>, includeConditional=false) {
  const {instruction_sources:sources}=report.extensions['org.awdf.description'];
  const applicable=new Map<string, string[]>(sources.map(source=>[source.path,source.applicable_tool_ids]));
  const documents=new Map<string, GraphComponent>(model.components.filter(c=>c.kind==='document').map(c=>[c.path,c]));
  const conditional: LinkRow[]=[];
  function project(edge: LinkRow) {
    const source=model.byId.get(edge.source_id), target=model.byId.get(edge.target_id);
    const tool=source?.properties?.tool_id;
    if(!target||!tool || source.kind!=='tool')return edge;
    if(edge.type==='configured_by' && target.kind==='document' && target.path && applicable.has(target.path)){
      const bindings=target.properties?.recognizedBy || [];
      const own=target.properties?.attributionMode==='exclusive' &&
        bindings.some((b: Fields)=>b.tool===tool && b.validity?.applicability!=='not_applicable');
      if(!own && !applicable.get(target.path)?.includes(tool)){
        conditional.push(edge);
        if(!includeConditional)return null;
        return {...edge,properties:{...edge.properties,conditional:true}};
      }
    }
    const record=model.byContract.get(edge.properties?.contract_id);
    const path=record?.source_path || edge.properties?.instruction_path;
    const origin=documents.get(path);
    if(!origin || target.id===origin.id || !['contractual','structural'].includes(relationKind(edge)))return edge;
    return {...edge,source_id:origin.id,properties:{...edge.properties,
      instruction_path:path,line:record?.line??edge.properties?.line,consumer_id:source.id}};
  }
  const relations=model.relations.map(project).filter(e=>e!==null);
  const referenceRelations=model.referenceRelations.map(project).filter(e=>e!==null);
  return {...model,relations,referenceRelations,conditional};
}

// Follow only evidenced, usable links from one AI tool. Parent containers preserve
// navigation; they do not make unrelated siblings part of the selected tool.
export function toolScope(model: ReturnType<typeof buildGraphModel>, toolId: string) {
  const toolIds = new Set(model.tools.map(item => item.id));
  if (!toolIds.has(toolId)) return { connectedIds: new Set(), referencedIds: new Set(), visibleIds: new Set(), relations: [] };
  const operational = [...model.relations, ...model.availableRelations].filter(edge =>
    ['contractual', 'configured', 'available', 'observed'].includes(relationKind(edge)) &&
    model.byId.get(edge.target_id)?.properties?.disabled !== true &&
    model.byId.get(edge.target_id)?.properties?.connection_ready !== false
  );
  const connectedIds = new Set([toolId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const edge of operational) {
      if (edge.properties?.consumer_id && edge.properties.consumer_id!==toolId) continue;
      if (!connectedIds.has(edge.source_id) || (toolIds.has(edge.target_id) && edge.target_id !== toolId)) continue;
      if (!connectedIds.has(edge.target_id)) { connectedIds.add(edge.target_id); changed = true; }
    }
  }
  const referencedIds = new Set<string>((model.instructionReferences || []).filter((item: Fields) => item.tool_id === model.byId.get(toolId)?.properties?.tool_id).map((item: Fields) => item.target_id).filter((id: string) => model.byId.has(id)));
  const visibleIds = new Set([...connectedIds, ...referencedIds]);
  for (const item of model.components) {
    let parent = item.parent_id;
    while (parent && model.byId.has(parent)) {
      if (connectedIds.has(parent) || referencedIds.has(parent)) { visibleIds.add(item.id); break; }
      parent = model.byId.get(parent)?.parent_id;
    }
  }
  for (const id of [...visibleIds]) {
    let parent = model.byId.get(id)?.parent_id;
    while (parent && model.byId.has(parent)) {
      visibleIds.add(parent);
      parent = model.byId.get(parent)?.parent_id;
    }
  }
  const relations = [...model.relations, ...model.availableRelations, ...model.referenceRelations]
    .filter(edge => visibleIds.has(edge.source_id) && visibleIds.has(edge.target_id)
      && (!edge.properties?.consumer_id || edge.properties.consumer_id===toolId)
      && (!toolIds.has(edge.source_id) || edge.source_id === toolId)
      && (!toolIds.has(edge.target_id) || edge.target_id === toolId));
  return { connectedIds, referencedIds, visibleIds, relations };
}

export function discoveredWikis(model: ReturnType<typeof buildGraphModel>) {
  return model.components.filter(item =>
    (['documentation_collection', 'declared_workflow_resource'].includes(item.subtype) || item.kind === 'knowledge_base') &&
    /(?:^|[^a-z])wiki(?:$|[^a-z])/i.test([item.name, item.path].join(' '))
  );
}

export function layoutGraph(nodes: Fields[], relations: LinkRow[], toolIds: string[], primaryId: string|null = null) {
  const primaryIds = Array.isArray(primaryId) ? primaryId : primaryId ? [primaryId] : [];
  const hubs = nodes.filter(node => primaryIds.includes(node.id));
  const positions = new Map();
  const orbit = nodes.filter(node => !primaryIds.includes(node.id));
  const width = 1220, height = 930, cx = width / 2, cy = height / 2;
  hubs.forEach((hub, index) => positions.set(hub.id, {
    x: cx - 140,
    y: cy - 80 + (index - (hubs.length - 1) / 2) * 175, width: 280, height: 160
  }));
  orbit.forEach((node, index) => {
    const angle = -Math.PI / 2 + index * Math.PI * 2 / Math.max(orbit.length, 1);
    positions.set(node.id, { x: cx + Math.cos(angle) * 460 - 110, y: cy + Math.sin(angle) * 350 - 48, width: 220, height: 96 });
  });
  return { positions, width, height };
}
export function graphEdgePath(a: Fields, b: Fields) {
  const ac = {x:a.x+a.width/2,y:a.y+a.height/2}, bc = {x:b.x+b.width/2,y:b.y+b.height/2};
  const dx=bc.x-ac.x,dy=bc.y-ac.y;
  if (!dx && !dy) return 'M'+(a.x+a.width)+','+ac.y+' C'+(a.x+a.width+70)+','+(ac.y-90)+' '+(a.x+a.width+70)+','+(ac.y+90)+' '+(a.x+a.width)+','+(ac.y+12);
  const startScale=1/Math.max(Math.abs(dx)/(a.width/2),Math.abs(dy)/(a.height/2));
  const endScale=1/Math.max(Math.abs(dx)/(b.width/2),Math.abs(dy)/(b.height/2));
  const x1=ac.x+dx*startScale,y1=ac.y+dy*startScale,x2=bc.x-dx*endScale,y2=bc.y-dy*endScale;
  return 'M'+x1+','+y1+' C'+(x1+(x2-x1)*.45)+','+y1+' '+(x2-(x2-x1)*.45)+','+y2+' '+x2+','+y2;
}

export function projectGroupEdges(relations: LinkRow[], groupFor: Map<string,string>, shownIds: Set<string>) {
  const bundles = new Map();
  for (const edge of relations) {
    const source = shownIds.has(edge.source_id) ? edge.source_id : groupFor.get(edge.source_id);
    const target = shownIds.has(edge.target_id) ? edge.target_id : groupFor.get(edge.target_id);
    if (!source || !target || source === target || !shownIds.has(source) || !shownIds.has(target)) continue;
    const kind = edge.properties?.relation_kind || relationKind(edge);
    const key = source+':'+target+':'+kind;
    if (!bundles.has(key)) bundles.set(key,{...edge,id:key,source_id:source,target_id:target,properties:{...edge.properties,relation_kind:kind},members:[]});
    bundles.get(key).members.push(edge.id);
  }
  return [...bundles.values()];
}

// Draw a route once, even when the same directive supplies several kinds
// of evidence. A kind filter is applied before this projection.
export function mapRoutes(relations: LinkRow[],groupFor: Map<string,string>,shownIds: Set<string>) {
  const priority=['observed','contractual','configured','available','structural'];
  const routes=new Map();
  for(const edge of projectGroupEdges(relations,groupFor,shownIds)){
    const key=JSON.stringify([edge.source_id,edge.target_id]);
    const route=routes.get(key);
    if(!route){
      routes.set(key,{...edge,kinds:[relationKind(edge)]});
      continue;
    }
    const kinds=[...route.kinds,relationKind(edge)].sort((a,b)=>priority.indexOf(a)-priority.indexOf(b));
    const first=kinds[0]===relationKind(edge)?edge:route;
    routes.set(key,{...first,kinds,members:[...route.members,...edge.members]});
  }
  return [...routes.values()];
}
