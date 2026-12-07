import { describe, it, expect } from 'vitest';
import { deskNotifications } from '@/lib/notifications';
import { volumeProfile } from '@/lib/volume-profile';

const now = new Date('2026-12-07T09:00:00Z');
const m = (id: string, o: Record<string, unknown> = {}) => ({ id, legal_name: `M${id}`, status: 'review', sla_due: '2026-12-20', edd_required: false, facts: {}, ...o });

describe('desk notifications', () => {
  it('lists approvals, deadlines due soon and overdue work', () => {
    const n = deskNotifications({ merchants: [m('1', { status: 'approval' }), m('2', { sla_due: '2026-12-08' }), m('3', { sla_due: '2026-12-01' })], alerts: [], hits: [], reports: [{ status: 'submitted' }] }, now);
    expect(n.map((x) => [x.key, x.count])).toEqual([['approvals', 2], ['dueSoon', 1], ['overdue', 1]]);
  });
});

describe('volume profile', () => {
  it('compares monthly totals with the declared monthly volume', () => {
    const tx = (d: string, a: number) => ({ amount: a, occurred_at: d, type: 'card_payment' });
    const v = volumeProfile([tx('2026-10-03', 15000), tx('2026-11-02', 50000), tx('2026-11-20', 21700), { amount: 999, occurred_at: '2026-11-21', type: 'payout' }], 30000)!;
    expect(v.peak).toEqual({ month: '2026-11', total: 71700 });
    expect(v.peakMultiple).toBe(2.4);
    expect(v.typicalMultiple).toBe(0.5);
  });
});
