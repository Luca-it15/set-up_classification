import type { Fields } from "../domain.ts";
import { getLocale, t } from "../i18n/index.ts";
import { useState } from "react";
import { dashboard, summarize } from "../evaluator/governance.ts";
import { download } from "../utils/appUtils.ts";

const mean = (metric: Fields, unit: string) =>
  metric.n
    ? metric.mean.toLocaleString(getLocale(), { maximumFractionDigits: 4 }) +
      " " +
      unit +
      " (n=" +
      metric.n +
      ")"
    : "—";
export function Organization({ active }: { active: boolean }) {
  const [records, setRecords] = useState<Fields[]>([]);
  const [pending, setPending] = useState(false);
  const [team, setTeam] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (!active) return null;
  const { setups, samples } = dashboard(records);
  const teams = [
    ...new Set([
      ...setups.map((s) => s.team),
      ...samples.map((s) => s.organization.team),
    ]),
  ].sort();
  const today = new Date().toLocaleDateString("sv-SE");
  const rows = setups.filter(
    (s) =>
      (!team || team === s.team) &&
      (!pending ||
        s.alerts ||
        s.candidates ||
        s.other ||
        (s.next_review && s.next_review < today)),
  );
  const runs = samples.filter((s) => !team || team === s.organization.team);
  const groups = summarize(runs);

  async function load(e: React.ChangeEvent<HTMLInputElement>) {
    const files = [...(e.target.files ?? [])];
    e.target.value = "";
    setBusy(true);
    try {
      const next = [
        ...records,
        ...(await Promise.all(
          files.map(async (f) => JSON.parse(await f.text())),
        )),
      ];
      dashboard(next);
      setRecords(next);
      setTeam("");
      setError("");
    } catch (cause) {
      const err = cause instanceof Error ? cause : new Error(String(cause));
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="evaluation-page sef-page">
      <header className="evaluation-hero">
        <div>
          <p className="eyebrow">AI-SEF · {t("Organizzazione")}</p>
          <h1>{t("Setup e risultati per team")}</h1>
          <p>
            {t(
              "Importa le ispezioni con contesto organizzativo e i benchmark JSON. I dati restano nella scheda fino al ricaricamento.",
            )}
          </p>
        </div>
      </header>
      <div className="sef-actions">
        <label>
          {t("Aggiungi dati")}{" "}
          <input
            type="file"
            multiple
            accept=".json"
            onChange={load}
            disabled={busy}
          />
        </label>
        <label>
          <input
            type="checkbox"
            checked={pending}
            onChange={(e) => setPending(e.target.checked)}
          />{" "}
          {t("Da valutare")} · setup
        </label>
        <label>
          {t("Team")}{" "}
          <select value={team} onChange={(e) => setTeam(e.target.value)}>
            <option value="">{t("Tutti")}</option>
            {teams.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <button
          disabled={!records.length || busy}
          onClick={() =>
            download(
              { setups: rows, benchmarks: groups },
              "ai-sef-dashboard.json",
            )
          }
        >
          {t("Esporta riepilogo")}
        </button>
        <button
          disabled={busy}
          onClick={() => {
            setPending(false);
            setRecords([]);
            setError("");
            setTeam("");
          }}
        >
          {t("Azzera")}
        </button>
      </div>
      {error && (
        <p role="alert">
          {t("Importazione rifiutata ·")}{" "}
          {error.startsWith("Campo non valido · ")
            ? t("Campo non valido") + error.slice("Campo non valido".length)
            : t(error)}
        </p>
      )}
      <div className="sef-metrics">
        {[
          ["Istanze", rows.length],
          [
            "Con modifiche da valutare",
            rows.filter((r) => r.candidates || r.other).length,
          ],
          [
            "Review scadute",
            rows.filter((r) => r.next_review && r.next_review < today).length,
          ],
          ["Prove", runs.length],
        ].map(([label, n]) => (
          <div className="rule-card" key={label}>
            <strong>{n}</strong>
            {t(String(label))}
          </div>
        ))}
      </div>
      <h2>{t("Ultima ispezione per istanza")}</h2>
      {!rows.length ? (
        <p>
          {t(
            "Esporta una ispezione dalla scheda AI-SEF dopo aver caricato il contesto del team.",
          )}
        </p>
      ) : (
        <div className="sef-scroll">
          <table>
            <thead>
              <tr>
                {[
                  "Team e setup",
                  "Attività",
                  "Versione",
                  "Rischio",
                  "Dimensioni variate o candidate",
                  "Ignote",
                  "Altre differenze",
                  "Regole da verificare",
                  "Prossima review",
                ].map((label) => (
                  <th key={label}>{t(label)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  <td>
                    {r.team} · {r.setup_id}
                  </td>
                  <td>{r.task_family}</td>
                  <td>
                    {r.version}
                    <br />
                    {r.date.slice(0, 10)}
                  </td>
                  <td>{r.risk_tier ?? "—"}</td>
                  <td>{r.candidates}</td>
                  <td>{r.unknown}</td>
                  <td>{r.other}</td>
                  <td>{r.alerts}</td>
                  <td>
                    {r.next_review || "—"}{" "}
                    {r.next_review && r.next_review < today
                      ? t("· Scaduta")
                      : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <h2>{t("Benchmark di efficacia")}</h2>
      <div className="review-grid">
        {groups
          .filter((group) => group.length > 1)
          .map(([first, ...rest], i) => {
            const last = rest.at(-1);
            return (
              <details key={i}>
                <summary>
                  {first.team} · {first.setup_id} · {first.task} ·{" "}
                  {last.delta_pp > 0 ? "+" : ""}
                  {last.delta_pp.toFixed(1)} pp
                </summary>
                <p>
                  {first.protocol} · {first.mode} · {first.tool}
                </p>
                <p>
                  {first.version} ({first.passed}/{first.n}) → {last.version} (
                  {last.passed}/{last.n})
                </p>
              </details>
            );
          })}
      </div>
      <p>
        {t(
          "Il successo indica un comando di accettazione concluso con codice zero. Le prove locali sono separate dalle sessioni con eventi nativi. La variazione è in punti percentuali rispetto alla prima serie dello stesso protocollo.",
        )}
      </p>
      {!groups.length && (
        <p>
          {t("Importa i risultati prodotti da")} <code>ai-sef:benchmark</code>.
        </p>
      )}
      {groups.map(([first, ...rest], i) => (
        <section className="rule-card" key={i}>
          <h3>
            {first.team} · {first.setup_id} · {first.task_family} · {first.task}
          </h3>
          <p>
            {first.mode === "agent"
              ? t("Sessioni osservate")
              : t("Verifiche locali")}{" "}
            · {first.tool} · {first.protocol} {t("· comando")}{" "}
            {first.command_hash.slice(0, 10)}{" "}
            {first.prompt_hash && "· prompt " + first.prompt_hash.slice(0, 10)}
          </p>
          <div className="sef-scroll">
            <table>
              <thead>
                <tr>
                  {[
                    "Versione",
                    "Superate",
                    "Variazione",
                    "Sessione",
                    "Verifica",
                    "Revisione",
                    "Costo",
                    "Token",
                  ].map((label) => (
                    <th key={label}>{t(label)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[first, ...rest].map((r, j) => (
                  <tr key={j}>
                    <td>
                      {r.version} · {r.snapshot.slice(0, 8)}
                    </td>
                    <td>
                      {r.passed}/{r.n} · {r.rate.toFixed(1)}%<br />
                      <meter value={r.rate} max="100" />
                    </td>
                    <td>
                      {r.delta_pp === null
                        ? "—"
                        : r.delta_pp.toFixed(1) + " pp"}
                    </td>
                    <td>{mean(r.task_ms, "ms")}</td>
                    <td>{mean(r.test_ms, "ms")}</td>
                    <td>{mean(r.review_minutes, "min")}</td>
                    <td>{mean(r.cost_eur, "€")}</td>
                    <td>{mean(r.tokens, "")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
      <p>
        {t(
          "Tempi e consumi sono medie dei dati disponibili. Costi, token e tempo di revisione sono dichiarati. Le differenze osservate non dimostrano causalità.",
        )}
      </p>
    </section>
  );
}
