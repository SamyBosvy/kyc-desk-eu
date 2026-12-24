import {approvalOverdue} from '@/lib/approval-sla';
import {Link} from '@tanstack/react-router';
import {useSuspenseQuery} from '@tanstack/react-query';
import {ArrowRight} from 'lucide-react';
import {deskQuery} from '@/lib/desk.queries';
import {useI18n, dateLabel} from '@/lib/i18n';
import {deskNow, daysUntil, longDateLabel} from '@/lib/clock';
import {fill} from '@/lib/alert-explain';
import {Badge, Avatar, Panel, Notice} from './primitives';

// Focused "Awaiting approval" page: only what a second person must decide,
// who prepared it, how long it has been waiting and who is allowed to approve.
export function ApprovalsPage({demo = true}: {demo?: boolean}) {
  const {data} = useSuspenseQuery(deskQuery(demo));
  const {t, language} = useI18n();
  const now = deskNow(demo);
  const cases = data.merchants
    .filter(m => m.status === 'approval')
    .map(m => {
      const d = data.decisions.filter(x => x.merchant_id === m.id && x.status === 'submitted').sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
      return {m, d, since: d?.created_at ?? m.created_at};
    })
    .sort((a, b) => a.since.localeCompare(b.since));
  const reports = data.reports.filter(r => r.status === 'submitted');
  const waiting = (since: string) => {
    const days = -daysUntil(since, now);
    return days <= 0 ? t('waitingToday') : fill(t('waitingDays'), {n: days});
  };
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">{longDateLabel(now, language)}</div>
          <h1>{t('approvals')}</h1>
          <p>{t('approvalSub')}</p>
        </div>
      </div>
      <Notice>{t('fourEyesHint')}</Notice>
      <Panel title={t('casesToApprove')} subtitle={fill(t('itemsCount'), {n: cases.length})}>
        {cases.length === 0 ? (
          <p className="muted">{t('nothingToApprove')}</p>
        ) : (
          <div className="table-scroll">
            <table className="desk-table">
              <thead>
                <tr><th>{t('merchant')}</th><th>{t('proposedOutcome')}</th><th>{t('risk')}</th><th>{t('preparedBy')}</th><th>{t('waiting')}</th><th>{t('approverRequired')}</th><th /></tr>
              </thead>
              <tbody>
                {cases.map(({m, d, since}) => (
                  <tr key={m.id}>
                    <td><strong>{m.legal_name}</strong><br /><small className="muted mono">{m.reference}</small></td>
                    <td>{d ? <Badge value={d.outcome} label={t(`propose_${d.outcome}`)} /> : '—'}</td>
                    <td><Badge value={m.risk} kind="risk" /></td>
                    <td><span className="merchant-cell"><Avatar name={m.analyst_name || t('unassigned')} small />{m.analyst_name || t('unassigned')}</span></td>
                    <td title={dateLabel(since, language)}><span className={approvalOverdue(since, now) ? 'sla urgent' : ''}>{waiting(since)}{approvalOverdue(since, now) && <> · {t('av_late')}</>}</span></td>
                    <td>{t(m.edd_required ? 'owner' : 'reviewer')}</td>
                    <td><Link className="button secondary" to={demo ? '/cases/$id' : '/desk/cases/$id'} params={{id: m.id}}>{t('openToReview')}<ArrowRight size={12} /></Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      <div className="mt-4">
        <Panel title={t('reportsToValidate')} subtitle={fill(t('itemsCount'), {n: reports.length})}>
          {reports.length === 0 ? (
            <p className="muted">{t('nothingToApprove')}</p>
          ) : (
            <div className="table-scroll">
              <table className="desk-table">
                <thead><tr><th>{t('merchant')}</th><th>{t('status')}</th><th>{t('waiting')}</th><th>{t('approverRequired')}</th><th /></tr></thead>
                <tbody>
                  {reports.map(r => {
                    const m = data.merchants.find(x => x.id === r.merchant_id);
                    return (
                      <tr key={r.id}>
                        <td><strong>{m?.legal_name ?? '—'}</strong><br /><small className="muted mono">{data.alerts.find(a => a.id === r.alert_id)?.reference}</small></td>
                        <td><Badge value={r.status} /></td>
                        <td>{waiting(r.created_at)}</td>
                        <td>{t('owner')}</td>
                        <td>{r.alert_id ? <Link className="button secondary" to={demo ? '/monitoring/$id' : '/desk/monitoring/$id'} params={{id: r.alert_id}}>{t('openToReview')}<ArrowRight size={12} /></Link> : null}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>
    </>
  );
}
