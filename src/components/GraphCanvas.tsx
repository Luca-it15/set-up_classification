import type { Fields } from "../domain.ts";
import { useLayoutEffect, useEffect, useMemo, useRef, useState } from "react";
import { recall } from "../graph/paths.ts";
import { states } from "../utils/graphHistory.ts";
import { t } from "../i18n/index.ts";
const nodeTypes = { resource: ResourceNode };
import {
  useReactFlow,
  useStore,
  BaseEdge,
  ReactFlow,
  Background,
  Controls,
  Handle,
  Position,
  MiniMap,
} from "@xyflow/react";
import type { Edge, EdgeProps } from "@xyflow/react";
import { siAnthropic, siGithubcopilot } from "simple-icons";
export function useViewport() {
  const size = () => window.innerWidth + "x" + window.innerHeight;
  const [viewport, setViewport] = useState(size);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function resize() {
      clearTimeout(timer);
      timer = setTimeout(() => setViewport(size()), 100);
    }
    window.addEventListener("resize", resize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", resize);
    };
  }, []);
  return viewport;
}
function FitGraph({ layoutId, padding }: { layoutId: string; padding: number }) {
  const { fitView, setViewport } = useReactFlow();
  const width = useStore((s) => s.width),
    height = useStore((s) => s.height);
  useEffect(() => {
    if (!width || !height) return;
    const frame = requestAnimationFrame(() => {
      const saved = recall(layoutId);
      if (saved) setViewport(saved);
      else fitView({ padding, minZoom: 0.22, maxZoom: 1.16 });
    });
    return () => cancelAnimationFrame(frame);
  }, [layoutId, width, height, padding, fitView]);
  return null;
}

// Retain the last complete drawing until ELK supplies both nodes and routes.
export function Canvas({
  mini,
  ready,
  layoutId,
  padding,
  nodes,
  edges,
  ...props
}: { mini: boolean; ready: boolean; layoutId: string; padding: number; nodes: import('@xyflow/react').Node[]; edges: import('@xyflow/react').Edge[] } & import('@xyflow/react').ReactFlowProps) {
  const last = useRef<{nodes:typeof nodes;edges:typeof edges;layoutId:string}|null>(null);
  useLayoutEffect(() => {
    if (ready) last.current = { nodes, edges, layoutId };
  }, [ready, nodes, edges, layoutId]);
  const view = ready ? { nodes, edges, layoutId } : last.current;
  if (!view)
    return (
      <p className="atlas-map-state" role="status">
        {t("Organizzazione dei collegamenti…")}
      </p>
    );
  return (
    <ReactFlow
      {...props}
      nodes={view.nodes}
      edges={view.edges}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      onMoveEnd={(event, v) => {
        if (event)
          try {
            sessionStorage.setItem(view.layoutId, JSON.stringify(v));
          } catch {}
      }}
      elevateEdgesOnSelect={false}
      fitView
      fitViewOptions={{ padding, minZoom: 0.22, maxZoom: 1.16 }}
      minZoom={0.2}
      maxZoom={2}
      nodesConnectable={false}
      nodesDraggable={false}
    >
      <FitGraph layoutId={view.layoutId} padding={padding} />
      {mini && (
        <MiniMap
          pannable
          zoomable
          ariaLabel={t("Minimappa")}
          nodeColor={(n) => String(n.data.color)}
          maskColor="#64748b55"
          style={{ width: 144, height: 88, background: "var(--ui-raised)" }}
        />
      )}
      <Background color="var(--map-dot)" gap={22} size={1} />
      <Controls showInteractive={false} />
    </ReactFlow>
  );
}
function RouteEdge({
  id,
  data,
  style,
  markerEnd,
}: EdgeProps<Edge<{ path: string; members: string[] }>>) {
  const count = data!.members.length;
  const point = useMemo(() => {
    if (count < 2) return null;
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", data!.path);
    return path.getPointAtLength(path.getTotalLength() / 2);
  }, [count, data!.path]);
  return (
    <BaseEdge
      id={id}
      path={data!.path}
      style={style}
      markerEnd={markerEnd}
      interactionWidth={14}
      label={point ? String(count) : undefined}
      labelX={point?.x}
      labelY={point?.y}
      labelBgPadding={[5, 3]}
      labelBgBorderRadius={6}
      labelStyle={{
        fill: "var(--ui-text)",
        fontSize: 12,
        fontWeight: 600,
        pointerEvents: "none",
      }}
      labelBgStyle={{
        fill: "var(--ui-raised)",
        stroke: style?.stroke,
        pointerEvents: "none",
      }}
    />
  );
}
const edgeTypes = { route: RouteEdge };
const icons = {
  skills: "M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z",
  behavior_contract: "M5 3h10l4 4v14H5Z M9 11h6M9 15h5M14 3v5h5",
  knowledge_bases: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  tool_integrations: "M3 6h6m4 0h8M3 18h10m4 0h4M9 4h4v4H9zM13 16h4v4h-4z",
  codex: "M4 5l7 7-7 7m9-1h7",
  other: "M12 2L2 7l10 5 10-5zM2 12l10 5 10-5M2 17l10 5 10-5",
};
function ResourceNode({ data }: { data: Fields }) {
  const mark =
    data.toolId === "claude_code"
      ? siAnthropic
      : data.toolId === "github_copilot"
        ? siGithubcopilot
        : null;
  return (
    <div
      className={"awdf-flow-node nopan" + (data.isTool ? " is-tool" : "")}
      style={{ "--node-accent": data.color }}
      title={data.label + " · " + data.subtitle}
    >
      <Handle type="target" position={Position.Left} />
      <div className="map-card-title">
        <span className="awdf-node-icon" aria-hidden="true">
          {mark ? (
            <svg viewBox="0 0 24 24">
              <path d={mark.path} />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              style={{ fill: "none" }}
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
              strokeLinecap="round"
            >
              <path
                d={icons[data.toolId as keyof typeof icons] || icons[data.category as keyof typeof icons] || icons.other}
              />
            </svg>
          )}
        </span>
        <strong>{data.label}</strong>
        {data.count != null && <b>{data.count}</b>}
      </div>
      <div className="awdf-node-description">
        {data.status && <i style={{ background: states[data.status as keyof typeof states][1] }} />}
        {data.subtitle}
      </div>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
