import { describe, it, expect } from 'vitest';
import { modelAnswer, scoreAttempt } from '@/lib/training';
import { globalSearch } from '@/lib/global-search';
import { LEGAL_BASIS, LEGAL_BASIS_FR, legalRefs } from '@/lib/legal-basis';

const ctl = (key: string, done: boolean, count = 0, applies = true) => ({ key, done, count, applies }) as never;

describe('training reference answer', () => {
  const base = { status: 'review', risk: 'high', eddRequired: true, eddComplete: true, hits: [{ list_type: 'pep', disposition: 'true_match' }], triggers: ['trigPep'], complex: false, controls: [ctl('documents', true)], taxFlag: false };
  it('approves with conditions when a PEP case has all controls complete', () => {
    expect(modelAnswer(base)).toMatchObject({ decision: 'conditions', findings: ['f_pep'] });
  });
  it('requests information while a control is open', () => {
    expect(modelAnswer({ ...base, controls: [ctl('documents', false, 2)] }).decision).toBe('pending');
  });
  it('rejects on a confirmed sanctions match', () => {
    expect(modelAnswer({ ...base, hits: [{ list_type: 'sanctions', disposition: 'true_match' }] }).decision).toBe('rejected');
  });
  it('scores decision 40, risk 20, findings 5 each', () => {
    const m = modelAnswer(base);
    expect(scoreAttempt({ decision: 'conditions', risk: 'high', findings: ['f_pep'] }, m).score).toBe(100);
    expect(scoreAttempt({ decision: 'approved', risk: 'high', findings: [] }, m).score).toBe(55);
  });
});

describe('global search', () => {
  const data = {
    merchants: [{ id: 'm1', legal_name: 'Rivierelle Conseil', reference: 'NW-2026-014', country: 'FR' }],
    alerts: [{ id: 'a1', reference: 'ALT-2026-001', rule: 'structuring', merchant_id: 'm1' }],
    persons: [{ id: 'p1', merchant_id: 'm1', full_name: 'Élodie Rivière' }],
  };
  it('matches people without accents and links to their case', () => {
    expect(globalSearch('elodie', data, [], (r) => r)).toEqual([expect.objectContaining({ kind: 'person', caseId: 'm1' })]);
  });
  it('finds alerts by reference and cases by name', () => {
    expect(globalSearch('alt-2026', data, [], (r) => r)[0]!.kind).toBe('alert');
    expect(globalSearch('riv cons', data, [], (r) => r)[0]!.kind).toBe('case');
  });
});

describe('legal basis', () => {
  it('has a French line for every English reference', () => {
    for (const k of Object.keys(LEGAL_BASIS) as (keyof typeof LEGAL_BASIS)[]) expect(LEGAL_BASIS_FR[k].length).toBe(LEGAL_BASIS[k].length);
  });
  it('uses French spacing before colons', () => {
    expect(legalRefs('documents', 'fr')[0]!.text).toContain(' :');
  });
});
