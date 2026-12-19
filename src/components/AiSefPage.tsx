import { t } from "../i18n/index.ts";
import type { Fields, Report } from "../domain.ts";
import { useMemo, useState } from "react";
import { inspectSetup, sourceNote } from "../evaluator/aiSef.ts";
import { download, validateAwdfAsync } from "../utils/appUtils.ts";
import { saveText } from "../utils/download.ts";
import { statusLabel } from "./ContentControls.tsx";

const statuses = {
  candidate: "Da confermare",
  declared_change: "Variazione dichiarata",
  declared_same: "Invariato secondo il team",
  unknown: "Non determinabile",
};
const labels = {
  added: "Aggiunto",
  removed: "Rimosso",
  modified: "Modificato",
};
export function AiSefPage({
  report,
  active,
}: {
  report: Report;
  active: boolean;
}) {
  const [previous, setPrevious] = useState<Report | null>(null);
  const [context, setContext] = useState<Fields | null>(null);
  const [policy, setPolicy] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [setup, setSetup] = useState("");
  const result = useMemo(
    () => (active ? inspectSetup(report, previous, policy, context) : null),
    [active, report, previous, policy, context],
  );
  if (!active || !result) return null;
  async function load(
    event: React.ChangeEvent<HTMLInputElement>,
    isPolicy: boolean | "context",
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      const value = JSON.parse(await file.text());
      if (isPolicy === "context") {
        if (!value?.current) throw Error("Manca il contesto corrente");
        inspectSetup(report, previous, policy, value);
        setContext(value);
        setSetup(value.current.setup_id);
      } else if (isPolicy) {
        inspectSetup(report, previous, value, context);
        setPolicy(value);
      } else {
        const candidate = await validateAwdfAsync(value);
        inspectSetup(report, candidate, policy, context);
        setPrevious(candidate);
      }
      setError("");
    } catch (cause) {
      const e = cause instanceof Error ? cause : new Error(String(cause));
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="evaluation-page sef-page">
      <header className="evaluation-hero">
        <div>
          <p className="eyebrow">AI-SEF · Setup Review</p>
          <h1>{t("Evidenze tecniche")}</h1>
          <p>
            {result.current.workspace} · {result.current.created_at}
          </p>
          <p>
            {result.manifest.length} {t("elementi ·")} {result.unverified}{" "}
            {t("aspetti non verificati")}
          </p>
        </div>
      </header>
      <div className="rule-list">
        <section className="rule-card">
          <h2>{t("Cambiamenti da valutare")}</h2>
          <label>
            {t("Report precedente")}{" "}
            <input
              type="file"
              accept=".awdf,.json"
              disabled={busy}
              onChange={(e) => load(e, false)}
            />
          </label>
          {previous && result.previous && result.changes ? (
            <>
              <p>
                {t("Confronto con")} {result.previous.created_at} ·{" "}
                {result.changes.length} {t("differenze")}
              </p>
              <button
                disabled={busy}
                onClick={() => {
                  setPrevious(null);
                  if (context) setContext({ current: context.current });
                }}
              >
                {t("Rimuovi confronto")}
              </button>
              {result.changes.map((c, i) => {
                const r = (c.after || c.before)[0];
                return (
                  <p key={i}>
                    <strong>
                      #{i + 1} · {t(labels[c.change as keyof typeof labels])}
                    </strong>{" "}
                    · {r.name} · {r.path}
                  </p>
                );
              })}
              {result.snapshot_changed && (
                <p>
                  {t(
                    "Lo snapshot è cambiato. Controlla anche il contesto e le relazioni.",
                  )}
                </p>
              )}
            </>
          ) : (
            <p>
              {t(
                "Carica una scansione precedente dello stesso progetto e della stessa famiglia di task.",
              )}
            </p>
          )}
          {error && (
            <p role="alert">
              {t("Importazione rifiutata.")}{" "}
              {error.startsWith("Campo non valido · ")
                ? t("Campo non valido") + error.slice("Campo non valido".length)
                : t(error)}
            </p>
          )}
        </section>
        <section className="rule-card">
          <h2>{t("Materialità delle modifiche")}</h2>
          <div className="sef-actions">
            <label>
              {t("Contesto del team")}{" "}
              <input
                disabled={busy}
                type="file"
                accept=".json"
                onChange={(e) => load(e, "context")}
              />
            </label>
            <button
              onClick={() =>
                download(
                  {
                    current: {
                      setup_id: "TEAM-BUGFIX",
                      team: "Team",
                      task_family: "Bugfix",
                      version: "1.0",
                    },
                  },
                  "contesto.json",
                )
              }
            >
              {t("Modello JSON")}
            </button>
            {context && (
              <button
                disabled={busy}
                onClick={() => {
                  setContext(null);
                  setSetup("");
                }}
              >
                {t("Rimuovi contesto")}
              </button>
            )}
          </div>
          {context ? (
            <p>
              {context.current.team} · {setup} · {context.current.task_family} ·{" "}
              {context.current.version}
            </p>
          ) : (
            <p>
              {t(
                "Per la dashboard compila il modello e caricalo prima di esportare il JSON. Se contiene anche previous, carica prima il report precedente.",
              )}
            </p>
          )}
          <div className="sef-scroll">
            <table>
              <thead>
                <tr>
                  <th>{t("Dimensione")}</th>
                  <th>{t("Esito")}</th>
                  <th>{t("Differenze")}</th>
                  <th>{t("Azione suggerita")}</th>
                </tr>
              </thead>
              <tbody>
                {result.materiality.axes.map((a) => (
                  <tr key={a.key}>
                    <td>{t(a.label)}</td>
                    <td>{t(statuses[a.status as keyof typeof statuses])}</td>
                    <td>
                      {(a.evidence ?? [])
                        .map((n) => "#" + (n + 1))
                        .join(", ") || "—"}
                    </td>
                    <td>
                      {a.priority === "risk_review"
                        ? t("Riesaminare il rischio")
                        : a.priority
                          ? "Verificare la versione"
                          : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!!result.materiality.other.length && (
            <p>
              {t("Da classificare manualmente ·")}{" "}
              {result.materiality.other.map((n) => "#" + (n + 1)).join(", ")}
            </p>
          )}
        </section>
        <details className="rule-card">
          <summary>
            {t("Manifest tecnico ·")} {result.manifest.length}
          </summary>
          {result.manifest.map((r, i) => (
            <p key={i}>
              <strong>{r.field}</strong> · {r.name} · {r.path}
            </p>
          ))}
        </details>
        <section className="rule-card">
          <h2>{t("Controlli")}</h2>
          {result.static_checks.results.map((r) => (
            <p key={r.rule_id}>
              {r.rule_id} · {statusLabel(r.outcome)}
            </p>
          ))}
          <label>
            {t("Regole sui percorsi")}{" "}
            <input
              type="file"
              accept=".json"
              disabled={busy}
              onChange={(e) => load(e, true)}
            />
          </label>
          <p>
            {t("Formato JSON ·")}{" "}
            <code>{'{"required":["AGENTS.md"],"forbidden":[]}'}</code>
          </p>
          {result.checks.map((c, i) => (
            <p key={i}>
              {c.rule} · {c.path} ·{" "}
              {c.review ? t("Da verificare") : t("Riscontro atteso")}
            </p>
          ))}
          {result.checks.length > 0 && (
            <button disabled={busy} onClick={() => setPolicy({})}>
              {t("Rimuovi regole")}
            </button>
          )}
        </section>
        <section className="rule-card">
          <h2>{t("Prepara la review")}</h2>
          {result.limits.map((l) => (
            <p key={l}>{t(l)}</p>
          ))}
          <p>
            {t(
              "Gli export includono nomi e percorsi. Verifica che siano condivisibili.",
            )}
          </p>
          <div className="header-actions">
            <button
              disabled={busy}
              onClick={() => download(result, "ai-sef-inspection.json")}
            >
              {t("Esporta JSON")}
            </button>
            <label>
              Setup ID{" "}
              <input
                readOnly={!!context}
                value={setup}
                placeholder="TEAM-BUGFIX"
                onChange={(e) => setSetup(e.target.value)}
              />
            </label>
            <button
              disabled={
                busy || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(setup)
              }
              onClick={() =>
                saveText(sourceNote(result, setup), "awdf-" + setup + ".md")
              }
            >
              {t("Scarica nota Markdown")}
            </button>
          </div>
        </section>
      </div>
    </section>
  );
}
