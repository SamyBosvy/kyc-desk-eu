import { describe, it, expect } from 'vitest';
import { memoVersions, latestMemo, changedSections } from '@/lib/memo-history';
import { conditionStatus } from '@/lib/conditions';
import { explainMatch } from '@/lib/match-explain';
import { checkMemo } from '@/lib/memo-check';

describe('memo history', () => {
  const rows = [
    { id: '2', sections: { context: 'v2', _saved_at: '2026-12-02T10:00:00Z' }, author_id: 'u', ai_used: true },
    { id: '1', sections: { context: 'v1' }, author_id: null, ai_used: false },
  ];
  it('orders versions with the original first and returns the latest text without internal keys', () => {
    expect(memoVersions(rows).map((r) => r.id)).toEqual(['1', '2']);
    expect(latestMemo(rows)).toEqual({ context: 'v2' });
    expect(changedSections(rows[1], rows[0]!)).toEqual(['context']);
  });
});

describe('approval conditions', () => {
  it('flags months above the cap and expired conditions', () => {
    const tx = (d: string, a: number) => ({ id: d, merchant_id: 'm', amount: a, occurred_at: d, type: 'card_payment', payer_country: 'FR', card_fingerprint: null, channel: null });
    const st = conditionStatus({ volume_cap: 1000, restrictions: '', expires_on: '2026-12-01', follow_up_on: '2027-01-01' }, [tx('2026-11-02T00:00:00Z', 800), tx('2026-11-20T00:00:00Z', 400), tx('2026-10-02T00:00:00Z', 500)], '2026-12-06');
    expect(st.breaches.map((b) => b.month)).toEqual(['2026-11']);
    expect(st.expired).toBe(true);
    expect(st.followUpDue).toBe(false);
  });
});

describe('screening explanation', () => {
  it('calls a same-name, different-birth-date hit a likely namesake', () => {
    const r = explainMatch({ name: 'Élena Solvar', dob: '1982-06-18', nationality: 'ES' }, { name: 'Elena Solvar', dob: '1967-03-09', nationality: 'ES' });
    expect(r.factors[0]!.result).toBe('match');
    expect(r.verdict).toBe('likely_namesake');
  });
  it('ignores legal-form words when comparing company names', () => {
    expect(explainMatch({ name: 'Les Jardins de Mireval SAS', country: 'FR' }, { name: 'Jardins Mireval Trading FZE', country: 'AE' }).factors[0]!.result).toBe('partial');
  });
});

describe('memo check', () => {
  const base = { pep: true, risk: 'high', eddRequired: true, openHits: 0, docIssues: 0, taxFlag: false, complex: false };
  it('flags a missing PEP and a contradicting risk level', () => {
    const keys = checkMemo({ context: 'Low risk merchant, enhanced due diligence done.' }, base).map((f) => f.key);
    expect(keys).toContain('mc_pepMissing');
    expect(keys).toContain('mc_riskContradiction');
  });
  it('passes a consistent memo, in French too', () => {
    expect(checkMemo({ context: 'Risque élevé. PPE confirmée, vigilance renforcée réalisée.' }, base)).toEqual([]);
  });
});
