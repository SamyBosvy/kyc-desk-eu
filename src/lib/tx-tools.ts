import { detectMonitoring, type SyntheticTransaction, type RuleParameters } from '@/lib/monitoring-engine';

export type Tx = { id: string; merchant_id: string; amount: number | string; occurred_at: string; type: string; payer_country: string | null; card_fingerprint: string | null; channel: string | null };

export const toSynthetic = (t: Tx): SyntheticTransaction => ({ id: t.id, amount: Number(t.amount), at: t.occurred_at, type: t.type, country: t.payer_country ?? '', card: t.card_fingerprint ?? '', channel: t.channel ?? '' });

export type TxFilter = { type: string; country: string; card: string };

export function filterTx(txs: Tx[], f: TxFilter): Tx[] {
  const card = f.card.trim().toLowerCase();
  return txs.filter((t) => (!f.type || t.type === f.type) && (!f.country || t.payer_country === f.country) && (!card || (t.card_fingerprint ?? '').toLowerCase().includes(card)));
}

/** Totals per calendar month, in date order. */
export function monthlyTotals(txs: Tx[]): { month: string; total: number; count: number }[] {
  const m = new Map<string, { total: number; count: number }>();
  for (const t of txs) {
    const k = t.occurred_at.slice(0, 7);
    const cur = m.get(k) ?? { total: 0, count: 0 };
    cur.total += Number(t.amount);
    cur.count += 1;
    m.set(k, cur);
  }
  return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([month, v]) => ({ month, ...v }));
}

export function toCsv(txs: Tx[]): string {
  const head = 'date,type,amount,payer_country,card_fingerprint,channel';
  const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  return [head, ...txs.map((t) => [t.occurred_at, t.type, String(t.amount), t.payer_country ?? '', t.card_fingerprint ?? '', t.channel ?? ''].map(esc).join(','))].join('\n');
}

/** Cards used at more than one merchant: the classic mule / collusion signal. */
export function sharedCards(txs: Tx[]) {
  const byCard = new Map<string, Map<string, { count: number; amount: number }>>();
  for (const t of txs) {
    if (!t.card_fingerprint) continue;
    const per = byCard.get(t.card_fingerprint) ?? new Map();
    const cur = per.get(t.merchant_id) ?? { count: 0, amount: 0 };
    cur.count += 1;
    cur.amount += Number(t.amount);
    per.set(t.merchant_id, cur);
    byCard.set(t.card_fingerprint, per);
  }
  return [...byCard.entries()]
    .filter(([, per]) => per.size > 1)
    .map(([card, per]) => ({ card, merchants: [...per.entries()].map(([merchantId, v]) => ({ merchantId, ...v })), count: [...per.values()].reduce((s, v) => s + v.count, 0), amount: [...per.values()].reduce((s, v) => s + v.amount, 0) }))
    .sort((a, b) => b.merchants.length - a.merchants.length || b.count - a.count);
}

/** The same person (name and date of birth) on more than one merchant: nominee or front-person signal. */
/**
 * People who appear on cases of more than one company. Cases of the same company (an onboarding and its
 * periodic review) are one company, so they never count as a link; each company keeps its first case.
 */
export function sharedPeople(persons: { id: string; merchant_id: string; full_name: string; date_of_birth?: string | null; roles?: string[] | null }[], companyOf: (merchantId: string) => string = (id) => id) {
  const key = (p: { full_name: string; date_of_birth?: string | null }) => `${p.full_name.trim().toLowerCase()}|${p.date_of_birth ?? ''}`;
  const groups = new Map<string, typeof persons>();
  for (const p of persons) groups.set(key(p), [...(groups.get(key(p)) ?? []), p]);
  return [...groups.values()]
    .map((g) => { const seen = new Set<string>(); return g.filter((p) => { const c = companyOf(p.merchant_id); if (seen.has(c)) return false; seen.add(c); return true; }); })
    .filter((g) => g.length > 1)
    .map((g) => ({ name: g[0]!.full_name, dob: g[0]!.date_of_birth ?? null, entries: g }));
}

type Rule = { code: string; enabled: boolean; parameters: RuleParameters };

/** Re-runs the monitoring rules over every merchant with changed parameters, without saving anything. */
export function whatIf(txs: Tx[], merchants: { id: string; expected_volume: number | string; created_at: string; legal_name: string; facts?: unknown }[], rules: Rule[], code: string, params: RuleParameters, now: Date) {
  const byMerchant = new Map<string, SyntheticTransaction[]>();
  for (const t of txs) byMerchant.set(t.merchant_id, [...(byMerchant.get(t.merchant_id) ?? []), toSynthetic(t)]);
  const run = (rs: Rule[]) =>
    merchants.filter((m) => detectMonitoring(byMerchant.get(m.id) ?? [], Number(m.expected_volume), relationshipStart(m), rs, now).some((f) => f.rule === code)).map((m) => m.legal_name);
  const only = rules.filter((r) => r.code === code).map((r) => ({ ...r, enabled: true }));
  const before = run(only);
  const after = run(only.map((r) => ({ ...r, parameters: { ...r.parameters, ...params } })));
  return { before, after, added: after.filter((n) => !before.includes(n)), removed: before.filter((n) => !after.includes(n)) };
}

/** When the relationship began: the established date for existing merchants, else when the case was opened. */
export function relationshipStart(m: { created_at: string; facts?: unknown }): string {
  const f = (m.facts ?? {}) as Record<string, unknown>;
  const v = f['relationship_established_at'];
  return typeof v === 'string' && v ? v : m.created_at;
}

export type SharedAttribute = { kind: 'phone' | 'iban' | 'ip' | 'device' | 'address'; value: string; merchantIds: string[]; exited: string[] };

/**
 * Companies that share a phone, IBAN, IP address, device or address (AMLA linked-transactions criteria:
 * connected customers, same digital infrastructure). An onboarding and its periodic review are one company.
 * Declined or exited customers are flagged, so a new applicant linked to one stands out.
 */
export function sharedAttributes(merchants: { id: string; status: string; registration_number?: string | null; legal_name: string; facts?: unknown }[]): SharedAttribute[] {
  const company = (m: (typeof merchants)[number]) => (m.registration_number || m.legal_name).toLowerCase();
  const groups = new Map<string, { kind: SharedAttribute['kind']; value: string; byCompany: Map<string, string> }>();
  for (const m of merchants) {
    const c = ((m.facts ?? {}) as Record<string, unknown>)['contact'] as Record<string, unknown> | undefined;
    if (!c) continue;
    for (const kind of ['phone', 'iban', 'ip', 'device', 'address'] as const) {
      const v = typeof c[kind] === 'string' ? (c[kind] as string) : '';
      if (!v) continue;
      const key = kind + ':' + v.replace(/\s+/g, '').toLowerCase();
      const g = groups.get(key) ?? { kind, value: v, byCompany: new Map() };
      if (!g.byCompany.has(company(m))) g.byCompany.set(company(m), m.id);
      groups.set(key, g);
    }
  }
  return [...groups.values()].filter((g) => g.byCompany.size > 1).map((g) => {
    const ids = [...g.byCompany.values()];
    return { kind: g.kind, value: g.value, merchantIds: ids, exited: ids.filter((id) => merchants.find((m) => m.id === id)?.status === 'rejected') };
  }).sort((a, b) => b.exited.length - a.exited.length || b.merchantIds.length - a.merchantIds.length);
}

/** Shared cards whose payments at the different merchants fall within `days` of each other. */
export function linkedWithin(txs: Tx[], card: string, days: number): boolean {
  const ts = txs.filter((t) => t.card_fingerprint === card).map((t) => new Date(t.occurred_at).getTime());
  return ts.length > 1 && Math.max(...ts) - Math.min(...ts) <= days * 86400000;
}
