import { describe, it, expect } from 'vitest';
import { caseControls, caseProgress } from '@/lib/case-controls';

const now = new Date('2026-12-06T09:00:00Z');
const doc = (o: Record<string, unknown> = {}) => ({ status: 'verified', type: 'register', issue_date: '2026-11-20', expiry_date: null, name_on_document: 'Acme', person_id: null, ...o });
const base = {
  merchant: { legal_name: 'Acme', status: 'review', edd_required: false, facts: {}, legal_form: 'EI' },
  documents: [doc(), doc({ type: 'tax' }), doc({ type: 'id', person_id: 'p', name_on_document: 'Ann', expiry_date: '2030-01-01' })],
  persons: [{ id: 'p', full_name: 'Ann', roles: ['director'] }],
  links: [{}],
  hits: [],
  risk: [{}],
  memo: [{}],
};

describe('case controls and progress', () => {
  it('is 100% when every applicable control is complete', () => {
    expect(caseProgress(caseControls(base, now))).toBe(100);
  });
  it('skips EDD when not required and counts pending documents', () => {
    const c = caseControls({ ...base, documents: [doc({ status: 'pending' }), ...base.documents.slice(1)], memo: [] }, now);
    expect(c.find((x) => x.key === 'diligence')!.applies).toBe(false);
    expect(c.find((x) => x.key === 'documents')!.count).toBe(1);
    expect(caseProgress(c)).toBe(67);
  });
  it('treats decided cases as complete', () => {
    const c = caseControls({ ...base, merchant: { ...base.merchant, status: 'approved' }, documents: [doc({ status: 'pending' })] }, now);
    expect(caseProgress(c)).toBe(100);
  });
});
