/** Runs the real server-function handlers for the signed-in desk (item 49) against an in-memory database. */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeDb } from './fake-supabase';

type Handler = (a: { data: unknown; context: { supabase: unknown; userId: string } }) => Promise<unknown>;

vi.mock('@tanstack/react-start', () => ({
  createServerFn: () => {
    let schema: { parse: (x: unknown) => unknown } | null = null;
    const b: Record<string, unknown> = {};
    b['middleware'] = () => b;
    b['inputValidator'] = (s: { parse: (x: unknown) => unknown }) => { schema = s; return b; };
    b['handler'] = (fn: Handler) => async (a: { data: unknown; context: { supabase: unknown; userId: string } }) => fn({ ...a, data: schema ? schema.parse(a.data) : a.data });
    return b;
  },
}));
vi.mock('@/integrations/supabase/auth-middleware', () => ({ requireSupabaseAuth: {} }));
vi.mock('@/integrations/supabase/client.server', () => ({ get supabaseAdmin() { return (globalThis as unknown as { __admin: unknown }).__admin; } }));

const A = await import('@/lib/actions.functions');
const PRIVATE = '00000000-0000-4000-8000-000000000002';
const OWNER = '11111111-1111-4111-8111-111111111111';
const ANALYST = '22222222-2222-4222-8222-222222222222';
const REVIEWER = '33333333-3333-4333-8333-333333333333';
const REVIEWER2 = '44444444-4444-4444-8444-444444444444';
const M1 = '55555555-5555-4555-8555-555555555555';
const DEMO_M = '66666666-6666-4666-8666-666666666666';

let db: FakeDb;
const call = (fn: unknown, userId: string, data: unknown) => (fn as Handler)({ data, context: { supabase: db.client(userId), userId } });
const uuid = () => crypto.randomUUID();

beforeEach(() => {
  db = new FakeDb();
  (globalThis as unknown as { __admin: unknown }).__admin = db.client('service');
  db.tables['user_roles'] = [
    { user_id: OWNER, role: 'owner', active: true }, { user_id: ANALYST, role: 'analyst', active: true },
    { user_id: REVIEWER, role: 'reviewer', active: true }, { user_id: REVIEWER2, role: 'reviewer', active: true },
  ];
  db.tables['profiles'] = [
    { id: OWNER, display_name: 'Olive Owner' }, { id: ANALYST, display_name: 'Ana Analyst' },
    { id: REVIEWER, display_name: 'Rita Reviewer' }, { id: REVIEWER2, display_name: 'Remy Reviewer' },
  ];
  db.tables['workspace_settings'] = [{ workspace_id: PRIVATE, sla_days: 5, screening_threshold: 85, watchlists: [{ name: 'Viktor Testanov', type: 'sanctions', birth: '1970-01-01', nationality: 'ZZ' }] }];
  db.tables['merchants'] = [
    { id: M1, workspace_id: PRIVATE, reference: 'KYB-1', legal_name: 'Larkfen Supplies', status: 'approved', risk: 'medium', assigned_to: ANALYST, analyst_name: 'Ana Analyst', expected_volume: 50000, created_at: '2026-01-01T00:00:00Z', facts: { address: '1 Main St' } },
    { id: DEMO_M, workspace_id: '00000000-0000-4000-8000-000000000001', reference: 'NW-1', legal_name: 'Demo Co', status: 'review', facts: {} },
  ];
  db.tables['monitoring_rules'] = [{ id: uuid(), workspace_id: PRIVATE, code: 'structuring', enabled: true, parameters: { threshold: 10000, count: 5, days: 7, _mutes: [{ merchant_id: 'keep-me', until: '2099-01-01', reason: 'old', by: 'x' }] } }];
  db.rpcs['alert_action'] = (args) => { const a = db.t('alerts').find((r) => r['id'] === args['_id'])!; a['status'] = 'review'; a['rationale'] = args['_rationale']; return a['id']; };
  db.rpcs['can_edit_case'] = () => true;
});
const rule = () => db.t('monitoring_rules')[0]!;
const params = () => rule()['parameters'] as Record<string, unknown>;
const audit = (action: string) => db.t('audit_events').filter((e) => e['action'] === action);

describe('rule changes are maker-checker', () => {
  it('lets an analyst propose, blocks a second pending proposal, and blocks the proposer from deciding', async () => {
    await call(A.proposeRuleChange, ANALYST, { id: rule()['id'], to: { threshold: 10000, count: 4, days: 7 }, reason: 'Backtest shows no loss', shadow: false });
    expect((params()['_changes'] as { status: string }[])[0]!.status).toBe('proposed');
    await expect(call(A.proposeRuleChange, OWNER, { id: rule()['id'], to: { count: 3 }, reason: 'Another change', shadow: false })).rejects.toThrow('CHANGE_PENDING');
    await expect(call(A.decideRuleChange, ANALYST, { id: rule()['id'], approve: true, comment: 'Looks right to me' })).rejects.toThrow('APPROVER_REQUIRED');
    expect(audit('rule.change_proposed')).toHaveLength(1);
  });
  it('blocks a reviewer from approving their own proposal', async () => {
    await call(A.proposeRuleChange, REVIEWER, { id: rule()['id'], to: { threshold: 10000, count: 4, days: 7 }, reason: 'Backtest shows no loss', shadow: false });
    await expect(call(A.decideRuleChange, REVIEWER, { id: rule()['id'], approve: true, comment: 'Approving my own' })).rejects.toThrow('FOUR_EYES_REQUIRED');
  });
  it('needs a written reason of at least 8 characters to decide', async () => {
    await call(A.proposeRuleChange, ANALYST, { id: rule()['id'], to: { count: 4 }, reason: 'Backtest shows no loss', shadow: false });
    await expect(call(A.decideRuleChange, REVIEWER, { id: rule()['id'], approve: true, comment: 'ok' })).rejects.toThrow();
  });
  it('applies an approved live change and keeps mutes', async () => {
    await call(A.proposeRuleChange, ANALYST, { id: rule()['id'], to: { threshold: 10000, count: 4, days: 7 }, reason: 'Backtest shows no loss', shadow: false });
    await call(A.decideRuleChange, REVIEWER, { id: rule()['id'], approve: true, comment: 'Backtest checked, agreed' });
    expect(params()['count']).toBe(4);
    expect((params()['_mutes'] as unknown[]).length).toBe(1);
    expect((params()['_changes'] as { status: string; approver: string }[])[0]).toMatchObject({ status: 'approved', approver: 'Rita Reviewer' });
    expect(audit('rule.change_approved')).toHaveLength(1);
  });
  it('runs an approved shadow change beside the live rule without changing it', async () => {
    await call(A.proposeRuleChange, ANALYST, { id: rule()['id'], to: { threshold: 10000, count: 4, days: 7 }, reason: 'Try it in shadow first', shadow: true });
    await call(A.decideRuleChange, REVIEWER, { id: rule()['id'], approve: true, comment: 'Shadow for a month' });
    expect(params()['count']).toBe(5);
    expect(params()['_shadow']).toMatchObject({ count: 4 });
  });
  it('leaves the rule unchanged when rejected', async () => {
    await call(A.proposeRuleChange, ANALYST, { id: rule()['id'], to: { count: 2 }, reason: 'Catch more cases', shadow: false });
    await call(A.decideRuleChange, REVIEWER, { id: rule()['id'], approve: false, comment: 'Too many false positives' });
    expect(params()['count']).toBe(5);
    expect(audit('rule.change_rejected')).toHaveLength(1);
  });
});

describe('mute and lift', () => {
  it('only reviewers or owners can mute, only private merchants, one mute per merchant', async () => {
    const input = { merchant_ids: [M1], rule: 'structuring', days: 30, reason: 'Known seasonal pattern' };
    await expect(call(A.muteRule, ANALYST, input)).rejects.toThrow('APPROVER_REQUIRED');
    await expect(call(A.muteRule, REVIEWER, { ...input, merchant_ids: [DEMO_M] })).rejects.toThrow('NOT_ALLOWED');
    await call(A.muteRule, REVIEWER, input);
    await call(A.muteRule, REVIEWER, { ...input, days: 60 });
    const mutes = params()['_mutes'] as { merchant_id: string }[];
    expect(mutes.filter((m) => m.merchant_id === M1)).toHaveLength(1);
    expect(mutes.some((m) => m.merchant_id === 'keep-me')).toBe(true);
    expect(audit('alert.rule_muted')).toHaveLength(2);
  });
  it('lifts a mute and keeps the others', async () => {
    await call(A.muteRule, REVIEWER, { merchant_ids: [M1], rule: 'structuring', days: 30, reason: 'Known seasonal pattern' });
    await expect(call(A.unmuteRule, ANALYST, { merchant_ids: [M1], rule: 'structuring', reason: 'Pattern changed' })).rejects.toThrow('APPROVER_REQUIRED');
    await call(A.unmuteRule, OWNER, { merchant_ids: [M1], rule: 'structuring', reason: 'Pattern changed' });
    const mutes = params()['_mutes'] as { merchant_id: string }[];
    expect(mutes.map((m) => m.merchant_id)).toEqual(['keep-me']);
    expect(audit('alert.rule_unmuted')).toHaveLength(1);
  });
});

describe('bulk close', () => {
  it('closes open alerts with a media search and skips the rest with a reason', async () => {
    const ok = uuid(), noMedia = uuid(), done = uuid();
    db.tables['alerts'] = [
      { id: ok, reference: 'ALT-1', status: 'open', merchant_id: M1 },
      { id: noMedia, reference: 'ALT-2', status: 'open', merchant_id: M1 },
      { id: done, reference: 'ALT-3', status: 'closed', merchant_id: M1 },
    ];
    db.tables['adverse_media_searches'] = [{ alert_id: ok }, { alert_id: done }];
    const r = await call(A.bulkCloseAlerts, ANALYST, { ids: [ok, noMedia, done], rationale: 'Seasonal peak, invoices on file' }) as { closed: number; skipped: { reference: string; reason: string }[] };
    expect(r.closed).toBe(1);
    expect(r.skipped).toEqual([{ reference: 'ALT-2', reason: 'media' }, { reference: 'ALT-3', reason: 'status' }]);
    expect(db.t('alerts').find((a) => a['id'] === ok)!['status']).toBe('review');
  });
  it('needs one written reason', async () => {
    await expect(call(A.bulkCloseAlerts, ANALYST, { ids: [uuid()], rationale: 'short' })).rejects.toThrow();
  });
});

describe('QA review', () => {
  const alertId = '77777777-7777-4777-8777-777777777777';
  beforeEach(() => {
    db.tables['alerts'] = [{ id: alertId, merchant_id: M1, reference: 'ALT-9', rule: 'structuring', score: 60, status: 'closed', facts: { a: 1 }, assigned_to: ANALYST, prepared_by: ANALYST, approved_by: REVIEWER, analyst_name: 'Ana Analyst' }];
    db.tables['alert_transactions'] = [{ alert_id: alertId, transaction_id: 't1' }, { alert_id: alertId, transaction_id: 't2' }];
  });
  const review = (extra: Record<string, unknown> = {}) => ({ target_type: 'alert', target_id: alertId, items: { qa_a_media: 'pass' }, comments: {}, errors: [], reopened: false, ...extra });
  it('blocks analysts and anyone who worked the file', async () => {
    await expect(call(A.saveQaReview, ANALYST, review())).rejects.toThrow('APPROVER_REQUIRED');
    await expect(call(A.saveQaReview, REVIEWER, review())).rejects.toThrow('FOUR_EYES_REQUIRED');
  });
  it('saves a pass as an append-only audit event', async () => {
    const r = await call(A.saveQaReview, REVIEWER2, review()) as { result: string; rework: string | null };
    expect(r).toEqual({ result: 'pass', rework: null });
    expect(audit('qa.review')[0]).toMatchObject({ actor_name: 'Remy Reviewer', workspace_id: PRIVATE });
  });
  it('needs a comment on every failed item', async () => {
    await expect(call(A.saveQaReview, REVIEWER2, review({ items: { qa_a_media: 'fail' } }))).rejects.toThrow('RATIONALE_REQUIRED');
  });
  it('sends a failed alert back as a linked rework alert for the original analyst', async () => {
    const r = await call(A.saveQaReview, REVIEWER2, review({ items: { qa_a_media: 'fail' }, comments: { qa_a_media: 'Second owner not searched' }, reopened: true })) as { result: string; rework: string };
    expect(r.result).toBe('fail');
    expect(r.rework).toMatch(/^ALT-QA-/);
    const rw = db.t('alerts').find((a) => a['reference'] === r.rework)!;
    expect(rw).toMatchObject({ assigned_to: ANALYST, merchant_id: M1, rule: 'structuring' });
    expect(rw['facts']).toMatchObject({ rework_of: alertId, rework_of_reference: 'ALT-9', qa_note: 'Second owner not searched' });
    expect(db.t('alert_transactions').filter((l) => l['alert_id'] === rw['id'])).toHaveLength(2);
  });
  it('sends a failed decided case back as a scoped review case', async () => {
    db.t('merchants')[0]!['approved_by'] = REVIEWER;
    const r = await call(A.saveQaReview, REVIEWER2, { target_type: 'case', target_id: M1, items: { qa_c_ubo: 'fail', qa_c_ids: 'pass' }, comments: { qa_c_ubo: 'UBO chain not evidenced' }, errors: ['evidence'], reopened: true }) as { rework: string };
    const rv = db.t('merchants').find((m) => m['reference'] === r.rework)!;
    expect(rv).toMatchObject({ case_type: 'periodic', assigned_to: ANALYST });
    expect(rv['facts']).toMatchObject({ previous_case_id: M1, review_scope: 'ownership' });
  });
});

describe('periodic review', () => {
  beforeEach(() => {
    const p = '88888888-8888-4888-8888-888888888888';
    db.tables['persons'] = [{ id: p, merchant_id: M1, full_name: 'Ada Owner', roles: ['ubo'] }];
    db.tables['ownership_links'] = [{ id: uuid(), merchant_id: M1, owner_name: 'Ada Owner', owned_name: 'Larkfen Supplies', person_id: p, shares: 100 }];
  });
  it('opens a new case that carries the profile, people and ownership', async () => {
    const r = await call(A.startPeriodicReview, ANALYST, { id: M1 }) as { id: string };
    const rv = db.t('merchants').find((m) => m['id'] === r.id)!;
    expect(rv).toMatchObject({ case_type: 'periodic', legal_name: 'Larkfen Supplies', assigned_to: ANALYST, analyst_name: 'Ana Analyst' });
    expect(rv['facts']).toMatchObject({ previous_case_id: M1, previous_reference: 'KYB-1', address: '1 Main St' });
    const np = db.t('persons').find((x) => x['merchant_id'] === r.id)!;
    const nl = db.t('ownership_links').find((x) => x['merchant_id'] === r.id)!;
    expect(nl['person_id']).toBe(np['id']);
  });
  it('refuses cases that are not live and users without a working role', async () => {
    db.t('merchants')[0]!['status'] = 'review';
    await expect(call(A.startPeriodicReview, ANALYST, { id: M1 })).rejects.toThrow('NOT_LIVE');
    await expect(call(A.startPeriodicReview, REVIEWER, { id: M1 })).rejects.toThrow('ROLE_REQUIRED');
  });
});

describe('EDD answers and case controls', () => {
  const answers = { eq_funds: { text: 'Sales revenue, bank statements on file', evidence: true } };
  it('saves EDD answers with a timestamp', async () => {
    db.t('merchants')[0]!['status'] = 'review';
    await call(A.saveEddAnswers, ANALYST, { id: M1, answers });
    expect(db.t('merchants')[0]!['facts']).toMatchObject({ edd_answers: answers, address: '1 Main St' });
  });
  it('reports an error instead of "saved" when the database refuses the change', async () => {
    db.canUpdate = (table, row, userId) => !(table === 'merchants' && row['assigned_to'] !== userId);
    await expect(call(A.saveEddAnswers, OWNER, { id: M1, answers })).rejects.toThrow('NOT_ALLOWED');
    await expect(call(A.saveCaseControls, OWNER, { id: M1, tax_flag: false, source_of_funds: true, edd_complete: true, rationale: 'Checked all evidence' })).rejects.toThrow('NOT_ALLOWED');
  });
});

describe('rescreening', () => {
  it('adds new watchlist hits once and refuses cases the user cannot edit', async () => {
    db.tables['persons'] = [{ id: uuid(), merchant_id: M1, full_name: 'Viktor Testanov', roles: ['director'] }];
    db.tables['screening_hits'] = [];
    await call(A.runScreening, ANALYST, { id: M1 });
    await call(A.runScreening, ANALYST, { id: M1 });
    expect(db.t('screening_hits')).toHaveLength(1);
    expect(((db.t('merchants')[0]!['facts'] as Record<string, unknown>)['screening_runs'] as unknown[]).length).toBe(2);
    db.rpcs['can_edit_case'] = () => false;
    await expect(call(A.runScreening, ANALYST, { id: M1 })).rejects.toThrow('NOT_ALLOWED');
  });
});
