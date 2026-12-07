import { documentWarnings } from '@/lib/compliance';

export type RequiredDoc = {
  key: string;
  type: string;
  personId: string | null;
  owner: string;
  reason: 'company' | 'companyForm' | 'ubo' | 'director' | 'edd' | 'complex';
  state: 'ok' | 'problem' | 'missing';
  docId?: string | undefined;
};

type Doc = { id?: string; type: string; status: string; issue_date: string | null; expiry_date: string | null; name_on_document: string; person_id: string | null };
type Input = {
  merchant: { legal_name: string; legal_form?: string | null; risk?: string; edd_required: boolean };
  documents: Doc[];
  persons: { id: string; full_name: string; roles?: string[] | null }[];
  complex?: boolean;
};

/** Sole traders have no articles or shareholder register. Everything else is treated as a company. */
const SOLE_TRADER = /^(ei|eirl|micro|auto|sole|einzel|zzp|eenmanszaak)/i;

/**
 * Documents the case needs, from legal form, roles and risk:
 * - every company: register extract and FATCA/CRS self-certification; companies also articles and shareholder register;
 * - every UBO: identity document and proof of address; every other director: identity document;
 * - EDD or high risk: source of funds and three months of bank statements.
 */
export function requiredDocuments(c: Input, now: Date): RequiredDoc[] {
  const company = !SOLE_TRADER.test(String(c.merchant.legal_form ?? ''));
  const out: Omit<RequiredDoc, 'state' | 'docId'>[] = [
    { key: 'co:register', type: 'register', personId: null, owner: c.merchant.legal_name, reason: 'company' },
    { key: 'co:tax', type: 'tax', personId: null, owner: c.merchant.legal_name, reason: 'company' },
  ];
  if (company) {
    out.push({ key: 'co:articles', type: 'articles', personId: null, owner: c.merchant.legal_name, reason: 'companyForm' });
    out.push({ key: 'co:shareholders', type: 'shareholder_register', personId: null, owner: c.merchant.legal_name, reason: c.complex ? 'complex' : 'companyForm' });
  }
  for (const p of c.persons) {
    const roles = p.roles ?? [];
    const ubo = roles.includes('ubo');
    if (ubo || roles.includes('director') || roles.length === 0) out.push({ key: `p:${p.id}:id`, type: 'id', personId: p.id, owner: p.full_name, reason: ubo ? 'ubo' : 'director' });
    if (ubo) out.push({ key: `p:${p.id}:address`, type: 'address', personId: p.id, owner: p.full_name, reason: 'ubo' });
  }
  if (c.merchant.edd_required || c.merchant.risk === 'high') {
    out.push({ key: 'edd:funds', type: 'source_funds', personId: null, owner: c.merchant.legal_name, reason: 'edd' });
    out.push({ key: 'edd:bank', type: 'bank', personId: null, owner: c.merchant.legal_name, reason: 'edd' });
  }
  return out.map((r) => {
    const doc = c.documents.find((d) => d.type === r.type && (d.person_id ?? null) === r.personId);
    if (!doc) return { ...r, state: 'missing' };
    const flags = documentWarnings(doc.type, doc.issue_date, doc.expiry_date, doc.name_on_document, r.owner, now);
    return { ...r, docId: doc.id, state: doc.status === 'verified' && flags.length === 0 ? 'ok' : 'problem' };
  });
}
