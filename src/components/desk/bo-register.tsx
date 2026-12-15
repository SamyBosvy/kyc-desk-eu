import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';
import { useI18n, dateLabel } from '@/lib/i18n';
import { fill } from '@/lib/alert-explain';
import { localText } from '@/lib/demo-fr';
import { compareRegister, daysLeft, addDays, type BoDiscrepancy, type RegisterExtract } from '@/lib/bo-register';
import { saveBoDiscrepancy } from '@/lib/actions.functions';
import { Panel, Empty, Notice } from './primitives';

/** Beneficial owners we identified vs the central register extract (AMLR Art. 24). */
export function BoRegisterPanel({ id, facts, ubos, demo, readonly, now }: { id: string; facts: Record<string, unknown>; ubos: { name: string; shares: number; qualifies: boolean }[]; demo: boolean; readonly: boolean; now: Date }) {
  const { t, language } = useI18n();
  const qc = useQueryClient();
  const extract = (facts['register_extract'] ?? null) as RegisterExtract | null;
  const disc = (facts['bo_discrepancy'] ?? null) as BoDiscrepancy | null;
  const cmp = compareRegister(ubos.filter((u) => u.qualifies), extract);
  const [note, setNote] = useState('');
  const [believed, setBelieved] = useState(ubos.filter((u) => u.qualifies).map((u) => `${u.name} ${Math.round(u.shares)}%`).join(', '));
  const save = useServerFn(saveBoDiscrepancy);
  const m = useMutation({ mutationFn: (status: BoDiscrepancy['status']) => save({ data: { id, status, note, believed } }), onSuccess: () => { qc.invalidateQueries({ queryKey: ['case'] }); toast.success(t('saved')); setNote(''); }, onError: () => toast.error(t('bo_error')) });
  const act = (s: BoDiscrepancy['status']) => (demo ? toast.info(t('demoWrite')) : m.mutate(s));
  const reportDue = disc ? addDays(disc.customer_due, 0) : null;
  return (
    <Panel title={t('bo_title')} subtitle={extract ? fill(t('bo_sub'), { register: extract.register, date: dateLabel(extract.extracted_at, language) }) : t('bo_sub_none')}>
      {!cmp ? <Empty text={t('em_register')} /> : (
        <>
          <table className="desk-table"><thead><tr><th>{t('bo_owner')}</th><th>{t('bo_declared')}</th><th>{t('bo_register')}</th><th></th></tr></thead>
            <tbody>{cmp.rows.map((r) => <tr key={r.name}><td>{r.name}</td><td>{r.declared === null ? '—' : r.declared + (language === 'fr' ? ' %' : '%')}</td><td>{r.register === null ? '—' : r.register + (language === 'fr' ? ' %' : '%')}</td><td>{r.issue ? <span className="badge risk-high">{t('bo_' + r.issue)}</span> : <span className="badge risk-low">{t('bo_match')}</span>}</td></tr>)}</tbody></table>
          {!cmp.mismatch && <p className="muted mt-4">{t('bo_ok')}</p>}
          {cmp.mismatch && (
            <div className="mt-4">
              {disc ? (
                <Notice warning={disc.status === 'customer_asked'}>
                  <div>
                    <strong>{t('bo_status_' + disc.status)}</strong>
                    <p>{fill(t('bo_detected'), { date: dateLabel(disc.detected_at, language) })}{disc.status === 'customer_asked' && reportDue ? ' · ' + fill(t(daysLeft(reportDue, now) >= 0 ? 'bo_due' : 'bo_overdue'), { date: dateLabel(reportDue, language), n: String(Math.abs(daysLeft(reportDue, now))) }) : ''}{disc.reported_at ? ' · ' + fill(t('bo_reported_on'), { date: dateLabel(disc.reported_at, language) }) : ''}</p>
                    {disc.note && <p>{localText(disc.note, language)}</p>}
                    {disc.believed && <p><strong>{t('bo_believed')}</strong> {disc.believed}</p>}
                  </div>
                </Notice>
              ) : <Notice warning>{t('bo_found')}</Notice>}
              {!readonly && disc?.status !== 'reported' && disc?.status !== 'corrected' && (
                <div className="memo-sections mt-4">
                  <textarea aria-label={t('bo_note')} placeholder={t('bo_note')} value={note} onChange={(e) => setNote(e.target.value)} />
                  {disc && <label className="cfg-field"><span>{t('bo_believed')}</span><input value={believed} onChange={(e) => setBelieved(e.target.value)} /></label>}
                  <div className="flex-actions">
                    {!disc && <button className="button secondary" disabled={!demo && note.trim().length < 8} onClick={() => act('customer_asked')}>{t('bo_ask')}</button>}
                    {disc && <button className="button secondary" disabled={!demo && note.trim().length < 8} onClick={() => act('corrected')}>{t('bo_corrected')}</button>}
                    {disc && <button className="button primary" disabled={!demo && (note.trim().length < 8 || believed.trim().length < 8)} onClick={() => act('reported')}>{t('bo_report')}</button>}
                  </div>
                </div>
              )}
            </div>
          )}
          <p className="muted mt-4">{t('bo_legal')}</p>
        </>
      )}
    </Panel>
  );
}
