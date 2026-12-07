import { describe, it, expect } from 'vitest';
import { documentWarnings } from '@/lib/compliance';

describe('document name check', () => {
  const now = new Date('2026-12-06');
  it('accepts a person ID that matches the person, not the company', () => {
    expect(documentWarnings('id', '2024-01-01', '2030-01-01', 'Claire Martin', 'Claire Martin', now)).toEqual([]);
  });
  it('still flags a company document whose name differs from the case', () => {
    expect(documentWarnings('tax', '2026-11-01', null, 'Other SAS', 'Atelier Brumeval SAS', now)).toEqual(['name_mismatch']);
  });
});
