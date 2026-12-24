// Second-line tools: QA sampling of closed work, ops metrics and rule backtesting.
// Everything here is pure so the demo and the private desk compute the same numbers.
import { detectMonitoring, type RuleParameters, type SyntheticTransaction } from './monitoring-engine';
import { isPastDue } from './deadlines';
import { relationshipStart } from './tx-tools';

export type QaTarget = { type: 'case' | 'alert'; id: string; reference: string; label: string; analyst: string; closedAt: string; reason: 'random' | 'report' | 'override' | 'late' | 'deadline' };
export type QaItemResult = 'pass' | 'fail' | 'na';
export type QaReview = { target_type: 'case' | 'alert'; target_id: string; reviewer: string; at: string; items: Record<string, QaItemResult>; comments: Record<string, string>; errors: string[]; result: 'pass' | 'fail'; reopened: boolean };

export const CASE_CHECKLIST = ['qa_c_ids', 'qa_c_ubo', 'qa_c_screening', 'qa_c_risk', 'qa_c_edd', 'qa_c_memo', 'qa_c_approval'] as const;
export const ALERT_CHECKLIST = ['qa_a_tx', 'qa_a_media', 'qa_a_rationale', 'qa_a_disposition', 'qa_a_report', 'qa_a_tipping'] as const;
export const ERROR_TAGS = ['err_evidence', 'err_rationale', 'err_policy', 'err_timeliness', 'err_screening', 'err_risk'] as const;

const DECIDED = ['approved', 'conditions', 'rejected'];
const DISPOSED = ['closed', 'escalated', 'report'];
/** Same definition as the Monitoring page and SLA badges: an alert is done once closed or reported; escalated alerts are still open work (for the AML officer). */
export const DONE_ALERT = ['closed', 'report'];

/** Small deterministic hash so the "random" sample is stable for a given seed (a month, say). */
function hash(s: string): number { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; }

type M = { id: string; reference: string; legal_name: string; status: string; analyst_name: string | null; sla_due: string; facts: unknown };
type A = { id: string; reference: string; merchant_id: string; status: string; rule: string; analyst_name: string | null; sla_due: string; disposed_at: string | null; created_at: string };
type D = { merchant_id: string; approved_at: string | null; created_at: string };

/** Deadlines are calendar dates: closing any time on the due day is on time; only a later close is a QA target. */
function timing(due: string, closed: string): 'late' | null {
  const end = new Date(due.slice(0, 10) + 'T23:59:59Z').getTime();
  return new Date(closed).getTime() > end ? 'late' : null;
}

/** Random sample at `rate` plus every risk-targeted item: report filed, risk overridden or closed after its due date. */
export function qaSample(merchants: M[], alerts: A[], decisions: D[], seed: string, rate = 0.1): QaTarget[] {
  const out: QaTarget[] = [];
  for (const m of merchants.filter((x) => DECIDED.includes(x.status))) {
    const d = decisions.find((x) => x.merchant_id === m.id && x.approved_at);
    const closedAt = d?.approved_at ?? d?.created_at ?? m.sla_due;
    const override = !!(m.facts as Record<string, unknown> | null)?.['risk_override_reason'];
    const reason: QaTarget['reason'] | null = override ? 'override' : timing(m.sla_due, closedAt) ?? (hash(seed + m.id) < rate ? 'random' : null);
    if (reason) out.push({ type: 'case', id: m.id, reference: m.reference, label: m.legal_name, analyst: m.analyst_name ?? '—', closedAt, reason });
  }
  for (const a of alerts.filter((x) => DISPOSED.includes(x.status))) {
    const m = merchants.find((x) => x.id === a.merchant_id);
    const closedAt = a.disposed_at ?? a.created_at;
    const reason: QaTarget['reason'] | null = a.status === 'report' ? 'report' : timing(a.sla_due, closedAt) ?? (hash(seed + a.id) < rate ? 'random' : null);
    if (reason) out.push({ type: 'alert', id: a.id, reference: a.reference, label: m?.legal_name ?? '', analyst: a.analyst_name ?? '—', closedAt, reason });
  }
  return out.sort((x, y) => y.closedAt.localeCompare(x.closedAt));
}

export function reviewResult(items: Record<string, QaItemResult>): 'pass' | 'fail' { return Object.values(items).includes('fail') ? 'fail' : 'pass'; }

/** Share of checklist items two reviewers scored the same way on the same file. */
export function calibration(a: QaReview, b: QaReview): number {
  const keys = [...new Set([...Object.keys(a.items), ...Object.keys(b.items)])];
  if (!keys.length) return 0;
  return Math.round((keys.filter((k) => a.items[k] === b.items[k]).length / keys.length) * 100);
}

export function qaStats(reviews: QaReview[], analystOf: (r: QaReview) => string) {
  const byAnalyst = new Map<string, { pass: number; total: number }>();
  for (const r of reviews) { const k = analystOf(r); const v = byAnalyst.get(k) ?? { pass: 0, total: 0 }; v.total++; if (r.result === 'pass') v.pass++; byAnalyst.set(k, v); }
  const errors = new Map<string, number>();
  for (const r of reviews) for (const e of r.errors) errors.set(e, (errors.get(e) ?? 0) + 1);
  return { passRate: reviews.length ? Math.round((reviews.filter((r) => r.result === 'pass').length / reviews.length) * 100) : 0, byAnalyst: [...byAnalyst].map(([analyst, v]) => ({ analyst, ...v, rate: Math.round((v.pass / v.total) * 100) })), errors: [...errors].sort((x, y) => y[1] - x[1]) };
}

/** Business days between two dates (Mon–Fri), never negative. */
function days(from: string, to: string | Date) { return Math.max(0, (new Date(to).getTime() - new Date(from).getTime()) / 86400000); }

export function opsMetrics(input: { merchants: M[]; alerts: A[]; decisions: D[]; reports: { alert_id: string | null }[]; memos: { ai_used?: boolean | null }[]; reviews: QaReview[] }, now: Date) {
  const { merchants, alerts, decisions, memos, reviews } = input;
  const open = merchants.filter((m) => !DECIDED.includes(m.status));
  const openAlerts = alerts.filter((a) => !DONE_ALERT.includes(a.status));
  const disposed = alerts.filter((a) => a.disposed_at);
  const ageBuckets = [
    { key: 'age_0_5', n: 0 }, { key: 'age_6_15', n: 0 }, { key: 'age_16_30', n: 0 }, { key: 'age_30', n: 0 },
  ];
  for (const a of openAlerts) { const d = days(a.created_at, now); ageBuckets[d <= 5 ? 0 : d <= 15 ? 1 : d <= 30 ? 2 : 3]!.n++; }
  const rules = [...new Set(alerts.map((a) => a.rule))].map((rule) => {
    const rs = alerts.filter((a) => a.rule === rule);
    const decided = rs.filter((a) => DISPOSED.includes(a.status));
    const esc = decided.filter((a) => a.status === 'escalated' || a.status === 'report').length;
    const rep = decided.filter((a) => a.status === 'report').length;
    return { rule, alerts: rs.length, decided: decided.length, escalation: decided.length ? Math.round((esc / decided.length) * 100) : 0, report: decided.length ? Math.round((rep / decided.length) * 100) : 0 };
  }).sort((x, y) => y.alerts - x.alerts);
  const analysts = [...new Set(alerts.map((a) => a.analyst_name ?? '—'))].map((name) => {
    const mine = disposed.filter((a) => (a.analyst_name ?? '—') === name);
    const span = mine.length ? Math.max(1, days(mine.map((a) => a.created_at).sort()[0]!, mine.map((a) => a.disposed_at!).sort().slice(-1)[0]!)) : 1;
    return { name, closed: mine.length, perDay: +(mine.length / span).toFixed(2), avgDays: mine.length ? +(mine.reduce((s, a) => s + days(a.created_at, a.disposed_at!), 0) / mine.length).toFixed(1) : 0 };
  });
  return {
    timeToDisposition: disposed.length ? +(disposed.reduce((s, a) => s + days(a.created_at, a.disposed_at!), 0) / disposed.length).toFixed(1) : 0,
    slaBreachRate: open.length + openAlerts.length ? Math.round(((open.filter((m) => isPastDue(m.sla_due, now)).length + openAlerts.filter((a) => isPastDue(a.sla_due, now)).length) / (open.length + openAlerts.length)) * 100) : 0,
    ageBuckets,
    rules,
    analysts,
    overrideRate: merchants.length ? Math.round((merchants.filter((m) => (m.facts as Record<string, unknown> | null)?.['risk_override_reason']).length / merchants.length) * 100) : 0,
    aiAcceptance: memos.length ? Math.round((memos.filter((m) => m.ai_used).length / memos.length) * 100) : 0,
    qaPassRate: reviews.length ? Math.round((reviews.filter((r) => r.result === 'pass').length / reviews.length) * 100) : 0,
    decisions: decisions.length,
  };
}

/** One step looser for each parameter: what "just below the line" means for that rule. */
export const LOOSEN: Record<string, (p: RuleParameters) => RuleParameters> = {
  structuring: (p) => ({ ...p, count: Math.max(1, (p.count ?? 5) - 1) }),
  rapid: (p) => ({ ...p, payout_ratio: Math.round((p.payout_ratio ?? 90) * 0.9) }),
  mule: (p) => ({ ...p, cards: Math.max(1, Math.round((p.cards ?? 20) * 0.9)) }),
  spike: (p) => ({ ...p, multiple: +((p.multiple ?? 3) * 0.9).toFixed(2) }),
  refund: (p) => ({ ...p, rate: +((p.rate ?? 10) * 0.9).toFixed(1) }),
  corridor: (p) => p,
};

type Tx = { merchant_id: string; id: string; amount: number | string; occurred_at: string; type: string; payer_country: string; card_fingerprint: string; channel: string };
type BM = { id: string; legal_name: string; expected_volume: number | string; created_at: string; facts?: unknown };

/** Run one rule over the whole history and compare it with what analysts concluded. */
export function backtest(txs: Tx[], merchants: BM[], alerts: A[], code: string, params: RuleParameters, now: Date) {
  const byMerchant = new Map<string, SyntheticTransaction[]>();
  for (const t of txs) byMerchant.set(t.merchant_id, [...(byMerchant.get(t.merchant_id) ?? []), { id: t.id, amount: Number(t.amount), at: t.occurred_at, type: t.type, country: t.payer_country, card: t.card_fingerprint, channel: t.channel }]);
  const fires = (p: RuleParameters) => merchants.filter((m) => detectMonitoring(byMerchant.get(m.id) ?? [], Number(m.expected_volume), relationshipStart(m), [{ code, enabled: true, parameters: p }], now).some((f) => f.rule === code)).map((m) => m.id);
  const flagged = fires(params);
  const knownBad = [...new Set(alerts.filter((a) => a.rule === code && (a.status === 'escalated' || a.status === 'report')).map((a) => a.merchant_id))];
  const knownClean = [...new Set(alerts.filter((a) => a.rule === code && a.status === 'closed').map((a) => a.merchant_id))];
  const caught = knownBad.filter((id) => flagged.includes(id));
  const loose = fires((LOOSEN[code] ?? ((p) => p))(params));
  const name = (id: string) => merchants.find((m) => m.id === id)?.legal_name ?? id;
  return {
    fired: flagged.length,
    knownBad: knownBad.length,
    caught: caught.length,
    recall: knownBad.length ? Math.round((caught.length / knownBad.length) * 100) : null,
    productivity: flagged.length ? Math.round((caught.length / flagged.length) * 100) : null,
    falsePositives: flagged.filter((id) => knownClean.includes(id)).map(name),
    missed: knownBad.filter((id) => !flagged.includes(id)).map(name),
    belowLine: loose.filter((id) => !flagged.includes(id)).map(name),
    flagged: flagged.map(name),
  };
}

export type RuleChange = { at: string; by: string; from: RuleParameters; to: RuleParameters; reason: string; status: 'proposed' | 'approved' | 'rejected'; approver?: string; decided_at?: string; shadow?: boolean };

export function ruleChanges(parameters: unknown): RuleChange[] {
  const v = (parameters as Record<string, unknown> | null)?.['_changes'];
  return Array.isArray(v) ? (v as RuleChange[]) : [];
}

/** Rule parameters without the bookkeeping keys (change log, shadow copy). */
export function liveParams(parameters: unknown): RuleParameters {
  return Object.fromEntries(Object.entries((parameters ?? {}) as Record<string, unknown>).filter(([k]) => !k.startsWith('_'))) as RuleParameters;
}
