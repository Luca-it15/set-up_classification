import type { Fields, Report } from "../domain.ts";
import { getLocale, t } from "../i18n/index.ts";
import { useState } from "react";
import { validateAwdfAsync } from "../utils/appUtils.ts";
import {
  orderedHistory,
  checkReview,
  changeLabels,
  states,
} from "../utils/graphHistory.ts";

export function MapHistory({
  versions,
  index,
  select,
  extend,
  review,
  update,
  analysis,
  governance,
}: { versions: Report[]; index: number; select: (index:number)=>void; extend: (versions:Report[])=>void; review?: Fields | null; update: (review:Fields|null)=>void; analysis: Fields; governance: boolean }) {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function load(e: React.ChangeEvent<HTMLInputElement>, isReview: boolean) {
    const files = [...(e.target.files??[])];
    e.target.value = "";
    if (!files.length) return;
    setBusy(true);
    try {
      const values = await Promise.all(
        files.map(async (file) => JSON.parse(await file.text())),
      );
      if (isReview) update(checkReview(versions[index], values[0]));
      else
        extend(
          orderedHistory(versions[versions.length-1], [
            ...versions.slice(0, -1),
            ...(await Promise.all(values.map(validateAwdfAsync))),
          ]),
        );
      setError("");
    } catch (cause) { const err = cause instanceof Error ? cause : new Error(String(cause));
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="map-history">
      <div className="map-dates">
        <label>
          Snapshot{" "}
          <select
            disabled={busy}
            value={index}
            onChange={(e) => select(Number(e.target.value))}
          >
            {versions.map((r, i) => (
              <option key={r.metadata.report_id} value={i}>
                {i + 1} ·{" "}
                {new Date(r.metadata.created_at).toLocaleString(getLocale())}
              </option>
            ))}
          </select>
        </label>
        {versions.length > 1 && (
          <input
            type="range"
            min="0"
            max={versions.length - 1}
            aria-label={t("Scorri cronologia")}
            disabled={busy}
            value={index}
            onChange={(e) => select(Number(e.target.value))}
          />
        )}
        <label className="map-file">
          + Snapshot
          <input
            type="file"
            multiple
            accept=".awdf,.json"
            disabled={busy}
            onChange={(e) => load(e, false)}
          />
        </label>
        {governance && (
          <label className="map-file">
            + Review AI-SEF
            <input
              type="file"
              accept=".json"
              disabled={busy}
              onChange={(e) => load(e, true)}
            />
          </label>
        )}
        {review && (
          <button disabled={busy} onClick={() => update(null)}>
            {t("Rimuovi review")}
          </button>
        )}
        {index > 0 && (
          <details>
            <summary>
              {analysis.changes.length} {t("differenze da")} #{index}
            </summary>
            {analysis.changes.map((c: Fields, i: number) => {
              const row = (c.after || c.before)[0];
              return (
                <p key={i}>
                  <b>{t(changeLabels[c.change as keyof typeof changeLabels])}</b> · {row.name} · {row.path}
                </p>
              );
            })}
          </details>
        )}
      </div>
      {governance && (
        <div className="review-grid">
          {Object.entries(changeLabels).map(([key, label]) => {
            const rows = analysis.changes.filter((c: Fields) => c.change === key);
            return (
              <details key={key} className={key}>
                <summary>
                  {t(label)} · {rows.length}
                </summary>
                {rows.map((c: Fields, i: number) => (
                  <p key={i}>{(c.after || c.before)[0].path}</p>
                ))}
              </details>
            );
          })}
          {[
            [t("Dipendenze nuove"), analysis.dependencies.added],
            [t("Dipendenze") + " −", analysis.dependencies.removed],
            [t("Possibili conflitti"), analysis.dependencies.conflicts],
            [
              "AI-SEF",
              analysis.axes.map(
                (a: Fields) =>
                  t(a.label) +
                  " · " +
                  t(
                    a.priority === "risk_review"
                      ? "Riesame rischio"
                      : "Da valutare",
                  ),
              ),
            ],
          ].map(([label, rows]) => (
            <details key={label}>
              <summary>
                {label} · {rows.length}
              </summary>
              {rows.map((value: string, i: number) => (
                <p key={i}>{value}</p>
              ))}
            </details>
          ))}
        </div>
      )}
      {governance && (
        <div className="map-statuses">
          {Object.values(states).map(([name, color]) => (
            <span key={name}>
              <i style={{ background: color }} />
              {t(name)}
            </span>
          ))}
        </div>
      )}
      {review && (
        <p role="status">
          {t("Review caricata")} · {review.decisions.length} {t("decisioni")} ·{" "}
          {analysis.flagged.size} {t("percorsi da verificare")}{" "}
          {Array.from(analysis.flagged).join(", ")}
        </p>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
