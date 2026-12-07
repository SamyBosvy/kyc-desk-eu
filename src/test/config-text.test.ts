import { describe, it, expect } from 'vitest';
import { ruleText, percent, sortRules } from '@/lib/config-text';
import { en } from '@/locales/en';

const t = (k: string) => (en as Record<string, string>)[k] ?? k;
const money = (n: number) => `EUR ${n}`;

describe('configuration text from live parameters', () => {
  it('describes structuring from its parameters', () => {
    expect(ruleText('structuring', { count: 5, threshold: 10000, days: 7 }, t, money, 'en')).toBe('5 or more card payments just below EUR 10000 within 7 days');
  });
  it('follows a changed parameter', () => {
    expect(ruleText('refund', { rate: 12 }, t, money, 'en')).toBe('Refund or chargeback rate above 12%');
  });
  it('uses French percent spacing', () => {
    expect(percent(25, 'fr')).toBe('25 %');
  });
  it('keeps the rule order stable', () => {
    expect(sortRules([{ code: 'refund' }, { code: 'structuring' }]).map((r) => r.code)).toEqual(['structuring', 'refund']);
  });
});
