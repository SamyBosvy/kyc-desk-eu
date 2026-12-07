import { describe, it, expect } from 'vitest';
import { documentReason } from '@/lib/document-reasons';
import { en } from '@/locales/en';

const t = (k: string) => (en as Record<string, string>)[k] ?? k;
const fmt = (d: string) => d;
const now = new Date('2026-12-06T09:00:00Z');
const base = { issued: null, expiry: null, nameOnDocument: 'A', expectedName: 'A', now };

describe('document warning reasons', () => {
  it('says how long ago a document expired', () => {
    expect(documentReason({ ...base, flag: 'expired', expiry: '2026-11-26' }, t, fmt)).toBe('Expired 10 days ago (2026-11-26)');
  });
  it('says when a document expires', () => {
    expect(documentReason({ ...base, flag: 'expiring', expiry: '2026-12-18' }, t, fmt)).toBe('Expires in 12 days (2026-12-18)');
  });
  it('explains an old proof of address', () => {
    expect(documentReason({ ...base, flag: 'stale', issued: '2026-07-01' }, t, fmt)).toContain('more than 3 months old');
  });
  it('names both names on a mismatch', () => {
    expect(documentReason({ ...base, flag: 'name_mismatch', nameOnDocument: 'Other SAS', expectedName: 'Atelier Brumeval' }, t, fmt))
      .toBe('Name on document “Other SAS” differs from “Atelier Brumeval”');
  });
});
