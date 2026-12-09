import { dayKey } from '@/lib/clock';

const DAY = 86400000;

/** Monday-start weeks ending with the week of `now`. */
export function weekBuckets(now: Date, weeks: number) {
  const d = new Date(now);
  const dow = (d.getUTCDay() + 6) % 7;
  const monday = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - dow));
  return Array.from({ length: weeks }, (_, i) => {
    const start = new Date(monday.getTime() - (weeks - 1 - i) * 7 * DAY);
    return { start, end: new Date(start.getTime() + 7 * DAY) };
  });
}

const inWeek = (iso: string | null | undefined, w: { start: Date; end: Date }) => !!iso && new Date(iso) >= w.start && new Date(iso) < w.end;

type Data = {
  merchants: { id: string; created_at: string; sla_due: string; status: string }[];
  decisions: { merchant_id: string; approved_at: string | null }[];
  alerts: { created_at: string; rule: string }[];
};

export function weeklyTrends(data: Data, now: Date, weeks: number) {
  return weekBuckets(now, weeks).map((w) => {
    const decided = data.decisions.filter((d) => inWeek(d.approved_at, w));
    const onTime = decided.filter((d) => {
      const m = data.merchants.find((x) => x.id === d.merchant_id);
      return m && d.approved_at && new Date(d.approved_at) <= new Date(m.sla_due);
    }).length;
    return {
      week: dayKey(w.start),
      opened: data.merchants.filter((m) => inWeek(m.created_at, w)).length,
      decided: decided.length,
      onTime,
      alerts: data.alerts.filter((a) => inWeek(a.created_at, w)).length,
    };
  });
}

/** SLA compliance over a set of weeks: decisions approved on or before the case SLA. */
export function slaCompliance(rows: { decided: number; onTime: number }[]) {
  const decided = rows.reduce((s, r) => s + r.decided, 0);
  return decided ? Math.round((rows.reduce((s, r) => s + r.onTime, 0) / decided) * 100) : null;
}

/** Periodic reviews of decided relationships, grouped by month; overdue ones first. */
export function reviewPlan(merchants: { id: string; legal_name: string; reference: string; status: string; risk: string }[], risk: { merchant_id: string; next_review: string | null }[], now: Date) {
  const decided = merchants.filter((m) => ['approved', 'conditions'].includes(m.status));
  const rows = decided
    .map((m) => ({ ...m, next: risk.find((r) => r.merchant_id === m.id)?.next_review ?? null }))
    .filter((m): m is typeof m & { next: string } => !!m.next)
    .sort((a, b) => a.next.localeCompare(b.next));
  const today = dayKey(now);
  const overdue = rows.filter((r) => r.next < today);
  const byMonth = new Map<string, typeof rows>();
  for (const r of rows.filter((x) => x.next >= today)) byMonth.set(r.next.slice(0, 7), [...(byMonth.get(r.next.slice(0, 7)) ?? []), r]);
  return { overdue, months: [...byMonth.entries()].map(([month, items]) => ({ month, items })), missing: decided.length - rows.length };
}

export type DueItem = { id: string; legal_name: string; reference: string; risk: string; date: string; kind: 'review' | 'followUp' | 'conditionsEnd' | 'idExpiry'; detail?: string | undefined };
/**
 * Ongoing due diligence for live relationships within `horizon` days, overdue first:
 * periodic reviews, condition follow-ups and end dates, and identity documents that expire.
 */
export function dueItems(
  merchants: { id: string; legal_name: string; reference: string; status: string; risk: string; facts?: unknown }[],
  risk: { merchant_id: string; next_review: string | null }[],
  documents: { merchant_id: string; type: string; expiry_date: string | null; person_id?: string | null }[],
  persons: { id: string; full_name: string }[],
  now: Date,
  horizon = 120,
) {
  const today = dayKey(now);
  const limit = dayKey(new Date(now.getTime() + horizon * 86400000));
  const live = merchants.filter((m) => ['approved', 'conditions'].includes(m.status));
  const items: DueItem[] = [];
  for (const m of live) {
    const base = { id: m.id, legal_name: m.legal_name, reference: m.reference, risk: m.risk };
    const next = risk.find((r) => r.merchant_id === m.id)?.next_review;
    if (next && next.slice(0, 10) <= limit) items.push({ ...base, date: next.slice(0, 10), kind: 'review' });
    const c = ((m.facts ?? {}) as { conditions?: { follow_up_on?: string; expires_on?: string } }).conditions;
    if (c?.follow_up_on && c.follow_up_on <= limit) items.push({ ...base, date: c.follow_up_on, kind: 'followUp' });
    if (c?.expires_on && c.expires_on <= limit) items.push({ ...base, date: c.expires_on, kind: 'conditionsEnd' });
    for (const d of documents.filter((x) => x.merchant_id === m.id && x.type === 'id' && x.expiry_date && x.expiry_date <= limit))
      items.push({ ...base, date: d.expiry_date!.slice(0, 10), kind: 'idExpiry', detail: persons.find((p) => p.id === d.person_id)?.full_name });
  }
  items.sort((a, b) => a.date.localeCompare(b.date));
  return { overdue: items.filter((i) => i.date < today), soon: items.filter((i) => i.date >= today) };
}
