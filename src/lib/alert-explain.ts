import {daysUntil} from './clock';

export type AlertTx = {occurred_at: string; amount: number; type: string};

// Plain-language explanation of why an alert fired, built only from the alert's
// own linked transactions and stored facts, never from fixed example text.
export function sortByDate<T extends {occurred_at: string}>(txs: T[]): T[] {
  return [...txs].sort((a, b) => a.occurred_at.localeCompare(b.occurred_at));
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => (k in values ? String(values[k]) : `{${k}}`));
}

export function structuringSummary(txs: AlertTx[], threshold: number) {
  const band = sortByDate(txs).filter(tx => tx.type === 'card_payment' && tx.amount >= threshold * 0.9 && tx.amount < threshold);
  if (!band.length) return null;
  const amounts = band.map(tx => tx.amount);
  const first = band[0]!, last = band[band.length - 1]!;
  const span = daysUntil(last.occurred_at, new Date(first.occurred_at)) + 1;
  return {count: band.length, min: Math.min(...amounts), max: Math.max(...amounts), days: span};
}

export function linkedSummary(txs: AlertTx[]) {
  if (!txs.length) return null;
  const sorted = sortByDate(txs);
  return {count: sorted.length, total: sorted.reduce((n, tx) => n + tx.amount, 0), from: sorted[0]!.occurred_at, to: sorted[sorted.length - 1]!.occurred_at};
}
