import { describe, it, expect } from 'vitest';
import { sortCases, sortAlerts } from '@/lib/sorting';

const c = (reference: string, o: Record<string, unknown>) => ({ reference, legal_name: reference, status: 'new', risk: 'low', country: 'FR', sla_due: '2026-12-10', analyst_name: 'A', facts: {}, ...o });

describe('table sorting', () => {
  const rows = [c('A', { risk: 'medium', sla_due: '2026-12-09' }), c('B', { risk: 'high', sla_due: '2026-12-01' }), c('C', { risk: 'low', sla_due: '2026-12-05' })];
  it('sorts risk by severity, not alphabetically', () => {
    expect(sortCases(rows, 'risk', 'desc').map((r) => r.reference)).toEqual(['B', 'A', 'C']);
  });
  it('defaults to deadline order for an unknown column', () => {
    expect(sortCases(rows, 'nope', 'desc').map((r) => r.reference)).toEqual(['B', 'C', 'A']);
  });
  it('sorts progress numerically', () => {
    const p = [c('X', { facts: { completion: 9 } }), c('Y', { facts: { completion: 75 } })];
    expect(sortCases(p, 'progress', 'desc').map((r) => r.reference)).toEqual(['Y', 'X']);
  });
  it('sorts alerts by score', () => {
    const a = [{ reference: 'A1', rule: 'spike', score: 70, status: 'open', sla_due: 'x', analyst_name: 'a' }, { reference: 'A2', rule: 'mule', score: 92, status: 'open', sla_due: 'x', analyst_name: 'a' }];
    expect(sortAlerts(a, 'score', 'desc', () => '').map((r) => r.reference)).toEqual(['A2', 'A1']);
  });
});
