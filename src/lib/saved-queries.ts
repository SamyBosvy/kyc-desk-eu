import { overdueAlerts } from '@/lib/deadlines';

// Saved MI queries. The SQL is what an analyst would run on the desk's database; the results here are
// computed from the same rows the page already loaded, so the demo needs no database access.
type Data = { merchants: { id: string; reference: string; legal_name: string; status: string; risk: string; sla_due: string }[]; alerts: { reference: string; merchant_id: string; rule: string; status: string; sla_due: string; analyst_name: string | null }[]; hits: { merchant_id: string; list_type: string; disposition: string | null }[]; risk: { merchant_id: string; band: string | null; next_review: string | null }[] };
export type SavedQuery = { key: string; sql: string; run: (d: Data, now: Date) => { columns: string[]; rows: (string | number)[][] } };

export const SAVED_QUERIES: SavedQuery[] = [
  { key: 'sq1', sql: `select analyst_name, count(*) as overdue_alerts\nfrom alerts\nwhere status not in ('closed','report') and sla_due < date_trunc('day', now(), 'Europe/Dublin')\ngroup by analyst_name\norder by overdue_alerts desc;`,
    run: (d, now) => { const m = new Map<string, number>(); for (const a of overdueAlerts(d.alerts, now)) m.set(a.analyst_name ?? '—', (m.get(a.analyst_name ?? '—') ?? 0) + 1); return { columns: ['analyst_name', 'overdue_alerts'], rows: [...m].sort((x, y) => y[1] - x[1]) }; } },
  { key: 'sq2', sql: `select rule,\n  count(*) as alerts,\n  round(100.0 * count(*) filter (where status in ('escalated','report'))\n  / nullif(count(*) filter (where status in ('closed','escalated','report')), 0)) as escalation_pct\nfrom alerts\ngroup by rule\norder by escalation_pct;`,
    run: (d) => { const rules = [...new Set(d.alerts.map((a) => a.rule))]; return { columns: ['rule', 'alerts', 'escalation_pct'], rows: rules.map((r) => { const rs = d.alerts.filter((a) => a.rule === r); const decided = rs.filter((a) => ['closed', 'escalated', 'report'].includes(a.status)).length; return [r, rs.length, decided ? Math.round((100 * rs.filter((a) => ['escalated', 'report'].includes(a.status)).length) / decided) : '—'] as (string | number)[]; }).sort((x, y) => (Number(x[2]) || 0) - (Number(y[2]) || 0)) }; } },
  { key: 'sq3', sql: `select m.reference, m.legal_name, r.band, r.next_review\nfrom merchants m join risk_assessments r on r.merchant_id = m.id\nwhere m.status in ('approved','conditions')\n  and r.next_review <= now() + interval '180 days'\norder by r.next_review;`,
    run: (d, now) => ({ columns: ['reference', 'legal_name', 'band', 'next_review'], rows: d.merchants.filter((m) => ['approved', 'conditions'].includes(m.status)).flatMap((m) => d.risk.filter((r) => r.merchant_id === m.id && r.next_review && new Date(r.next_review).getTime() <= now.getTime() + 180 * 86400000).map((r) => [m.reference, m.legal_name, r.band ?? '', r.next_review ?? ''])).sort((x, y) => String(x[3]).localeCompare(String(y[3]))) }) },
  { key: 'sq4', sql: `select list_type, count(*) as open_hits\nfrom screening_hits\nwhere disposition is null\ngroup by list_type;`,
    run: (d) => { const m = new Map<string, number>(); for (const h of d.hits) if (!h.disposition) m.set(h.list_type, (m.get(h.list_type) ?? 0) + 1); return { columns: ['list_type', 'open_hits'], rows: [...m] }; } },
];
