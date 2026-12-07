export type MonthTotal = { month: string; total: number };

/** Monthly card-payment totals against the declared monthly volume. */
export function volumeProfile(txs: { amount: number | string; occurred_at: string; type: string }[], declared: number) {
  const byMonth = new Map<string, number>();
  for (const t of txs) {
    if (t.type !== 'card_payment' && t.type !== 'payment') continue;
    const m = t.occurred_at.slice(0, 7);
    byMonth.set(m, (byMonth.get(m) ?? 0) + Number(t.amount));
  }
  const months: MonthTotal[] = [...byMonth.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([month, total]) => ({ month, total }));
  if (!months.length) return null;
  const peak = months.reduce((p, m) => (m.total > p.total ? m : p));
  const others = months.filter((m) => m !== peak);
  const typical = others.length ? others.reduce((s, m) => s + m.total, 0) / others.length : peak.total;
  const ratio = (v: number) => (declared > 0 ? Math.round((v / declared) * 10) / 10 : 0);
  return { months, peak, typical, peakMultiple: ratio(peak.total), typicalMultiple: ratio(typical) };
}
