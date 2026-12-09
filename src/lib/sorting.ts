export type SortDir = 'asc' | 'desc';

const ORDERS: Record<string, string[]> = {
  caseStatus: ['new', 'review', 'pending', 'approval', 'approved', 'conditions', 'rejected'],
  alertStatus: ['open', 'review', 'escalated', 'report', 'closed'],
  risk: ['low', 'medium', 'high'],
};

const rank = (order: string, v: string) => {
  const i = ORDERS[order]!.indexOf(v);
  return i === -1 ? 99 : i;
};

function sortBy<T>(rows: T[], get: (r: T) => string | number, dir: SortDir, tie: (r: T) => string): T[] {
  const sign = dir === 'desc' ? -1 : 1;
  return [...rows].sort((a, b) => {
    const x = get(a);
    const y = get(b);
    const c = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), undefined, { sensitivity: 'base' });
    return c !== 0 ? c * sign : tie(a).localeCompare(tie(b));
  });
}

type CaseRow = { legal_name: string; status: string; risk: string; country: string; sla_due: string; analyst_name: string; facts: unknown; reference: string };

export const CASE_SORTS = ['merchant', 'status', 'risk', 'country', 'deadline', 'analyst', 'progress'] as const;

/** Sorts the case list by a column; unknown keys keep the deadline order. */
export function sortCases<T extends CaseRow>(rows: T[], key: string, dir: SortDir, countryName: (c: string) => string = (c) => c, progressOf?: (r: T) => number): T[] {
  const getters: Record<string, (r: T) => string | number> = {
    merchant: (r) => r.legal_name,
    status: (r) => rank('caseStatus', r.status),
    risk: (r) => rank('risk', r.risk),
    country: (r) => countryName(r.country),
    deadline: (r) => r.sla_due,
    analyst: (r) => r.analyst_name,
    progress: (r) => (progressOf ? progressOf(r) : Number(((r.facts ?? {}) as Record<string, unknown>)['completion'] ?? 0)),
  };
  const sorted = sortBy(rows, getters[key] ?? getters['deadline']!, getters[key] ? dir : 'asc', (r) => r.reference);
  if (getters[key] && key !== 'deadline') return sorted;
  // A decided case has no live deadline: keep it below the open ones.
  const done = (r: T) => ['approved', 'conditions', 'rejected'].includes(r.status);
  return [...sorted.filter((r) => !done(r)), ...sorted.filter(done)];
}

type AlertRow = { reference: string; rule: string; score: number; status: string; sla_due: string; analyst_name: string };

export const ALERT_SORTS = ['merchant', 'rule', 'score', 'status', 'deadline', 'analyst'] as const;

export function sortAlerts<T extends AlertRow>(rows: T[], key: string, dir: SortDir, merchantName: (r: T) => string, ruleName: (r: string) => string = (r) => r): T[] {
  const getters: Record<string, (r: T) => string | number> = {
    merchant: merchantName,
    rule: (r) => ruleName(r.rule),
    score: (r) => r.score,
    status: (r) => rank('alertStatus', r.status),
    deadline: (r) => r.sla_due,
    analyst: (r) => r.analyst_name,
  };
  const sorted = sortBy(rows, getters[key] ?? getters['deadline']!, getters[key] ? dir : 'asc', (r) => r.reference);
  if (getters[key] && key !== 'deadline') return sorted;
  // A finished alert has no live deadline: keep it below the open ones.
  const done = (r: T) => r.status === 'closed' || r.status === 'report';
  return [...sorted.filter((r) => !done(r)), ...sorted.filter(done)];
}
