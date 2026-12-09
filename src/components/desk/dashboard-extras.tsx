import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { CalendarClock, TrendingUp } from 'lucide-react';
import { useI18n, dateLabel } from '@/lib/i18n';
import { deskNow } from '@/lib/clock';
import { weeklyTrends, slaCompliance, reviewPlan, dueItems, type DueItem } from '@/lib/trends';
import { fill } from '@/lib/alert-explain';
import { Panel, Empty } from './primitives';

type Data = Parameters<typeof weeklyTrends>[0] & { merchants: { id: string; legal_name: string; reference: string; status: string; risk: string; created_at: string; sla_due: string; facts?: unknown }[]; risk: { merchant_id: string; next_review: string | null }[]; documents?: { merchant_id: string; type: string; expiry_date: string | null; person_id?: string | null }[]; persons?: { id: string; full_name: string }[] };

/** Weekly cases opened and decided, alerts raised and SLA compliance, over a chosen range. */
export function Trends({ data, demo }: { data: Data; demo: boolean }) {
  const { t, language } = useI18n();
  const [weeks, setWeeks] = useState(8);
  const rows = weeklyTrends(data, deskNow(demo), weeks);
  const sla = slaCompliance(rows);
  const max = Math.max(1, ...rows.flatMap((r) => [r.opened, r.decided, r.alerts]));
  const label = (k: string) => new Intl.DateTimeFormat(language === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(k + 'T00:00:00Z'));
  return (
    <Panel
      title={t('tr_title')}
      subtitle={sla === null ? t('tr_noDecisions') : fill(t('tr_sla'), { pct: sla })}
      action={
        <div className="segmented" role="group" aria-label={t('tr_range')}>
          {[4, 8, 12].map((w) => <button key={w} className={weeks === w ? 'on' : ''} onClick={() => setWeeks(w)}>{fill(t('tr_weeks'), { n: w })}</button>)}
        </div>
      }
    >
      <div className="trend-legend"><span className="opened" />{t('tr_opened')}<span className="decided" />{t('tr_decided')}<span className="alerts" />{t('tr_alerts')}</div>
      <div className="trend-chart" role="img" aria-label={t('tr_title')}>
        {rows.map((r) => (
          <div key={r.week} className="trend-week" title={`${label(r.week)} · ${t('tr_opened')} ${r.opened} · ${t('tr_decided')} ${r.decided} · ${t('tr_alerts')} ${r.alerts}`}>
            <div className="trend-bars">
              <span className="opened" data-v={r.opened || undefined} style={{ height: `${(r.opened / max) * 100}%` }} />
              <span className="decided" data-v={r.decided || undefined} style={{ height: `${(r.decided / max) * 100}%` }} />
              <span className="alerts" data-v={r.alerts || undefined} style={{ height: `${(r.alerts / max) * 100}%` }} />
            </div>
            <small>{label(r.week)}</small>
          </div>
        ))}
      </div>
    </Panel>
  );
}

/** Periodic reviews coming up, by month, from each decided case's next review date. */
export function ReviewPlanner({ data, demo }: { data: Data; demo: boolean }) {
  const { t, language } = useI18n();
  const plan = reviewPlan(data.merchants, data.risk, deskNow(demo));
  const due = dueItems(data.merchants, data.risk, data.documents ?? [], data.persons ?? [], deskNow(demo));
  const dueRow = (d: DueItem) => (
    <Link key={d.kind + d.id + d.date + (d.detail ?? '')} to={demo ? '/cases/$id' : '/desk/cases/$id'} params={{ id: d.caseId ?? d.id }} search={{ tab: d.kind === 'idExpiry' ? 'documents' : 'summary' }} className="plan-item">
      <strong>{d.legal_name} <em className={`due-kind ${d.kind}`}>{t('due_' + d.kind)}</em></strong>
      <small>{d.reference} · {d.detail ? d.detail + ' · ' : ''}{dateLabel(d.date, language)}</small>
    </Link>
  );
  const month = (k: string) => new Intl.DateTimeFormat(language === 'fr' ? 'fr-FR' : 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(k + '-01T00:00:00Z'));
  const item = (m: (typeof plan.overdue)[number]) => (
    <Link key={m.id} to={demo ? '/cases/$id' : '/desk/cases/$id'} params={{ id: m.id }} className="plan-item">
      <strong>{m.legal_name}</strong>
      <small>{m.reference} · {t(m.risk)} · {dateLabel(m.next, language)}</small>
    </Link>
  );
  return (
    <Panel title={t('rv_title')} subtitle={t('rv_sub')} action={<CalendarClock size={15} className="muted" />}>
      {due.overdue.length > 0 && <div className="plan-month overdue"><h3>{t('rv_overdue')} <span>{due.overdue.length}</span></h3>{due.overdue.map(dueRow)}</div>}
      {due.soon.length > 0 && <div className="plan-month soon"><h3>{fill(t('rv_soon'), { n: 120 })} <span>{due.soon.length}</span></h3>{due.soon.map(dueRow)}</div>}
      {plan.overdue.length > 0 && due.overdue.every((d) => d.kind !== 'review') && <div className="plan-month overdue"><h3>{t('rv_overdue')}</h3>{plan.overdue.map(item)}</div>}
      <h4 className="plan-sub">{t('rv_cycle')}</h4>
      {plan.months.map((g) => <div key={g.month} className="plan-month"><h3>{month(g.month)} <span>{g.items.length}</span></h3>{g.items.map(item)}</div>)}
      {plan.months.length === 0 && plan.overdue.length === 0 && <Empty />}
      {plan.missing > 0 && <p className="muted">{fill(t('rv_missing'), { n: plan.missing })}</p>}
    </Panel>
  );
}

export const TrendIcon = TrendingUp;
