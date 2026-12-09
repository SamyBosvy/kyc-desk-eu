import { describe, it, expect } from 'vitest';
import { sharedCards, sharedPeople, filterTx, monthlyTotals, toCsv, whatIf, type Tx } from '@/lib/tx-tools';
import { weeklyTrends, slaCompliance, reviewPlan } from '@/lib/trends';

const tx = (id: string, merchant_id: string, o: Partial<Tx> = {}): Tx => ({ id, merchant_id, amount: 100, occurred_at: '2026-11-02T10:00:00Z', type: 'card_payment', payer_country: 'FR', card_fingerprint: 'fp_' + id, channel: 'ecom', ...o });

describe('transaction tools', () => {
  it('finds cards used at two merchants', () => {
    const r = sharedCards([tx('1', 'a', { card_fingerprint: 'fp_x' }), tx('2', 'b', { card_fingerprint: 'fp_x' }), tx('3', 'a')]);
    expect(r).toHaveLength(1);
    expect(r[0]!.merchants.map((m) => m.merchantId).sort()).toEqual(['a', 'b']);
  });
  it('finds the same person on two cases by name and birth date', () => {
    const p = (id: string, m: string, dob = '1980-01-01') => ({ id, merchant_id: m, full_name: 'Ann Lee', date_of_birth: dob });
    expect(sharedPeople([p('1', 'a'), p('2', 'b'), p('3', 'c', '1990-01-01')])).toHaveLength(1);
  });
  it('filters, totals per month and exports CSV', () => {
    const rows = [tx('1', 'a'), tx('2', 'a', { payer_country: 'DE', occurred_at: '2026-10-01T00:00:00Z' })];
    expect(filterTx(rows, { type: '', country: 'DE', card: '' })).toHaveLength(1);
    expect(monthlyTotals(rows).map((m) => m.month)).toEqual(['2026-10', '2026-11']);
    expect(toCsv(rows).split('\n')).toHaveLength(3);
  });
  it('what-if: a lower refund rate flags more merchants', () => {
    const rows = [tx('1', 'a'), tx('2', 'a'), tx('3', 'a'), tx('4', 'a'), tx('5', 'a', { type: 'refund' })];
    const merchants = [{ id: 'a', expected_volume: 1000, created_at: '2026-01-01', legal_name: 'A' }];
    const r = whatIf(rows, merchants, [{ code: 'refund', enabled: true, parameters: { rate: 50 } }], 'refund', { rate: 10 }, new Date('2026-12-06'));
    expect(r.before).toEqual([]);
    expect(r.after).toEqual(['A']);
  });
});

describe('dashboard trends and reviews', () => {
  const now = new Date('2026-12-06T09:00:00Z');
  it('buckets cases and decisions by week and computes SLA compliance', () => {
    const rows = weeklyTrends({ merchants: [{ id: 'm', created_at: '2026-12-01T09:00:00Z', sla_due: '2026-12-10T00:00:00Z', status: 'approved' }], decisions: [{ merchant_id: 'm', approved_at: '2026-12-03T09:00:00Z' }], alerts: [] }, now, 2);
    expect(rows[1]).toMatchObject({ opened: 1, decided: 1, onTime: 1 });
    expect(slaCompliance(rows)).toBe(100);
  });
  it('plans reviews by month with overdue first', () => {
    const m = (id: string) => ({ id, legal_name: id, reference: id, status: 'approved', risk: 'low' });
    const plan = reviewPlan([m('a'), m('b')], [{ merchant_id: 'a', next_review: '2026-01-01' }, { merchant_id: 'b', next_review: '2027-03-01' }], now);
    expect(plan.overdue.map((x) => x.id)).toEqual(['a']);
    expect(plan.months[0]!.month).toBe('2027-03');
  });
});
