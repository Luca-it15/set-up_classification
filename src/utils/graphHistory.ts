import type { Fields, Report } from "../domain.ts";
import { dependencyReview } from "../graph/dependencies.ts";
import { mapRelations, buildGraphModel } from "./graphModel.ts";
import { inspectSetup } from "../evaluator/aiSef.ts";

export const states = {
  confirmed: ["Confermato", "#34d399"],
  reference: ["Riferimento", "#60a5fa"],
  changed: ["Da valutare", "#facc15"],
  risk: ["Riesame rischio", "#fb923c"],
  violation: ["Violazione confermata", "#fb7185"],
  unknown: ["Non verificato", "#94a3b8"],
};
export const changeLabels = {
  added: "Aggiunto",
  modified: "Modificato",
  removed: "Rimosso",
};
const key = (row: Fields) => JSON.stringify([row.kind, row.path, row.name]);

export function orderedHistory(current: Report, history: Report[]) {
  const versions = new Map();
  for (const entry of [...history, current]) {
    if (entry !== current) inspectSetup(current, entry);
    const id = entry.metadata.report_id;
    if (versions.has(id)) throw Error("Report già presente nella cronologia");
    versions.set(id, entry);
  }
  return [...versions.values()].sort(
    (a, b) =>
      Date.parse(a.metadata.created_at) - Date.parse(b.metadata.created_at),
  );
}

export function checkReview(report: Report, input: Fields) {
  const snap = report.extensions["org.awdf.description"].snapshot;
  if (
    input?.format === "ai-sef-inspection" &&
    input.version === 1 &&
    input.current?.snapshot_id === snap.id &&
    input.current.report_id === report.metadata.report_id &&
    Array.isArray(input.checks) &&
    input.checks.every(
      (c) => typeof c.path === "string" && typeof c.review === "boolean",
    )
  ) {
    return { checks: input.checks, decisions: [] };
  }
  if (
    input?.format === "atlas-review" &&
    input.snapshot_id === snap.id &&
    input.report_id === report.metadata.report_id &&
    Array.isArray(input.decisions) &&
    new Set(input.decisions.map((d) => d.id)).size === input.decisions.length &&
    input.decisions.every(
      (d) =>
        report.components.some((c) => c.id === d.id) &&
        Object.hasOwn(states, d.status) &&
        typeof d.reason === "string" &&
        d.reason.trim(),
    )
  )
    return { checks: [], decisions: input.decisions };
  throw Error("Verifica formato, report e snapshot della review.");
}

export function graphChanges(report: Report, previous: Report|null|undefined, review: Fields|null = null) {
  const result = inspectSetup(report, previous);
  const changes = result.changes || [];
  const byKey = new Map(
    changes.map((c, i) => [key((c.after || c.before)[0]), i]),
  );
  const risk = new Set<number>(
    result.materiality.axes
      .filter((a) => a.priority === "risk_review")
      .flatMap((a) => a.evidence),
  );
  const flagged = new Set(
    review?.checks.filter((c: Fields) => c.review).map((c: Fields) => c.path),
  );
  const decisions = new Map<
    string,
    { status: keyof typeof states; reason: string }
  >(review?.decisions.map((d: Fields) => [d.id, d]));
  const items = new Map();
  for (const row of result.manifest) {
    if (!row.id) continue;
    const index = byKey.get(key(row)),
      decision = decisions.get(row.id);
    const status =
      decision?.status ||
      (index!=null && risk.has(index)
        ? "risk"
        : flagged.has(row.path) || index != null
          ? "changed"
          : "unknown");
    items.set(row.id, {
      status,
      change: index==null?undefined:changes[index]?.change,
      reason: decision?.reason,
    });
  }
  const project = (r: Report) => mapRelations(r, buildGraphModel(r));
  const dependencies = dependencyReview(
    project(report),
    previous ? project(previous) : undefined,
  );
  return {
    items,
    changes,
    flagged,
    dependencies,
    axes: result.materiality.axes.filter((a) => a.priority),
  };
}
