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
