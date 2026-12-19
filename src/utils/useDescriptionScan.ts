import { useEffect, useRef, useState } from 'react';
import { fetchJson } from './http.ts';

import type { DescriptionJob } from '../descriptionJob.ts';

type ReportResponse = { metadata: { report_id: string } } | null;

export function useDescriptionScan(onReport: (report: ReportResponse) => void | Promise<void>) {
  const [job, setJob] = useState<DescriptionJob>({ status: 'idle' });
  const [checking, setChecking] = useState(true), [requesting, setRequesting] = useState(false);
  const [error, setError] = useState(''), [attempt, setAttempt] = useState(0);
  const locked = useRef(false), accept = useRef(onReport);
  accept.current = onReport;
  useEffect(() => {
    let active = true;
    setChecking(true);
    fetchJson<DescriptionJob>('/api/describe', { cache: 'no-store' }).then(async value => {
      if (!active) return;
      if (value.status === 'succeeded') {
        const report = await fetchJson<ReportResponse>('/api/report', { cache: 'no-store' });
        if (!active) return;
        if (report?.metadata?.report_id !== value.summary.report_id) {
          // A later CLI export supersedes the cached job; startup loads that report.
          locked.current = false; setJob({ status: 'idle' }); setError(''); return;
        }
        await accept.current(report);
        if (!active) return;
      }
      locked.current = value.status === 'running';
      setJob(value); setError('');
    }).catch(() => { if (active) setError('Impossibile verificare lo stato della scansione. Riprova.'); })
      .finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, [attempt]);
  useEffect(() => {
    if (job.status !== 'running' || checking) return;
    let active = true, timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      try {
        const value = await fetchJson<DescriptionJob>('/api/describe', { cache: 'no-store' });
        if (!active) return;
        if (value.id !== job.id) throw Error('Lo stato della scansione è cambiato. Riprova.');
        if (value.status === 'running') { timer = setTimeout(poll, 1000); return; }
        if (value.status === 'succeeded') {
          const report = await fetchJson<ReportResponse>('/api/report', { cache: 'no-store' });
          if (!active) return;
          if (report?.metadata?.report_id !== value.summary.report_id) throw Error('Il report locale è cambiato. Riprova.');
          await accept.current(report);
          if (!active) return;
        }
        locked.current = false;
        setJob(value); setError('');
      } catch (cause) { const reason = cause instanceof Error ? cause : new Error(String(cause));
        if (active) setError(reason.message);
      }
    };
    timer = setTimeout(poll, 500);
    return () => { active = false; clearTimeout(timer); };
  }, [job.id, job.status, checking, attempt]);
  const start = async () => {
    if (locked.current || checking) return;
    locked.current = true; setRequesting(true); setError('');
    try {
      setJob(await fetchJson<DescriptionJob>('/api/describe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }));
    } catch (cause) { const reason = cause instanceof Error ? cause : new Error(String(cause));
      locked.current = false; setError(reason.message);
    } finally { setRequesting(false); }
  };
  return { job, checking, error, start, retry: () => setAttempt(value => value + 1), busy: requesting || job.status === 'running' };
}
