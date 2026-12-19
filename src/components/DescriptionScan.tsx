import type { Fields, Report } from "../domain.ts";
import { t } from '../i18n/index.ts';

export function DescriptionScan({ scan, settings, dirty, disabled, configure, report }: { scan: Fields; settings: Fields; dirty: boolean; disabled: boolean; configure: ()=>void; report: Report|null }) {
  const configured = settings.initialized && settings.workspace?.folders?.length;
  const summary = scan.job.summary?.report_id === report?.metadata?.report_id ? scan.job.summary : null;
  return <section className="description-scan" aria-labelledby="scan-title">
    <div className="scan-heading"><div><h2 id="scan-title">{t('Scansione locale')}</h2><p>{t('Genera la descrizione dalle cartelle autorizzate, senza modelli AI né crediti AI.')}</p></div>
      <button disabled={disabled || scan.busy || scan.checking || !!scan.error || !configured || dirty} aria-busy={scan.busy} onClick={scan.start}>{t('Genera descrizione')}</button></div>
    {configured && <details><summary>{t('Cartelle autorizzate')} · {settings.workspace.folders.length}</summary><ul>{settings.workspace.folders.map((folder: string) => <li key={folder}><code>{folder}</code></li>)}</ul></details>}
    {(!configured || dirty) && <p>{t(dirty ? 'Salva le impostazioni prima di generare la descrizione.' : 'Configura e salva le cartelle autorizzate prima della scansione.')} <button className="ghost" disabled={scan.busy || disabled} onClick={configure}>{t('Apri impostazioni')}</button></p>}
    <div className="scan-status" role="status" aria-live="polite">{scan.checking ? t('Verifica dello stato della scansione…') : scan.busy && !scan.error ? t('Scansione in corso. Puoi continuare a consultare il report precedente.') : summary ? t('Descrizione generata e validata. Nessun modello AI utilizzato.') : ''}</div>
    {scan.error && <div role="alert"><p>{t('Lo stato della scansione non è disponibile. Verificalo prima di riprovare.')} {t(scan.error)}</p><button onClick={scan.retry} disabled={scan.checking}>{t('Verifica stato')}</button></div>}
    {scan.job.status === 'failed' && <div role="alert"><p>{t('Scansione non riuscita. La descrizione precedente è conservata.')}</p><p>{t(scan.job.error)}</p></div>}
    {summary && <p className="scan-summary">{t('Componenti')} · {Object.values(summary.components as Record<string,Record<string,number>>).reduce((total, subtypes) => total + Object.values(subtypes).reduce((sum, count) => sum + count, 0), 0)} · {t('Fonti di istruzioni')} · {summary.source_coverage.instruction_sources} · {t('Tool AI')} · {summary.primary_tool_keys.join(', ') || '—'} · {t('Percorso del task')} · <code>{summary.task_path}</code></p>}
  </section>;
}
