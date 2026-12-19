import type { LinkRow } from "../domain.ts";
type Point = { x: number; y: number }
type Box = Point & { width: number; height: number; top: number }
type LayoutNode = { id: string; kind?: string }
export const nodeSize=(item: {kind?:string})=>item.kind==='tool'?{width:222,height:94}:{width:236,height:86};

export function ecosystem(tools: LayoutNode[],groups: LayoutNode[],narrow=false) {
  const positions=new Map<string,Point>();
  const column=(items: LayoutNode[],x: number,step: number)=>items.forEach((item,i)=>{
    const y=(i-(items.length-1)/2)*step;
    const inset=x && items.length>2?Math.abs(y)*.18:0;
    positions.set(item.id,{x:x-Math.sign(x)*inset-nodeSize(item).width/2,y:y-nodeSize(item).height/2});
  });
  if(narrow){
    column(tools,0,154);
    column(groups,310,148);
    return positions;
  }
  column(tools,0,144);
  if(tools.length===1 && groups.length>=3 && groups.length<=6) {
    // Radial spokes around the only client. Keep adjacent cards a full width apart.
    groups.forEach((g,i)=>{
      const angle=Math.PI*2*i/groups.length-Math.PI/2;
      positions.set(g.id,{x:Math.cos(angle)*360-118,y:Math.sin(angle)*212-43});
    });
    return positions;
  }
  const radius=350+Math.max(0,groups.length-6)*14;
  for(const side of [0,1]) {
    const items=groups.filter((_,i)=>i%2===side);
    column(items,side?radius:-radius,items.length===2?244:138);
  }
  return positions;
}

// Round ELK's obstacle-aware routes without moving their ports.
function rounded(points: {x:number;y:number}[]) {
  const near=(a: Point,b: Point)=>{
    const t=Math.min(.48,18/(Math.hypot(a.x-b.x,a.y-b.y)||1));
    return (a.x+(b.x-a.x)*t)+' '+(a.y+(b.y-a.y)*t);
  };
  const last=points[points.length-1];
  return 'M'+points[0].x+' '+points[0].y+points.slice(1,-1).map((p,i)=>
    ' L'+near(p,points[i])+' Q'+p.x+' '+p.y+' '+near(p,points[i+2])).join('')+' L'+last.x+' '+last.y;
}

// The file:// viewer must keep its own engine. The web app loads a single
// worker on demand so the main thread remains available during layout.
async function createEngine() {
  if (import.meta.env.MODE === 'standalone') {
    const { default: ELK } = await import('elkjs/lib/elk.bundled.js')
    return new ELK()
  }
  const [{ default: ELK }, { default: workerUrl }] = await Promise.all([
    import('elkjs/lib/elk-api.js'),
    import('elkjs/lib/elk-worker.min.js?url')
  ])
  return new ELK({ workerUrl })
}
let engine: ReturnType<typeof createEngine> | undefined

export async function layered(nodes: LayoutNode[],edges: LinkRow[],direction: string) {
  const elk=await (engine ??= createEngine().catch(error=>{engine=undefined;throw error}));
  const graph:import('elkjs/lib/elk-api').ElkNode=await elk.layout({id:'root',layoutOptions:{
    'elk.algorithm':'layered','elk.direction':direction,'elk.edgeRouting':'ORTHOGONAL',
    'elk.spacing.nodeNode':'32','elk.layered.spacing.nodeNodeBetweenLayers':'88',
    'elk.layered.nodePlacement.strategy':'NETWORK_SIMPLEX'
  },children:nodes.map(n=>({id:n.id,...nodeSize(n),layoutOptions:n.kind==='tool'&&direction==='DOWN'?{'elk.layered.layering.layerConstraint':'FIRST'}:undefined})),
    edges:edges.map(e=>({id:e.id,sources:[e.source_id],targets:[e.target_id]}))});
  const paths=new Map<string,string>();
  for(const edge of graph.edges??[]) {
    const s=edge.sections?.[0];
    if(s)paths.set(edge.id,rounded([s.startPoint,...(s.bendPoints||[]),s.endPoint]));
  }
  return {positions:new Map((graph.children??[]).map(n=>[n.id,{x:n.x??0,y:n.y??0}])),paths};
}

export function radialPath(a: Box,b: Box,lane: number) {
  const x=a.x+a.width/2,y=a.y+a.height/2,u=b.x+b.width/2,v=b.y+b.height/2;
  const dir=Math.sign(u-x);
  if(Math.abs(x-u)<1&&Math.abs(v-y)<=230){
    const from=y+Math.sign(v-y)*a.height/2,to=v-Math.sign(v-y)*b.height/2;
    return 'M'+(x+lane)+' '+from+' L'+(u+lane)+' '+to;
  }
  if(Math.abs(x-u)<180) {
    const sign=x<0?-1:1;
    const sx=x+sign*a.width/2,tx=u+sign*b.width/2;
    const bend=sign*(35+Math.abs(v-y)*.07+lane);
    return 'M'+sx+' '+y+' C'+(sx+bend)+' '+y+' '+(tx+bend)+' '+v+' '+tx+' '+v;
  }
  const sx=x+dir*a.width/2,tx=u-dir*b.width/2;
  const offset=Math.max(-28,Math.min(28,(v-y)*.08+lane));
  if(x*u<0)return rounded([{x,y:a.y},{x,y:-a.top},{x:u,y:-a.top},{x:u,y:b.y}]);
  const mid=(sx+tx)/2+lane;
  return 'M'+sx+' '+(y+offset)+' C'+mid+' '+(y+offset)+' '+mid+' '+(v-offset)+' '+tx+' '+(v-offset);
}
