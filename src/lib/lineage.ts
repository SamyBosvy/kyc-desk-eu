// Where each fact on the case profile comes from: registry extract, a document, the customer's own
// declaration, or the analyst. Derived from the case data, never typed by hand.
type Doc = { type: string; person_id?: string | null; issue_date?: string | null; status?: string | null };
export type Lineage = { source: 'registry' | 'document' | 'declared' | 'analyst' | 'system'; date?: string | null | undefined; verified: boolean };

export function factLineage(key: string, m: { created_at: string; facts?: unknown }, docs: Doc[]): Lineage {
  const company = (type: string) => docs.filter((d) => d.type === type && !d.person_id).sort((a, b) => String(b.issue_date).localeCompare(String(a.issue_date)))[0];
  const reg = company('register');
  const addr = company('address');
  switch (key) {
    case 'legalName': case 'legalForm': case 'registration': case 'country':
      return reg ? { source: 'registry', date: reg.issue_date, verified: reg.status === 'verified' } : { source: 'declared', date: m.created_at, verified: false };
    case 'address':
      return addr ? { source: 'document', date: addr.issue_date, verified: addr.status === 'verified' } : { source: 'declared', date: m.created_at, verified: false };
    case 'sector': case 'volume': case 'products': case 'website':
      return { source: 'declared', date: m.created_at, verified: false };
    default:
      return { source: 'system', date: null, verified: true };
  }
}
