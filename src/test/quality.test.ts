import { describe, expect, it } from 'vitest';
import { qaSample, calibration, reviewResult, opsMetrics, backtest, liveParams, LOOSEN } from '@/lib/quality';
import { extraEn, extraFr } from '@/locales/extra';
import { DEMO_QA_REVIEWS } from '@/lib/demo-qa';
import { cddRecord } from '@/lib/cdd-record';

const m = (id: string, status: string, over = false) => ({ id, reference: 'NW-' + id, legal_name: 'Co ' + id, status, analyst_name: 'A', sla_due: '2026-12-01T00:00:00Z', facts: over ? { risk_override_reason: 'x' } : {} });
const a = (id: string, merchant_id: string, status: string, rule = 'structuring') => ({ id, reference: 'ALT-' + id, merchant_id, status, rule, analyst_name: 'A', sla_due: '2026-12-10T00:00:00Z', disposed_at: status === 'open' ? null : '2026-11-20T00:00:00Z', created_at: '2026-11-10T00:00:00Z' });

describe('108 QA sampling', () => {
  it('always takes risk-targeted files and only closed work', () => {
    const merchants = [m('1', 'approved', true), m('2', 'review'), m('3', 'approved')];
    const alerts = [a('9', '1', 'report'), a('8', '1', 'open')];
    const s = qaSample(merchants, alerts, [{ merchant_id: '3', approved_at: '2026-11-01T00:00:00Z', created_at: '2026-10-01T00:00:00Z' }], '2026-12', 0);
    expect(s.map((x) => x.reason).sort()).toEqual(['override', 'report']);
    expect(s.some((x) => x.id === '2' || x.id === '8')).toBe(false);
  });
  it('is stable for a seed', () => {
    const merchants = Array.from({ length: 40 }, (_, i) => m(String(i), 'approved'));
    expect(qaSample(merchants, [], [], '2026-12', 0.2)).toEqual(qaSample(merchants, [], [], '2026-12', 0.2));
  });
  it('fails a review on any failed item and measures calibration', () => {
    expect(reviewResult({ x: 'pass', y: 'fail' })).toBe('fail');
    expect(reviewResult({ x: 'pass', y: 'na' })).toBe('pass');
    expect(calibration(DEMO_QA_REVIEWS[0]!, DEMO_QA_REVIEWS[1]!)).toBe(83);
  });
});

describe('109 ops metrics', () => {
  it('computes conversion per rule and backlog ageing', () => {
    const r = opsMetrics({ merchants: [m('1', 'review')], alerts: [a('1', '1', 'report'), a('2', '1', 'closed'), a('3', '1', 'open')], decisions: [], reports: [], memos: [{ ai_used: true }, { ai_used: false }], reviews: [] }, new Date('2026-12-06T09:00:00Z'));
    expect(r.rules[0]).toMatchObject({ rule: 'structuring', alerts: 3, decided: 2, escalation: 50, report: 50 });
    expect(r.aiAcceptance).toBe(50);
    expect(r.ageBuckets.find((b) => b.key === 'age_16_30')!.n).toBe(1);
  });
});

describe('110 rule backtest', () => {
  it('reports recall against escalated cases and the below-the-line sample', () => {
    const tx = Array.from({ length: 5 }, (_, i) => ({ merchant_id: '1', id: 't' + i, amount: 9800, occurred_at: `2026-11-0${i + 1}T10:00:00Z`, type: 'card_payment', payer_country: 'FR', card_fingerprint: 'c' + i, channel: 'online' }));
    const merchants = [{ id: '1', legal_name: 'Co 1', expected_volume: 100000, created_at: '2025-01-01T00:00:00Z' }];
    const live = backtest(tx, merchants, [a('1', '1', 'escalated')], 'structuring', { threshold: 10000, count: 5, days: 7 }, new Date('2026-12-06T00:00:00Z'));
    expect(live.recall).toBe(100);
    const strict = backtest(tx, merchants, [a('1', '1', 'escalated')], 'structuring', { threshold: 10000, count: 6, days: 7 }, new Date('2026-12-06T00:00:00Z'));
    expect(strict.missed).toEqual(['Co 1']);
    expect(strict.belowLine).toEqual(['Co 1']);
    expect(LOOSEN['structuring']!({ count: 6 }).count).toBe(5);
  });
  it('keeps bookkeeping keys out of live parameters', () => {
    expect(liveParams({ count: 5, _changes: [], _shadow: { count: 4 } })).toEqual({ count: 5 });
  });
});

describe('extra strings', () => {
  it('has a French string for every English one, with narrow spaces', () => {
    expect(Object.keys(extraFr).sort()).toEqual(Object.keys(extraEn).sort());
    for (const v of Object.values(extraFr)) expect(v).not.toMatch(/[^  ][:;?!](\s|$)|[  ][:;?!%]/);
  });
});

describe('111 AI evidence', () => {
  it('drops unknown citations and counts uncited sentences', async () => {
    const { buildEvidence, parseAiRun, actorKind } = await import('@/lib/ai-evidence');
    const ev = buildEvidence({ merchant: { id: 'm', legal_name: 'Co' }, persons: [{ id: 'p', full_name: 'Ann' }], hits: [], documents: [] });
    expect(ev.map((e) => e.id)).toEqual(['E1', 'E2']);
    const run = parseAiRun('```json\n{"sentences":[{"text":"A.","evidence":["E1","E9"]},{"text":"B.","evidence":[]}],"steps":["x"]}\n```', ev);
    expect(run.sentences[0]!.evidence).toEqual(['E1']);
    expect(run.uncited).toBe(1);
    expect(parseAiRun('plain text', ev).uncited).toBe(1);
    expect(actorKind('ai.memo_suggested')).toBe('ai');
    expect(actorKind('ai.suggestion_edited')).toBe('ai_human');
    expect(actorKind('memos.insert')).toBe('human');
  });
});

describe('112/113 report quality and register check', () => {
  it('scores a thin draft low and a complete draft high', async () => {
    const { strQuality } = await import('@/lib/str-quality');
    const thin = strQuality({ sections: { facts: 'Odd payments.' }, persons: [{ full_name: 'Leon Brumere' }], merchantName: 'Fernquay Studio', linkedTx: 0, typology: '' });
    expect(thin.score).toBeLessThan(50);
    const full = strQuality({ sections: { facts: 'Fernquay Studio received card payments from 25 cards. '.repeat(25), suspicion: 'Money-mule pattern.', diligence: 'Leon Brumere owns 40%.', measures: 'Payout hold and enhanced monitoring recommended.' }, persons: [{ full_name: 'Leon Brumere' }], merchantName: 'Fernquay Studio', linkedTx: 28, typology: 'typ_mule' });
    expect(full.score).toBe(100);
  });
  it('flags owners missing from the register and share gaps', async () => {
    const { compareRegister } = await import('@/lib/bo-register');
    const r = compareRegister([{ name: 'Femke Mosselijn', shares: 60 }, { name: 'Joost Lunewald', shares: 40 }], { register: 'x', extracted_at: '2026-11-28', owners: [{ name: 'Femke Mosselijn', share: 100 }] });
    expect(r!.mismatch).toBe(true);
    expect(r!.rows.map((x) => x.issue)).toEqual(['share', 'decl_only']);
    expect(compareRegister([{ name: 'Émilie Virelanc', shares: 60 }], { register: 'x', extracted_at: 'x', owners: [{ name: 'Emilie Virelanc', share: 60 }] })!.mismatch).toBe(false);
  });
});

describe('extra strings do not shadow existing keys', () => {
  it('uses new key names only', async () => {
    const { en } = await import('@/locales/en');
    expect(Object.keys(extraEn).filter((k) => k in en)).toEqual([]);
  });
});

describe('114 CDD record', () => {
  it('flags a stale register extract, ID name gaps and the no-BO path', async () => {
    const { cddRecord } = await import('@/lib/cdd-record');
    const now = new Date('2026-12-06T09:00:00Z');
    const f = cddRecord({ legal_name: 'Co', trading_name: 'Co', country: 'FR', facts: {} }, [{ id: 'p', full_name: 'Ann Lee', nationality: 'FR', date_of_birth: '1990-01-01', roles: ['director'] }], [{ type: 'register', issue_date: '2026-06-01', person_id: null }, { type: 'id', person_id: 'p', name_on_document: 'Anne Lee' }], 0, now);
    expect(f.find((x) => x.key === 'cdd_register')!.ok).toBe(false);
    expect(f.find((x) => x.key === 'cdd_names_id')!.detail!['names']).toBe('Ann Lee');
    expect(f.find((x) => x.key === 'cdd_no_bo')!.ok).toBe(false);
  });
});

describe('115/116 priority and mutes', () => {
  it('explains the score with factors that go both ways', async () => {
    const { alertPriority, muteState } = await import('@/lib/alert-priority');
    const now = new Date('2026-12-06T09:00:00Z');
    const merchants = [{ id: 'm', risk: 'high', created_at: '2026-11-01T00:00:00Z', facts: {} }];
    const al = (id: string, status: string, rule = 'mule') => ({ id, merchant_id: 'm', rule, score: 80, status, sla_due: '2026-12-01T00:00:00Z', created_at: '2026-11-20T00:00:00Z' });
    const alerts = [al('a', 'open'), al('b', 'escalated', 'spike')];
    const p = alertPriority(alerts[0]!, { merchants, alerts, hits: [], now });
    expect(p.factors.map((f) => f.key)).toEqual(['pf_risk_high', 'pf_siblings', 'pf_sibling_escalated', 'pf_overdue', 'pf_new']);
    expect(p.score).toBe(100);
    const rules = [{ code: 'mule', parameters: { _mutes: [{ merchant_id: 'm', until: '2026-12-01', reason: 'x', by: 'y' }] } }];
    expect(muteState(rules, 'm', 'mule', now)!.state).toBe('expired');
  });
});

describe('117 shared attributes', () => {
  it('links companies, not cases of the same company, and flags declined customers', async () => {
    const { sharedAttributes } = await import('@/lib/tx-tools');
    const m = (id: string, reg: string, status: string, ip: string) => ({ id, registration_number: reg, legal_name: id, status, facts: { contact: { ip } } });
    const r = sharedAttributes([m('a', 'R1', 'approved', '1.1.1.1'), m('a2', 'R1', 'review', '1.1.1.1'), m('b', 'R2', 'rejected', '1.1.1.1'), m('c', 'R3', 'new', '9.9.9.9')]);
    expect(r).toHaveLength(1);
    expect(r[0]!.merchantIds).toEqual(['a', 'b']);
    expect(r[0]!.exited).toEqual(['b']);
  });
});

describe('118 registry events', () => {
  it('pairs events with their assessment and scopes the review', async () => {
    const { pairEvents, EVENT_SCOPE } = await import('@/lib/registry-events');
    const rows = [{ id: 'e1', merchant_id: 'm', action: 'registry.event', after_data: { type: 'ubo_change', detail: 'x' }, actor_name: 'feed', rationale: 'x', created_at: '2026-12-01T00:00:00Z' }, { id: 'e2', merchant_id: 'm', action: 'registry.event_assessed', after_data: { event_id: 'e1', material: true }, actor_name: 'Ann', rationale: 'new owner', created_at: '2026-12-02T00:00:00Z' }];
    const ev = pairEvents(rows);
    expect(ev).toHaveLength(1);
    expect(ev[0]!.assessed!.material).toBe(true);
    expect(EVENT_SCOPE.document_expiry).toEqual(['documents']);
  });
});

describe('120 marketplace', () => {
  it('flags outliers, missing owners and high-risk countries and proposes the next sample', async () => {
    const { marketplaceReview } = await import('@/lib/marketplace');
    const s = (name: string, v: number, cdd: 'verified' | 'pending' | 'missing_ubo', country = 'NL', sampled = false) => ({ name, country, mcc: '5942', monthly_volume: v, onboarded: '2026-01-01', cdd, sampled });
    const r = marketplaceReview({ model: 'pf', settlement: 'bulk', sub_merchants: [s('A', 5000, 'verified'), s('B', 4000, 'verified'), s('C', 48000, 'missing_ubo', 'NL', true), s('D', 3000, 'pending', 'ZZ')] }, 75000, ['ZZ']);
    expect(r.rows.find((x) => x.name === 'C')!.flags).toEqual(['mp_f_missing_ubo', 'mp_f_outlier']);
    expect(r.nextSample).toEqual(['D']);
  });
});

describe('127 case timeline', () => {
  it('merges sources newest first and hides automatic row events', async () => {
    const { caseTimeline } = await import('@/lib/case-timeline');
    const tl = caseTimeline({ audit: [{ created_at: '2026-12-01T10:00:00Z', action: 'memos.insert', actor_name: null, actor_id: null, rationale: null }, { created_at: '2026-12-02T10:00:00Z', action: 'ai.memo_suggested', actor_name: 'AI assistant', actor_id: 'u', rationale: null }], documents: [{ type: 'id', issue_date: '2026-01-05', name_on_document: 'Ann', status: 'verified' }], alerts: [], decisions: [{ created_at: '2026-12-03T10:00:00Z', approved_at: null, outcome: 'approved', status: 'pending' }], memo: [], merchant: { facts: { screening_runs: [{ at: '2026-11-30T10:00:00Z', subjects: 3, added: 0 }] } } }, (k) => k);
    expect(tl.map((e) => e.kind)).toEqual(['decision', 'ai', 'screening', 'document']);
  });
});

describe('bug scan 3 fixes', () => {
  it('judges the register extract at the decision date, not today', () => {
    const m = { legal_name: 'Co', trading_name: 'Co', country: 'FR', facts: {} };
    const people = [{ id: 'p', full_name: 'Ann Lee', nationality: 'FR', date_of_birth: '1990-01-01', roles: ['director'] }];
    const docs = [{ type: 'register', issue_date: '2026-06-01', person_id: null, name_on_document: null }];
    const later = new Date('2027-06-01T00:00:00Z');
    expect(cddRecord(m, people, docs as never, 1, later).find((f) => f.key === 'cdd_register')?.ok).toBe(false);
    expect(cddRecord(m, people, docs as never, 1, later, '2026-06-20T00:00:00Z').find((f) => f.key === 'cdd_register')?.ok).toBe(true);
  });
  it('fails the trade-name check when no trade name is recorded', () => {
    const f = cddRecord({ legal_name: 'Co', trading_name: '', country: 'FR', facts: {} }, [], [], 1, new Date());
    expect(f.find((x) => x.key === 'cdd_legal_trade')?.ok).toBe(false);
  });
});

describe('bug scan 3 fixes (labels and rules)', () => {
  it('translates tab titles but keeps names', async () => {
    const { tabTitle } = await import('@/lib/i18n');
    expect(tabTitle('Monitoring · KYC Desk', 'fr')).toBe('Surveillance · KYC Desk');
    expect(tabTitle('Ormeclair Services · KYC Desk', 'fr')).toBe('Ormeclair Services · KYC Desk');
    expect(tabTitle('Pilotage · KYC Desk', 'en')).toBe('Dashboard · KYC Desk');
  });
  it('labels transaction types apart from rule names', async () => {
    const { txType } = await import('@/lib/tx-type');
    const t = (k: string) => (extraEn as Record<string, string>)[k] ?? k;
    expect(txType(t, 'refund')).toBe('Refund');
  });
  it('raises EDD and forced-high from marketplace sub-merchants', async () => {
    const { eddTriggers, forcedHighReasons } = await import('@/lib/case-insights');
    const merchant = { country: 'NL', mcc: '5942', sector: 'retail', expected_volume: 30000, facts: { marketplace: { model: 'm', settlement: 'bulk', sub_merchants: [{ name: 'A', country: 'NL', mcc: '5942', monthly_volume: 5000, onboarded: '2026-01-01', cdd: 'verified' }, { name: 'B', country: 'ZZ', mcc: '5999', monthly_volume: 20000, onboarded: '2026-01-01', cdd: 'missing_ubo' }] } } };
    const s = { high_risk_countries: ['ZZ'] };
    expect(forcedHighReasons([], [], merchant, [], false, s).map((r) => r.key)).toContain('forcedSubMerchant');
    expect(eddTriggers([], merchant, [], false, true, s).map((r) => r.key)).toContain('trigMarketplace');
  });
});
