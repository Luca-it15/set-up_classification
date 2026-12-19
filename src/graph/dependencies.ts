type Resource = {
  id: string;
  kind?: string;
  name: string;
  path?: string;
  properties?: { tool_id?: string; conflictsWith?: string[] };
};
type Edge = {
  source_id: string;
  target_id: string;
  type: string;
  properties?: { consumer_id?: string; relation_kind?: string };
};
type Model = {
  components: Resource[];
  relations: Edge[];
  availableRelations: Edge[];
  referenceRelations: Edge[];
};
function connections(m: Model) {
  const keys = new Map(
    m.components.map((c) => [
      c.id,
      [c.kind, c.path, c.name, c.properties?.tool_id],
    ]),
  );
  const result = new Map<string, string>();
  for (const e of [
    ...m.relations,
    ...m.availableRelations,
    ...m.referenceRelations,
  ]) {
    const a = keys.get(e.source_id),
      b = keys.get(e.target_id);
    if (!a || !b) continue;
    const owner = keys.get(e.properties?.consumer_id || "");
    const key = JSON.stringify([
      a,
      b,
      e.properties?.relation_kind || e.type,
      owner,
    ]);
    const label = (c: typeof a | undefined) =>
      c?.[0] === "tool" ? c[2] : c?.[1] || c?.[2];
    result.set(
      key,
      [label(owner), label(a), label(b)].filter(Boolean).join(" → "),
    );
  }
  return result;
}
export function dependencyReview(current: Model, previous?: Model) {
  const conflicts = new Set<string>();
  for (const c of current.components) {
    for (const path of c.properties?.conflictsWith || [])
      conflicts.add([c.path || c.name, path].sort().join(" ↔ "));
  }
  const now = connections(current),
    before = previous ? connections(previous) : now;
  const diff = (a: Map<string, string>, b: Map<string, string>) =>
    [...a].filter(([key]) => !b.has(key)).map(([, label]) => label);
  return {
    added: diff(now, before),
    removed: diff(before, now),
    conflicts: [...conflicts],
  };
}
