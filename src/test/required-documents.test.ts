import { describe, it, expect } from 'vitest';
import { requiredDocuments } from '@/lib/required-documents';

const now = new Date('2026-12-06T09:00:00Z');
const doc = (type: string, o: Record<string, unknown> = {}) => ({ type, status: 'verified', issue_date: '2026-11-20', expiry_date: null, name_on_document: 'Acme', person_id: null, ...o });

describe('required documents', () => {
  const persons = [{ id: 'u', full_name: 'Ann Lee', roles: ['ubo', 'director'] }, { id: 'd', full_name: 'Bo Ray', roles: ['director'] }];
  it('asks a company for articles and shareholder register, UBOs for ID and address, directors for ID', () => {
    const r = requiredDocuments({ merchant: { legal_name: 'Acme', legal_form: 'SAS', edd_required: false, risk: 'low' }, documents: [], persons }, now);
    expect(r.map((x) => x.key)).toEqual(['co:register', 'co:tax', 'co:articles', 'co:shareholders', 'p:u:id', 'p:u:address', 'p:d:id']);
    expect(r.every((x) => x.state === 'missing')).toBe(true);
  });
  it('drops articles for a sole trader and adds EDD evidence for high risk', () => {
    const r = requiredDocuments({ merchant: { legal_name: 'Acme', legal_form: 'EI', edd_required: false, risk: 'high' }, documents: [], persons: [] }, now);
    expect(r.map((x) => x.type)).toEqual(['register', 'tax', 'source_funds', 'bank']);
  });
  it('marks a verified document ok and a pending one to review', () => {
    const r = requiredDocuments({ merchant: { legal_name: 'Acme', legal_form: 'EI', edd_required: false }, documents: [doc('register'), doc('tax', { status: 'pending' })], persons: [] }, now);
    expect(r.map((x) => x.state)).toEqual(['ok', 'problem']);
  });
});
