import { useMemo } from 'react';
import { Link } from '@tanstack/react-router';
import { CheckCircle2, CircleAlert } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { fill } from '@/lib/alert-explain';
import { cddRecord, remediationClock } from '@/lib/cdd-record';
import { Panel, Empty } from './primitives';

type P = Parameters<typeof cddRecord>;

export function CddRecordPanel({ merchant, persons, documents, qualifyingUbos, now, decidedAt }: { merchant: P[0]; persons: P[1]; documents: P[2]; qualifyingUbos: number; now: Date; decidedAt?: string | null }) {
  const { t } = useI18n();
  const fields = cddRecord(merchant, persons, documents, qualifyingUbos, now, decidedAt);
  return (
    <Panel title={t('cdd_title')} subtitle={t('cdd_sub')}>
      <ul className="check-list">{fields.map((f) => <li key={f.key} className={f.ok ? 'ok' : 'warn'}>{f.ok ? <CheckCircle2 size={14} /> : <CircleAlert size={14} />}<span>{fill(t(f.key === 'cdd_register' && f.detail?.['n'] === '—' ? 'cdd_register_none' : f.key), f.detail ?? {})} <small className="muted">· {f.article}</small></span></li>)}</ul>
      <p className="muted mt-4">{t('cdd_note')}</p>
    </Panel>
  );
}

/** Live relationships whose CDD record has gaps, with the AMLR remediation clock that will apply. */
export function RemediationPanel({ data, demo, now }: { data: { decisions?: { merchant_id: string; approved_at: string | null }[]; merchants: { id: string; reference: string; legal_name: string; status: string; risk: string; trading_name?: string | null; registration_number?: string | null; country: string; facts: unknown }[]; persons: { id: string; merchant_id: string; full_name: string; nationality?: string | null; date_of_birth?: string | null; roles?: string[] | null }[]; documents: { merchant_id: string; type: string; issue_date: string | null; name_on_document: string | null; person_id: string | null }[] }; demo: boolean; now: Date }) {
  const { t } = useI18n();
  const rows = useMemo(() => data.merchants.filter((m) => ['approved', 'conditions'].includes(m.status)).map((m) => {
    const persons = data.persons.filter((p) => p.merchant_id === m.id);
    const decided = (data.decisions ?? []).filter((d) => d.merchant_id === m.id && d.approved_at).map((d) => d.approved_at!).sort().slice(-1)[0] ?? null;
    const gaps = cddRecord(m, persons, data.documents.filter((d) => d.merchant_id === m.id), 1, now, decided).filter((f) => !f.ok);
    return { m, gaps };
  }).filter((r) => r.gaps.length > 0).sort((a, b) => (a.m.risk === 'high' ? -1 : 0) - (b.m.risk === 'high' ? -1 : 0)), [data, now]);
  return (
    <Panel title={t('rem_title')} subtitle={t('rem_sub')}>
      {rows.length === 0 ? <Empty text={t('em_remediation')} /> : (
        <div className="table-scroll"><table className="desk-table"><thead><tr><th>{t('merchant')}</th><th>{t('risk')}</th><th>{t('rem_gaps')}</th><th>{t('rem_clock')}</th></tr></thead>
          <tbody>{rows.map(({ m, gaps }) => <tr key={m.id}><td><Link to={demo ? '/cases/$id' : '/desk/cases/$id'} params={{ id: m.id }}><strong>{m.reference}</strong></Link><br /><small className="muted">{m.legal_name}</small></td><td><span className={`badge risk-${m.risk}`}>{t(m.risk)}</span></td><td>{gaps.map((g) => t(g.key + '_short')).join(' · ')}</td><td>{t(remediationClock(m.risk))}</td></tr>)}</tbody></table></div>
      )}
    </Panel>
  );
}
