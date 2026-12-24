import { isPastDue } from '@/lib/deadlines';

// Explainable alert priority: a base score from the rule, then named factors that raise or lower it.
// Shown in the queue with its reasons so the analyst can see why one alert comes before another.
type Alert = { id: string; merchant_id: string; rule: string; score: number; status: string; sla_due: string; created_at: string };
type Merchant = { id: string; risk: string; created_at: string; facts?: unknown };
type Hit = { merchant_id: string; disposition: string | null; list_type: string };

export type Factor = { key: string; delta: number };
const OPEN = ['open', 'review'];
const DAY = 86400000;

export function alertPriority(a: Alert, ctx: { merchants: Merchant[]; alerts: Alert[]; hits: Hit[]; now: Date; rules?: { code: string; parameters: unknown }[] }): { score: number; factors: Factor[] } {
  const m = ctx.merchants.find((x) => x.id === a.merchant_id);
  const facts = (m?.facts ?? {}) as Record<string, unknown>;
  const factors: Factor[] = [];
  if (m?.risk === 'high') factors.push({ key: 'pf_risk_high', delta: 15 });
  else if (m?.risk === 'medium') factors.push({ key: 'pf_risk_medium', delta: 5 });
  if (ctx.hits.some((h) => h.merchant_id === a.merchant_id && h.disposition === 'true_match')) factors.push({ key: 'pf_true_match', delta: 10 });
  const sibling = ctx.alerts.filter((x) => x.id !== a.id && x.merchant_id === a.merchant_id && Math.abs(new Date(x.created_at).getTime() - new Date(a.created_at).getTime()) <= 30 * DAY);
  if (sibling.length) factors.push({ key: 'pf_siblings', delta: Math.min(15, sibling.length * 5) });
  if (sibling.some((x) => x.status === 'escalated' || x.status === 'report')) factors.push({ key: 'pf_sibling_escalated', delta: 10 });
  if (OPEN.includes(a.status) && isPastDue(a.sla_due, ctx.now)) factors.push({ key: 'pf_overdue', delta: 10 });
  const start = typeof facts['relationship_established_at'] === 'string' ? (facts['relationship_established_at'] as string) : m?.created_at;
  const ageDays = start ? (ctx.now.getTime() - new Date(start).getTime()) / DAY : 0;
  if (ageDays < 90) factors.push({ key: 'pf_new', delta: 5 });
  if (ageDays > 730) factors.push({ key: 'pf_long', delta: -10 });
  if (ctx.alerts.some((x) => x.id !== a.id && x.merchant_id === a.merchant_id && x.rule === a.rule && x.status === 'closed')) factors.push({ key: 'pf_closed_before', delta: -10 });
  if (ctx.rules && muteState(ctx.rules, a.merchant_id, a.rule, ctx.now)?.state === 'active') factors.push({ key: 'pf_muted', delta: -20 });
  const score = Math.max(0, Math.min(100, Math.round(a.score * 0.7 + factors.reduce((s, f) => s + f.delta, 0))));
  return { score, factors };
}

export type Mute = { merchant_id: string; until: string; reason: string; by: string };
/** Mutes live on the rule (parameters._mutes): decided merchants are read-only. */
export function muteState(rules: { code: string; parameters: unknown }[], merchantId: string, rule: string, now: Date): { state: 'active' | 'expired'; mute: Mute } | null {
  const v = (rules.find((r) => r.code === rule)?.parameters as Record<string, unknown> | undefined)?.['_mutes'];
  const m = (Array.isArray(v) ? (v as Mute[]) : []).filter((x) => x.merchant_id === merchantId).sort((a, b) => b.until.localeCompare(a.until))[0];
  return !m ? null : { state: new Date(m.until + 'T23:59:59Z') >= now ? 'active' : 'expired', mute: m };
}
