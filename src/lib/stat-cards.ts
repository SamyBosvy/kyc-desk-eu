import { overdueAlerts } from '@/lib/deadlines';

// Stat cards for each page. Pure functions so the counts can be tested.
export type StatCard = {key: string; hint: string; value: string | number; icon: 'inbox' | 'clock' | 'check' | 'activity' | 'alert' | 'gauge' | 'shield' | 'file'; kind: '' | 'warning' | 'info'; delta?: number; hintVars?: Record<string, string>; to?: 'queue' | 'approvals' | 'monitoring'};
type M = {status: string; created_at: string; sla_due: string; risk: string};
type A = {status: string; created_at: string; sla_due: string; score: number};
const DONE_CASE = ['approved', 'conditions', 'rejected'];
const DONE_ALERT = ['closed', 'report'];
const DAY = 86400000;

export function alertCards(alerts: A[], now: Date): StatCard[] {
  const open = alerts.filter((a) => !DONE_ALERT.includes(a.status));
  const weekAgo = now.getTime() - 7 * DAY;
  const overdue = overdueAlerts(open, now).length;
  const high = open.filter((a) => a.score >= 80).length;
  const age = open.length ? Math.round(open.reduce((s, a) => s + (now.getTime() - new Date(a.created_at).getTime()) / DAY, 0) / open.length) : 0;
  return [
    {key: 'openAlerts', hint: 'alertHint', value: open.length, icon: 'activity', kind: 'info', delta: alerts.filter((a) => new Date(a.created_at).getTime() >= weekAgo).length},
    {key: 'as_overdue', hint: 'as_overdueHint', value: overdue, icon: 'clock', kind: overdue ? 'warning' : ''},
    {key: 'as_high', hint: 'as_highHint', value: high, icon: 'alert', kind: ''},
    {key: 'as_age', hint: 'as_ageHint', value: age, icon: 'gauge', kind: ''},
  ];
}

export function dashboardCards(merchants: M[], alerts: A[], sla: number | null, now: Date): StatCard[] {
  const weekAgo = now.getTime() - 7 * DAY;
  return [
    {key: 'ds_live', hint: 'ds_liveHint', value: merchants.filter((m) => m.status === 'approved' || m.status === 'conditions').length, icon: 'shield', kind: ''},
    {key: 'activeCases', hint: 'caseHint', value: merchants.filter((m) => !DONE_CASE.includes(m.status)).length, icon: 'inbox', kind: '', delta: merchants.filter((m) => new Date(m.created_at).getTime() >= weekAgo).length, to: 'queue'},
    {key: 'openAlerts', hint: 'alertHint', value: alerts.filter((a) => !DONE_ALERT.includes(a.status)).length, icon: 'activity', kind: 'info', to: 'monitoring'},
    {key: 'ds_sla', hint: 'ds_slaHint', value: sla === null ? '—' : `${sla}%`, icon: 'check', kind: sla !== null && sla < 80 ? 'warning' : ''},
  ];
}
