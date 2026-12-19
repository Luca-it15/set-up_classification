import type { Fields, Report } from "../domain.ts";
import { useEffect, useMemo, useRef, useState } from "react";
import { MarkerType } from "@xyflow/react";
import { Canvas, useViewport } from "./GraphCanvas.tsx";
import { trace, upstream, viewKey } from "../graph/paths.ts";
import { diagram, saveSvg } from "../graph/svg.ts";
import "@xyflow/react/dist/style.css";
import "../graph.css";
import "../map-theme.css";
import { t, getLocale } from "../i18n/index.ts";
import { SearchField, Pagination } from "./ContentControls.tsx";
import {
  buildGraphModel,
  mapRelations,
  mapRoutes,
  toolScope,
} from "../utils/graphModel.ts";
import { MapHistory } from "./MapHistory.tsx";
import { graphChanges, states, changeLabels } from "../utils/graphHistory.ts";
import {
  nodeSize,
  ecosystem,
  layered,
  radialPath,
} from "../utils/mapLayout.ts";
import { categoryFor } from "../utils/appUtils.ts";
import { componentColor } from "../utils/paletteColors.ts";
import { relationKind } from "../evaluator/contracts.ts";
import {
  ContractPanel,
  RelationshipPanel,
  RELATION_LABELS,
} from "./ContractPanel.tsx";

const PAGE_SIZE = 12;

const inks = {
  configured: "#6ba5ef",
  available: "#3fb89f",
  contractual: "#df9d49",
  structural: "#9c8bda",
  observed: "#55bc74",
};
const patterns = {
  configured: "8 5",
  available: "2 5",
  observed: "12 3 2 3",
  structural: "3 3",
};
const shortLabels = {
  behavior_contract: "Istruzioni",
  tool_integrations: "Configurazione",
  knowledge_bases: "Knowledge base",
};
const hints = {
  behavior_contract: "Regole operative",
  tool_integrations: "Impostazioni dei client",
  skills: "Capacità specializzate",
  knowledge_bases: "Fonti e raccolte",
};
function ToolOrigins({ item, report }: { item: Fields; report: Report }) {
  if (!item.properties?.tool_id) return null;
  const signals = item.properties.detection_signals || [];
  return (
    <section className="atlas-tool-origins">
      <h3>{t("Come è stato riconosciuto")}</h3>
      <p>
        {t(
          "I file del workspace indicano un setup; installazione ed esecuzione del client non sono verificate.",
        )}
      </p>
      {signals.length ? (
        <ul>
          {signals.map((signal: Fields, index: number) => (
            <li key={index}>
              <code>{signal.path}</code>
              <p>
                {signal.kind === "workspace_directory"
                  ? t("Cartella dedicata")
                  : t("File o configurazione")}{" "}
                · {signal.detail}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p>{t("Dichiarato nelle impostazioni")}</p>
      )}
      {(item.evidence_ids || []).map((id: string) => {
        const evidence = report.evidence.find((record) => record.id === id);
        return (
          evidence && (
            <details key={id}>
              <summary>{evidence.path}</summary>
              <p>{evidence.summary}</p>
              {evidence.content_hash && <code>{evidence.content_hash}</code>}
            </details>
          )
        );
      })}
    </section>
  );
}
const emptyHistory: Report[] = [];
export function SetupGraph({ report, palette, history = emptyHistory }: { report: Report; palette: Fields; history?: Report[] }) {
  return (
    <Atlas
      key={report.metadata.report_id}
      current={report}
      palette={palette}
      history={history}
    />
  );
}
function Atlas({ current, palette, history }: { current: Report; palette: Fields; history: Report[] }) {
  const [versions, setVersions] = useState(() => [...history, current]);
  const [index, setIndex] = useState(history.length);
  const [reviews, setReviews] = useState<Record<string,Fields|null>>({});
  const report = versions[index],
    review = reviews[report.metadata.report_id as keyof typeof reviews];
  const analysis = useMemo(
    () => graphChanges(report, versions[index - 1], review),
    [versions, index, review],
  );
  const [mode, setMode] = useState("ecosystem"),
    [timeline, setTimeline] = useState(history.length > 0);
  const [collapsed, setCollapsed] = useState(false),
    [full, setFull] = useState(false);
  const [hover, setHover] = useState<string|null>(null),
    [hotEdge, setHotEdge] = useState<string|null>(null);
  const [layout, setLayout] = useState<{id:string;error?:string;positions?:Map<string,{x:number;y:number}>;paths?:Map<string,string>}|null>(null);
  const [present, setPresent] = useState(false),
    [mini, setMini] = useState(false);
  const expanded = mode !== "ecosystem",
    governance = mode === "governance";
  const setExpanded = (value: boolean) => setMode(value ? "dependencies" : "ecosystem");
  useEffect(() => {
    if (!full && !present) return;
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (present) setPresent(false);
        else setFull(false);
      }
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [full, present]);
  const [compat, setCompat] = useState(false);
  const model = useMemo(
    () => mapRelations(report, buildGraphModel(report), compat),
    [report, compat],
  );
  const detailRef = useRef<HTMLElement>(null);
  const viewport = useViewport();
  const narrow = parseInt(viewport, 10) < 680;
  const [query, setQuery] = useState(""),
    [tool, setTool] = useState("all"),
    [kind, setKind] = useState("all");
  const [category, setCategory] = useState("all"),
    [page, setPage] = useState(0);
  const [selected, setSelected] = useState<string|null>(null),
    [relation, setRelation] = useState<string|null>(null),
    [bundle, setBundle] = useState<string[]>([]),
    [bundlePage, setBundlePage] = useState(0);
  const [focus, setFocus] = useState(false);
  const scope = useMemo(
    () => (tool === "all" ? null : toolScope(model, tool)),
    [model, tool],
  );
  const visible = useMemo(
    () =>
      model.elements.filter(
        (item) =>
          (!scope || scope.visibleIds.has(item.id)) &&
          [item.name, item.description, item.path]
            .join(" ")
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [model, scope, query],
  );
  const allRelations = useMemo(
    () =>
      (scope
        ? scope.relations
        : [
            ...model.relations,
            ...model.availableRelations,
            ...model.referenceRelations,
          ]
      ).filter((edge) => kind === "all" || relationKind(edge) === kind),
    [scope, model, kind],
  );
  const relationsById = useMemo(
    () => new Map(allRelations.map((edge) => [edge.id, edge])),
    [allRelations],
  );
  // A detail page exposes twelve real components. Others remain reachable through search and pages.
  const { groups, tools, matching, pageItems, nodes, edges, signature } =
    useMemo(() => {
      const ids = new Set(visible.map((item) => item.id));
      const groups = model.groups
        .map((group) => ({
          ...group,
          items: group.items.filter((item: Fields) => ids.has(item.id)),
        }))
        .filter((group) => group.items.length);
      const tools = model.tools.filter(
        (item) => tool === "all" || item.id === tool,
      );
      const matching =
        category === "all"
          ? visible
          : groups.find((group) => group.id === category)?.items || [];
      const pageItems = matching.slice(
        page * PAGE_SIZE,
        (page + 1) * PAGE_SIZE,
      );
      const nodes = expanded ? [...tools, ...pageItems] : [...tools, ...groups];
      const nodeIds = new Set(nodes.map((item) => item.id));
      const edges = mapRoutes(
        allRelations,
        expanded ? new Map() : model.groupFor,
        nodeIds,
      );
      const signature = JSON.stringify([
        mode,
        nodes.map((n) => n.id),
        edges.map((e) => [e.id, e.source_id, e.target_id]),
      ]);

      return { groups, tools, matching, pageItems, nodes, edges, signature };
    }, [visible, model, tool, category, page, mode, allRelations]);
  const ready = !expanded || layout?.id === signature;
  const layoutError = expanded && ready && layout?.error;
  useEffect(() => {
    if (!expanded || ready) return;
    let active = true;
    layered(nodes, edges, mode === "architecture" ? "DOWN" : "RIGHT")
      .then((result) => {
        if (active) setLayout({ id: signature, ...result });
      })
      .catch((error) => {
        if (active) setLayout({ id: signature, error: error.message });
      });
    return () => {
      active = false;
    };
  }, [signature, ready]);
  const storeKey = "atlas:filters:" + report.metadata.report_id;
  const loaded = useRef(false);
  useEffect(() => {
    loaded.current = false;
    let prefs: Fields|null = null;
    try {
      prefs = JSON.parse(sessionStorage.getItem(storeKey) || "null");
    } catch {}
    if (
      ["architecture", "ecosystem", "dependencies", "governance"].includes(
        prefs?.mode,
      )
    )
      setMode(prefs?.mode);
    setCompat(prefs?.compat === true);
    setTool(model.tools.some((x) => x.id === prefs?.tool) ? prefs?.tool : "all");
    setKind(Object.hasOwn(RELATION_LABELS, prefs?.kind) ? prefs?.kind : "all");
    setCategory(
      model.groups.some((x) => x.id === prefs?.category)
        ? prefs?.category
        : "all",
    );
    setQuery("");
    setPage(0);
    clearSelection();
  }, [storeKey]);
  useEffect(() => {
    if (loaded.current)
      try {
        sessionStorage.setItem(
          storeKey,
          JSON.stringify({ mode, tool, kind, category, compat }),
        );
      } catch {}
    loaded.current = true;
  }, [storeKey, mode, tool, kind, category, compat]);
  const clearSelection = () => {
    setSelected(null);
    setRelation(null);
    setBundle([]);
    setBundlePage(0);
    setFocus(false);
    setHover(null);
    setHotEdge(null);
  };
  const resetFilters = () => {
    setCompat(false);
    setQuery("");
    setTool("all");
    setKind("all");
    setCategory("all");
    setExpanded(false);
    setPage(0);
    setFocus(false);
    clearSelection();
  };
  const openCategory = (id: string) => {
    setCategory(id);
    if (!expanded) setExpanded(true);
    setPage(0);
    clearSelection();
  };
  const chooseItem = (item: Fields) => {
    setSelected(item.id);
    setRelation(null);
    setBundle([]);
  };
  const chooseEdge = (edge: Fields) => {
    setBundle(edge.members || edge.data?.members || [edge.id]);
    setBundlePage(0);
    setRelation((edge.members || edge.data?.members || [edge.id])[0]);
    setSelected(null);
    requestAnimationFrame(() => {
      detailRef.current?.focus({ preventScroll: true });
      if (window.innerWidth < 1350)
        detailRef.current?.scrollIntoView({
          block: "nearest",
          behavior: "instant",
        });
    });
  };
  const path = useMemo(() => {
    const clients = new Set<string>(model.tools.map((item) => item.id));
    const edge = relation ? relationsById.get(relation) : undefined;
    if (edge) return trace(allRelations, edge, clients);
    if (selected) return upstream(allRelations, selected, clients);
    return [];
  }, [relation, selected, model, allRelations, relationsById]);
  const hot = edges.find((e) => e.id === hotEdge);
  const highlighted = hot ? null : hover || selected;
  const visualPath = path.map((id) =>
    expanded ? id : model.groupFor.get(id) || id,
  );
  const neighbors = new Set([highlighted, ...visualPath]);
  for (const e of edges)
    if (
      e.source_id === highlighted ||
      e.target_id === highlighted ||
      hotEdge === e.id
    ) {
      neighbors.add(e.source_id);
      neighbors.add(e.target_id);
    }
  // Keep the rest of the map steady as the pointer crosses adjacent routes.
  const dim = focus && (selected || relation);
  const overview = useMemo(
    () => ecosystem(tools, groups, narrow),
    [tools, groups, narrow],
  );
  const locale = getLocale();
  const { baseNodes, curves } = useMemo(() => {
    const boxes = new Map();
    const flowNodes = nodes.map((item) => {
      const position = (expanded ? layout?.positions : overview)?.get(
        item.id,
      ) || { x: 0, y: 0 };
      const size = nodeSize(item);
      boxes.set(item.id, { ...position, ...size });
      const isTool = tools.includes(item),
        info = analysis.items.get(item.id);
      const category = item.category || categoryFor(item);
      const subtitle =
        item.kind === "group"
          ? t(hints[category as keyof typeof hints] || item.description)
          : isTool
            ? t(
                item.properties?.detection_basis === "workspace_directory"
                  ? "Dedotto dalle cartelle"
                  : item.properties?.detection_signals?.length
                    ? "Rilevato nel workspace"
                    : "Dichiarato nelle impostazioni",
              )
            : item.path || item.description;
      const status = governance && info?.status;
      const toolId = isTool ? item.properties?.tool_id : null;
      // The cards have fixed layout dimensions. Keep React Flow's handle bounds
      // when hover or selection replaces the controlled node objects.
      return {
        id: item.id,
        type: "resource",
        position,
        measured: size,
        data: {
          label:
            item.kind === "group"
              ? t(shortLabels[category as keyof typeof shortLabels] || item.name)
              : item.name,
          count: item.items?.length,
          category,
          toolId,
          isTool,
          status,
          color: isTool
            ? ({
                codex: "#40d6bc",
                claude_code: "#f59c79",
                github_copilot: "#ae9bfc",
               } as Record<string,string>)[toolId] || palette.centralTool.background
            : componentColor(item, palette),
          subtitle: status
            ? [t(states[status as keyof typeof states][0]), t(changeLabels[info.change as keyof typeof changeLabels])]
                .filter(Boolean)
                .join(" · ")
            : subtitle,
        },
        style: size,
        draggable: false,
        ariaLabel: item.name,
      };
    });
    const top = 52 - Math.min(0, ...flowNodes.map((n) => n.position.y));
    const curves = new Map(
      edges.map((edge) => [
        edge.id,
        expanded
          ? layout?.paths?.get(edge.id)
          : radialPath(
              { ...boxes.get(edge.source_id), top },
              boxes.get(edge.target_id),
              0,
            ),
      ]),
    );
    return { baseNodes: flowNodes, curves };
  }, [
    nodes,
    edges,
    layout,
    expanded,
    overview,
    tools,
    analysis,
    governance,
    palette,
    locale,
  ]);
  const flowNodes = baseNodes.map((n) => ({
    ...n,
    selected: selected === n.id,
    style: { ...n.style, opacity: dim && !neighbors.has(n.id) ? 0.24 : 1 },
  }));
  const flowEdges = edges.map((edge) => {
    const i = visualPath.indexOf(edge.source_id);
    const active =
      (i >= 0 && visualPath[i + 1] === edge.target_id) ||
      hotEdge === edge.id ||
      edge.source_id === highlighted ||
      edge.target_id === highlighted ||
      edge.id === relation ||
      edge.members?.includes(relation);
    const color = active ? "var(--ui-accent)" : inks[relationKind(edge) as keyof typeof inks];
    const curve = curves.get(edge.id);
    return {
      id: edge.id,
      source: edge.source_id,
      target: edge.target_id,
      type: "route",
      data: { path: curve || "M0 0", members: edge.members || [edge.id] },
      style: {
        stroke: color,
        strokeWidth: active ? 3 : 1.9,
        opacity: dim && !active ? 0.1 : 1,
        strokeDasharray: patterns[relationKind(edge) as keyof typeof patterns],
      },
      markerEnd: { type: MarkerType.ArrowClosed, color, width: 14, height: 14 },
      selected: false,
      ariaLabel:
        t(RELATION_LABELS[relationKind(edge) as keyof typeof RELATION_LABELS]) +
        ": " +
        nodes.find((n) => n.id === edge.source_id)?.name +
        " → " +
        (nodes.find((n) => n.id === edge.target_id)?.name || edge.target_id),
    };
  });
  const nodeNames = new Map(
    nodes.map((item) => [item.id, item.kind==="group"?t(shortLabels[item.category as keyof typeof shortLabels] || item.name):item.name]),
  );
  const detail = selected ? model.byId.get(selected) : undefined,
    group = groups.find((item) => item.id === selected);
  const related = detail
    ? allRelations.filter(
        (edge) => edge.source_id === detail.id || edge.target_id === detail.id,
      )
    : [];
  return (
    <section
      className={
        "atlas" +
        (present ? " presenting" : "") +
        (full || present ? " map-full" : "") +
        (collapsed || present ? " map-collapsed" : "")
      }
      data-report-id={report.metadata.report_id}
    >
      <header className="atlas-heading">
        <div>
          <h1>{report.workspace.name}</h1>
          <p>
            {new Date(report.metadata.created_at).toLocaleString(getLocale())} ·
            AWDF 2.0
          </p>
        </div>
        <div className="atlas-summary">
          <span>
            <b>{model.tools.length}</b>
            {t("Tool AI")}
          </span>
          <span>
            <b>{model.elements.length}</b>
            {t("elementi")}
          </span>
          <span>
            <b>{model.groups.length}</b>
            {t("Categorie")}
          </span>
        </div>
        <div className="map-actions">
          <button aria-pressed={present} onClick={() => setPresent(!present)}>
            {t(present ? "Esci" : "Presentazione")}
          </button>
          <button
            disabled={!ready || !!layoutError || !flowNodes.length}
            onClick={() => saveSvg(diagram(flowNodes, flowEdges))}
          >
            {t("Esporta vista SVG")}
          </button>
          <button aria-pressed={mini} onClick={() => setMini(!mini)}>
            {t("Minimappa")}
          </button>
          <button
            aria-pressed={timeline || governance}
            disabled={governance}
            onClick={() => setTimeline(!timeline)}
          >
            {t("Cronologia")} · {index + 1}/{versions.length}
          </button>
          <button onClick={() => setFull(!full)}>
            {t(full ? "Esci da schermo intero" : "Schermo intero")}
          </button>
        </div>
      </header>
      {(timeline || governance) && (
        <MapHistory
          versions={versions}
          index={index}
          select={setIndex}
          extend={(list) => {
            setVersions(list);
            setIndex(list.length - 1);
          }}
          review={review}
          update={(value) =>
            setReviews({ ...reviews, [report.metadata.report_id]: value })
          }
          analysis={analysis}
          governance={governance}
        />
      )}
      <div className="atlas-layout">
        <aside className="atlas-inventory" hidden={collapsed || present}>
          <SearchField
            id="map-search"
            label={t("Cerca elementi")}
            placeholder={t("Nome, percorso o istruzione")}
            value={query}
            onChange={(value) => {
              setQuery(value);
              setPage(0);
              clearSelection();
            }}
          />
          <label htmlFor="map-tool">{t("Tool AI")}</label>
          <select
            id="map-tool"
            value={tool}
            onChange={(event) => {
              setTool(event.target.value);
              setPage(0);
              clearSelection();
            }}
          >
            <option value="all">{t("Tutti")}</option>
            {model.tools.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <label htmlFor="map-kind">{t("Relazioni")}</label>
          <select
            id="map-kind"
            value={kind}
            onChange={(event) => {
              setKind(event.target.value);
              clearSelection();
            }}
          >
            <option value="all">{t("Tutte")}</option>
            {Object.entries(RELATION_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {t(label)}
              </option>
            ))}
          </select>
          {model.conditional.length > 0 && (
            <label className="map-compat">
              <input
                type="checkbox"
                checked={compat}
                onChange={(e) => {
                  setCompat(e.target.checked);
                  setPage(0);
                  clearSelection();
                }}
              />{" "}
              {t("Compatibilità condizionali")} ({model.conditional.length})
            </label>
          )}
          <div className="atlas-section-label">
            {t("Categorie")}
            <button onClick={resetFilters}>{t("Reset")}</button>
          </div>
          <div className="atlas-category-list">
            <button
              aria-pressed={category === "all"}
              onClick={() => {
                setCategory("all");
                setPage(0);
                clearSelection();
              }}
            >
              {t("Tutti gli elementi")}
              <b>{visible.length.toLocaleString()}</b>
            </button>
            {groups.map((group) => (
              <button
                key={group.id}
                aria-pressed={category === group.id}
                onClick={() => openCategory(group.id)}
              >
                <span>{t(shortLabels[group.category as keyof typeof shortLabels] || group.name)}</span>
                <b>{group.items.length.toLocaleString()}</b>
              </button>
            ))}
          </div>
          <div className="atlas-section-label">
            {t("Elementi")}
            <span>
              {matching.length
                ? `${page * PAGE_SIZE + 1}–${Math.min((page + 1) * PAGE_SIZE, matching.length)} / ${matching.length}`
                : "0"}
            </span>
          </div>
          <div className="atlas-inventory-list">
            {pageItems.map((item: Fields) => (
              <button
                key={item.id}
                aria-pressed={selected === item.id}
                onClick={() => chooseItem(item)}
              >
                <strong>{item.name}</strong>
                <small title={item.path}>{item.path || item.kind}</small>
              </button>
            ))}
            {!matching.length && (
              <p>{t("Nessun elemento corrisponde ai filtri.")}</p>
            )}
          </div>
          <Pagination
            page={page}
            total={matching.length}
            onChange={(value) => {
              setPage(value);
              clearSelection();
            }}
          />
        </aside>
        <div className="atlas-map">
          <header className="atlas-map-top">
            <button
              className="map-toggle"
              title={t(collapsed ? "Mostra filtri" : "Nascondi filtri")}
              aria-label={t(collapsed ? "Mostra filtri" : "Nascondi filtri")}
              onClick={() => setCollapsed(!collapsed)}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <rect x="2" y="3" width="16" height="14" rx="2" />
                <path d="M8 3v14" />
              </svg>
            </button>
            <div className="map-switch">
              {Object.entries({
                ecosystem: "Ecosistema",
                architecture: "Architettura",
                dependencies: "Dipendenze",
                governance: "Governance",
              }).map(([id, name]) => (
                <button
                  key={id}
                  aria-pressed={mode === id}
                  onClick={() => {
                    setMode(id);
                    setCategory("all");
                    setPage(0);
                    clearSelection();
                  }}
                >
                  {t(name)}
                </button>
              ))}
            </div>
            <button
              aria-pressed={focus}
              disabled={!selected && !relation}
              onClick={() => setFocus(!focus)}
            >
              {t("Focus collegamenti")}
            </button>
            <button
              onClick={() => {
                setExpanded(!expanded);
                clearSelection();
              }}
            >
              {expanded ? t("Panoramica") : t("Espandi elementi")}
            </button>
          </header>
          <section
            className="awdf-flow-panel"
            aria-busy={!ready}
            aria-label={t("Collegamenti del setup")}
          >
            {hot && (
              <span className="map-edge-hint">
                {nodeNames.get(hot.source_id)} → {nodeNames.get(hot.target_id)}{" "}
                · {hot.kinds.map((k: string) => t(RELATION_LABELS[k as keyof typeof RELATION_LABELS])).join(" · ")} (
                {hot.members.length})
              </span>
            )}
            {layoutError ? (
              <p className="atlas-map-state" role="alert">
                {t("Layout non disponibile")}: {layoutError}
              </p>
            ) : (
              <Canvas
                mini={mini && !present}
                colorMode={palette.mode}
                ready={ready}
                layoutId={viewKey(
                  report.metadata.report_id,
                  signature + viewport + full + collapsed + present,
                )}
                padding={expanded || narrow ? 0.09 : 0.18}
                nodes={flowNodes}
                edges={flowEdges}
                onNodeMouseEnter={(_, n) => setHover(n.id)}
                onNodeMouseLeave={() => setHover(null)}
                onEdgeMouseEnter={(_, e) => setHotEdge(e.id)}
                onEdgeMouseLeave={() => setHotEdge(null)}
                onPaneClick={clearSelection}
                onNodeClick={(_, node) => chooseItem(node)}
                onEdgeClick={(_, edge) => chooseEdge(edge)}
              />
            )}
          </section>
          <footer className="atlas-map-legend">
            {Object.entries(RELATION_LABELS).map(([value, label]) => (
              <span key={value}>
                <i className={value} style={{ color: inks[value as keyof typeof inks] }} />
                {t(label)}
              </span>
            ))}
            <p>
              {expanded
                ? `${pageItems.length} / ${matching.length} ${t("elementi")} · ${edges.length} ${t("collegamenti visibili")}`
                : `${edges.length} ${t("collegamenti tra gruppi")}`}{" "}
              · {t("Trascina per spostarti · rotella per lo zoom")}
            </p>
          </footer>
          <details className="atlas-visible-connections">
            <summary>
              {t("Collegamenti mostrati")} · {edges.length}
            </summary>
            <div>
              {edges.map((edge) => (
                <button key={edge.id} onClick={() => chooseEdge(edge)}>
                  <strong>
                    {nodeNames.get(edge.source_id)} →{" "}
                    {nodeNames.get(edge.target_id)}
                  </strong>
                  <span>
                    {edge.kinds.map((k: string) => t(RELATION_LABELS[k as keyof typeof RELATION_LABELS])).join(" · ")} ·{" "}
                    {edge.members.length} · {t("Mostra origine")}
                  </span>
                </button>
              ))}
            </div>
          </details>
        </div>
        <aside
          ref={detailRef}
          tabIndex={-1}
          className="atlas-detail"
          aria-label={t("Dettagli")}
        >
          <p className="eyebrow">{t("DETTAGLI E PROVE")}</p>
          {path.length > 1 && (
            <div className="trace">
              <strong>{t("Perché è collegato?")}</strong>
              <p>{path.map((id) => model.byId.get(id)?.name).join(" → ")}</p>
            </div>
          )}
          {bundle.length ? (
            <>
              <h2>{t("Collegamenti del gruppo")}</h2>
              <p>
                {bundle.length}{" "}
                {t("relazioni originali, ognuna con le proprie prove.")}
              </p>
              <div className="atlas-relation-list">
                {bundle
                  .slice(bundlePage * PAGE_SIZE, (bundlePage + 1) * PAGE_SIZE)
                  .map((id) => {
                    const edge = relationsById.get(id);
                    return (
                      edge && (
                        <button
                          key={id}
                          aria-pressed={relation === id}
                          onClick={() => setRelation(id)}
                        >
                          <small>
                            {t(RELATION_LABELS[relationKind(edge) as keyof typeof RELATION_LABELS])}
                          </small>
                          <strong>
                            {model.byId.get(edge.source_id)?.name} →{" "}
                            {model.byId.get(edge.target_id)?.name}
                          </strong>
                        </button>
                      )
                    );
                  })}
              </div>
              <Pagination
                page={bundlePage}
                total={bundle.length}
                onChange={setBundlePage}
              />
              <RelationshipPanel
                report={{ ...report, relationships: allRelations }}
                relationshipId={relation}
              />
            </>
          ) : group ? (
            <>
              <h2>{t(group.name)}</h2>
              <p>{t(group.description)}</p>
              <p className="atlas-detail-count">
                <b>{group.items.length.toLocaleString()}</b> {t("elementi")}
              </p>
              <button
                className="atlas-explore"
                onClick={() => openCategory(group.id)}
              >
                {t("Esplora categoria")} →
              </button>
            </>
          ) : detail ? (
            <>
              <h2>{detail.name}</h2>
              {governance && analysis.items.has(detail.id) && (
                <p>
                  {t(states[analysis.items.get(detail.id).status as keyof typeof states][0])} ·{" "}
                  {analysis.items.get(detail.id).reason ||
                    t("Nessuna decisione esplicita")}
                </p>
              )}
              <p>{detail.description}</p>
              {detail.path && <code className="atlas-path">{detail.path}</code>}
              <ToolOrigins item={detail} report={report} />
              <ContractPanel report={report} targetId={detail.id} />
              <RelationshipPanel
                report={{ ...report, relationships: related }}
                targetId={detail.id}
              />
            </>
          ) : (
            <>
              <h2>{t("Da dove vuoi partire?")}</h2>
              <ol className="atlas-reading-guide">
                <li>
                  <b>{t("Scegli il tool")}</b>
                  <span>
                    {t("Filtra le capacità collegate al tuo assistente.")}
                  </span>
                </li>
                <li>
                  <b>{t("Apri una categoria")}</b>
                  <span>
                    {t("Skills, regole, plugin e server restano separati.")}
                  </span>
                </li>
                <li>
                  <b>{t("Leggi le prove")}</b>
                  <span>
                    {t(
                      "Seleziona un elemento o una linea per risalire alla fonte.",
                    )}
                  </span>
                </li>
              </ol>
              <p className="atlas-guidance">
                {t(
                  "Disponibile non significa eseguito. La mappa descrive il setup; le esecuzioni osservate hanno una vista dedicata.",
                )}
              </p>
            </>
          )}
        </aside>
      </div>
    </section>
  );
}
