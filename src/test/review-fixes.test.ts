import {describe, expect, it} from 'vitest';
import {daysUntil, dayKey, DEMO_NOW, deskNow} from '@/lib/clock';
import {structuringSummary, linkedSummary, sortByDate, fill} from '@/lib/alert-explain';
import {actionLabel, isAutomaticRowEvent, visibleEvents} from '@/lib/audit-labels';
import {en} from '@/locales/en';

const t = (k: string) => (en as Record<string, string>)[k] ?? k;

describe('desk clock', () => {
  it('uses the frozen demo date in the demo and the real clock elsewhere', () => {
    expect(deskNow(true)).toBe(DEMO_NOW);
    expect(Math.abs(deskNow(false).getTime() - Date.now())).toBeLessThan(1000);
  });
  it('counts calendar days in Dublin time, whatever the machine time zone', () => {
    expect(dayKey(new Date('2026-12-10T17:00:00Z'))).toBe('2026-12-10');
    expect(daysUntil('2026-12-10T17:00:00Z', DEMO_NOW)).toBe(4);
    expect(daysUntil('2026-12-05T23:30:00Z', DEMO_NOW)).toBe(-1);
  });
});

describe('alert explanations come from the linked data', () => {
  const txs = [9700, 9200, 9500, 9300, 9600, 9400].map((amount, i) => ({amount, type: 'card_payment', occurred_at: `2026-11-0${6 - i}T10:00:00Z`}));
  it('summarises structuring from the actual payments', () => {
    expect(structuringSummary(txs, 10000)).toEqual({count: 6, min: 9200, max: 9700, days: 6});
  });
  it('ignores payouts and amounts outside the band', () => {
    expect(structuringSummary([{amount: 9500, type: 'payout', occurred_at: '2026-11-01T00:00:00Z'}, {amount: 12000, type: 'card_payment', occurred_at: '2026-11-01T00:00:00Z'}], 10000)).toBeNull();
  });
  it('sorts and totals linked transactions', () => {
    expect(sortByDate(txs)[0]!.amount).toBe(9400);
    expect(linkedSummary(txs)).toMatchObject({count: 6, total: 56700, from: '2026-11-01T10:00:00Z', to: '2026-11-06T10:00:00Z'});
    expect(fill('{a} and {b}', {a: 1})).toBe('1 and {b}');
  });
});

describe('audit labels', () => {
  it('hides automatic row changes with no signed-in actor only', () => {
    expect(isAutomaticRowEvent({action: 'decisions.insert', actor_id: null})).toBe(true);
    expect(isAutomaticRowEvent({action: 'decisions.insert', actor_id: 'u1'})).toBe(false);
    expect(isAutomaticRowEvent({action: 'decisions.validated', actor_id: null})).toBe(false);
    expect(visibleEvents([{action: 'documents.insert', actor_id: null}, {action: 'case.evidence_reviewed', actor_id: null}])).toHaveLength(1);
  });
  it('gives readable labels', () => {
    expect(actionLabel('decisions.validated', t)).toBe('Decision approved (four-eyes)');
    expect(actionLabel('documents.insert', t)).toBe('Document added');
    expect(actionLabel('something.custom_thing', t)).toBe('Something custom thing');
  });
});
