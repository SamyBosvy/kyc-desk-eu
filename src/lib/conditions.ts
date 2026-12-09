import { monthlyTotals, type Tx } from '@/lib/tx-tools';

export type CaseConditions = { volume_cap: number; restrictions: string; expires_on: string; follow_up_on: string };

/** Months whose card payments exceed the agreed volume cap, plus expiry and follow-up status. */
export function conditionStatus(c: CaseConditions, txs: Tx[], today: string) {
  const months = monthlyTotals(txs.filter((t) => t.type === 'card_payment' || t.type === 'payment'));
  const breaches = c.volume_cap > 0 ? months.filter((m) => m.total > c.volume_cap) : [];
  return {
    breaches,
    expired: !!c.expires_on && c.expires_on < today,
    followUpDue: !!c.follow_up_on && c.follow_up_on <= today,
  };
}
