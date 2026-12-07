import { describe, it, expect } from 'vitest';
import { attentionItems } from '@/lib/attention';

const now = new Date('2026-12-06T09:00:00Z');
const m = (id: string, o: Record<string, unknown> = {}) => ({ id, legal_name: `M${id}`, status: 'review', sla_due: '2026-12-10', edd_required: false, facts: {}, ...o });

describe('needs attention', () => {
  it('builds items from data, most urgent first, ignoring decided cases', () => {
    const items = attentionItems(
      {
        merchants: [
          m('1', { sla_due: '2026-12-01' }),
          m('2', { edd_required: true }),
          m('3', { facts: { tax_flag: true } }),
          m('4', { status: 'approved', sla_due: '2026-11-01' }),
        ],
        alerts: [{ id: 'a', reference: 'ALT-1', status: 'open', sla_due: '2026-12-02', merchant_id: '1' }],
        hits: [{ merchant_id: '2', list_type: 'pep', disposition: 'true_match' }],
      },
      now,
    );
    expect(items.map((i) => [i.key, i.count])).toEqual([['overdue', 1], ['pep', 1], ['alertsOverdue', 1], ['edd', 1], ['tax', 1]]);
    expect(items[0]!.target).toEqual({ kind: 'case', id: '1' });
  });
  it('returns nothing for a clean desk', () => {
    expect(attentionItems({ merchants: [m('1')], alerts: [], hits: [] }, now)).toEqual([]);
  });
});
