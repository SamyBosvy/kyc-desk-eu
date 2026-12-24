import { attentionItems } from '@/lib/attention';
import { casesDueSoon } from '@/lib/deadlines';

export type Notice = { key: string; count: number; names: string[]; target: { kind: 'case' | 'alert' | 'approvals'; id?: string }; tone: 'danger' | 'warning' | 'info' };

type Data = Parameters<typeof attentionItems>[0] & { reports: { status: string; merchant_id?: string }[] };

/** Desk notifications: approvals waiting, deadlines today or tomorrow, then everything overdue. */
export function deskNotifications(data: Data, now: Date, txs: Parameters<typeof attentionItems>[2] = []): Notice[] {
  const out: Notice[] = [];
  const approvals = data.merchants.filter((m) => m.status === 'approval');
  const submitted = data.reports.filter((r) => r.status === 'submitted');
  const reportNames = submitted.map((r) => data.merchants.find((m) => m.id === r.merchant_id)?.legal_name).filter((n): n is string => !!n);
  if (approvals.length + submitted.length > 0) out.push({ key: 'approvals', count: approvals.length + submitted.length, names: [...approvals.map((m) => m.legal_name), ...reportNames], target: { kind: 'approvals' }, tone: 'info' });
  const dueSoon = casesDueSoon(data.merchants, now);
  if (dueSoon.length) out.push({ key: 'dueSoon', count: dueSoon.length, names: dueSoon.map((m) => m.legal_name), target: { kind: 'case', id: dueSoon[0]!.id }, tone: 'warning' });
  for (const a of attentionItems(data, now, txs)) {
    if (a.key === 'overdue' || a.key === 'alertsOverdue' || a.key === 'pep' || a.key === 'conditions') out.push({ key: a.key, count: a.count, names: a.names, target: a.target, tone: 'danger' });
  }
  return out;
}
