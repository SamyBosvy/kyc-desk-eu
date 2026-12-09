import { Building2, User } from 'lucide-react';
import { useI18n, dateLabel } from '@/lib/i18n';
import { timeLabel } from '@/lib/clock';
import { screeningRuns, screeningSubjects } from '@/lib/screening-log';
import { fill } from '@/lib/alert-explain';
import { Panel } from './primitives';

/** Every subject screened on the case with its result, then the history of screening runs. */
export function ScreeningLog({ company, persons, hits, facts, fallbackDate }: { company: string; persons: { id: string; full_name: string }[]; hits: { person_id: string | null; disposition: string | null }[]; facts: Record<string, unknown>; fallbackDate: string }) {
  const { t, language } = useI18n();
  const runs = screeningRuns(facts);
  const last = runs[0]?.at ?? fallbackDate;
  const rows = screeningSubjects(company, persons, hits);
  const result = (r: (typeof rows)[number]) =>
    r.hits === 0 ? <span className="badge risk-low">{t('sl_clear')}</span>
      : r.open ? <span className="badge risk-high">{fill(t('sl_open'), { n: r.open })}</span>
      : r.confirmed ? <span className="badge risk-high">{fill(t('sl_confirmed'), { n: r.confirmed })}</span>
      : <span className="badge risk-medium">{fill(t('sl_cleared'), { n: r.cleared })}</span>;
  return (
    <Panel title={t('sl_title')} subtitle={fill(t('sl_last'), { date: dateLabel(last, language) })}>
      <div className="table-scroll">
        <table className="desk-table compact">
          <thead><tr><th>{t('sl_subject')}</th><th>{t('sl_lists')}</th><th>{t('sl_result')}</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.kind + r.name}>
                <td><span className="merchant-cell">{r.kind === 'company' ? <Building2 size={14} /> : <User size={14} />}{r.name}</span></td>
                <td><small className="muted">{t('sl_listNames')}</small></td>
                <td>{result(r)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {runs.length > 0 && (
        <>
          <h4 className="plan-sub">{t('sl_runs')}</h4>
          <ul className="sl-runs">
            {runs.map((r) => (
              <li key={r.at}><time>{dateLabel(r.at, language)} · {timeLabel(r.at, language)}</time><span>{fill(t('sl_runLine'), { subjects: r.subjects, lists: r.lists, threshold: r.threshold, added: r.added })}</span></li>
            ))}
          </ul>
        </>
      )}
    </Panel>
  );
}
