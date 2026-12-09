import { dayKey } from '@/lib/clock';
import { conditionStatus, type CaseConditions } from '@/lib/conditions';
import type { Tx } from '@/lib/tx-tools';

type Merchant = { id: string; legal_name: string; status: string; sla_due: string; edd_required: boolean; facts: unknown };
type Alert = { id: string; reference: string; status: string; sla_due: string; merchant_id: string };
type Hit = { merchant_id: string; list_type: string; disposition: string };

export type AttentionItem = {
  key: 'overdue' | 'pep' | 'alertsOverdue' | 'openHits' | 'edd' | 'tax' | 'conditions';
  count: number;
  names: string[];
  target: { kind: 'case' | 'alert'; id: string };
  danger: boolean;
};

const FINAL = ['approved', 'conditions', 'rejected'];

/** Builds the queue's "Needs attention" items from live data, most urgent first. */
export function attentionItems(data: { merchants: Merchant[]; alerts: Alert[]; hits: Hit[] }, now: Date, txs: Tx[] = []): AttentionItem[] {
  const today = dayKey(now);
  const open = data.merchants.filter((m) => !FINAL.includes(m.status)).sort((a, b) => a.sla_due.localeCompare(b.sla_due));
  const facts = (m: Merchant) => (m.facts ?? {}) as Record<string, unknown>;
  const hitsFor = (m: Merchant) => data.hits.filter((h) => h.merchant_id === m.id);
  const caseItem = (key: AttentionItem['key'], list: Merchant[], danger: boolean): AttentionItem | null =>
    list.length ? { key, count: list.length, names: list.map((m) => m.legal_name), target: { kind: 'case', id: list[0]!.id }, danger } : null;
  const lateAlerts = data.alerts
    .filter((a) => ['open', 'review', 'escalated'].includes(a.status) && dayKey(new Date(a.sla_due)) < today)
    .sort((a, b) => a.sla_due.localeCompare(b.sla_due));
  const items: (AttentionItem | null)[] = [
    caseItem('overdue', open.filter((m) => dayKey(new Date(m.sla_due)) < today), true),
    caseItem('pep', open.filter((m) => hitsFor(m).some((h) => h.list_type === 'pep' && h.disposition === 'true_match')), true),
    lateAlerts.length
      ? { key: 'alertsOverdue', count: lateAlerts.length, names: lateAlerts.map((a) => a.reference), target: { kind: 'alert', id: lateAlerts[0]!.id }, danger: true }
      : null,
    caseItem('openHits', open.filter((m) => hitsFor(m).some((h) => h.disposition === 'open')), false),
    caseItem('edd', open.filter((m) => m.edd_required && !facts(m)['edd_complete']), false),
    caseItem('tax', open.filter((m) => Boolean(facts(m)['tax_flag'])), false),
    caseItem('conditions', conditionBreaches(data.merchants, txs, today), true),
  ];
  return items.filter((i): i is AttentionItem => i !== null);
}

/** Live relationships whose approval conditions are breached: cap exceeded, follow-up overdue or conditions expired. */
export function conditionBreaches(merchants: Merchant[], txs: Tx[], today: string): Merchant[] {
  return merchants.filter((m) => {
    if (m.status !== 'conditions') return false;
    const c = ((m.facts ?? {}) as { conditions?: CaseConditions }).conditions;
    if (!c) return false;
    const st = conditionStatus(c, txs.filter((t) => t.merchant_id === m.id), today);
    return st.breaches.length > 0 || st.followUpDue || st.expired;
  });
}
