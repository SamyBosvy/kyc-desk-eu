import { describe, it, expect } from 'vitest';
import { requestItems, requestMessage } from '@/lib/document-request';
import { en } from '@/locales/en';

const t = (k: string) => (en as Record<string, string>)[k] ?? k;
const now = new Date('2026-12-06T09:00:00Z');
const doc = (o: Record<string, unknown>) => ({ id: 'd', status: 'verified', type: 'register', issue_date: '2026-11-20', expiry_date: null, name_on_document: 'Acme', person_id: null, ...o });

describe('document request checklist', () => {
  const base = {
    merchant: { legal_name: 'Acme', edd_required: true, facts: {} },
    persons: [{ id: 'p', full_name: 'Ann Lee', roles: ['ubo'] }],
    documents: [doc({ id: 'r' }), doc({ id: 't', type: 'tax' }), doc({ id: 'i', type: 'id', person_id: 'p', name_on_document: 'Ann Lee', status: 'pending', expiry_date: '2030-01-01' })],
  };
  const items = requestItems(base, now, t, (x) => x, () => 'reason');
  it('pre-selects problem documents and missing person documents', () => {
    expect(items.find((i) => i.id === 'doc:i')?.checked).toBe(true);
    expect(items.find((i) => i.id === 'missing:p:p:address')?.checked).toBe(true);
    expect(items.some((i) => i.id === 'missing:co:register')).toBe(false);
  });
  it('adds missing required documents, including EDD evidence', () => {
    expect(items.find((i) => i.id === 'missing:edd:funds')?.checked).toBe(true);
    expect(items.find((i) => i.id === 'missing:co:articles')?.checked).toBe(true);
  });
  it('writes a neutral message listing the items and the date', () => {
    const msg = requestMessage('Acme', ['Proof of address · Ann Lee'], '18 Dec 2026', t);
    expect(msg).toContain('• Proof of address · Ann Lee');
    expect(msg).toContain('18 Dec 2026');
    expect(msg.toLowerCase()).not.toMatch(/screening|suspicio|report|alert/);
  });
});
