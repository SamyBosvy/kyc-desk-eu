import { documentWarnings } from '@/lib/compliance';
import { requiredDocuments } from '@/lib/required-documents';

export type ControlKey = 'documents' | 'ownership' | 'screening' | 'diligence' | 'tax' | 'risk' | 'memo';
export type ControlState = { key: ControlKey; applies: boolean; done: boolean; count: number; missing?: number };

type Doc = { status: string; type: string; issue_date: string | null; expiry_date: string | null; name_on_document: string; person_id: string | null };
export type ControlInput = {
  merchant: { legal_name: string; status: string; edd_required: boolean; facts: unknown; legal_form?: string | null; risk?: string };
  documents: Doc[];
  persons: { id: string; full_name: string; roles?: string[] | null }[];
  links: unknown[];
  hits: { disposition: string }[];
  risk: unknown[];
  memo: unknown[];
};

const FINAL = ['approved', 'conditions', 'rejected'];

/** One status per control, from the case's own records. Decided cases count as complete. */
export function caseControls(c: ControlInput, now: Date): ControlState[] {
  const final = FINAL.includes(c.merchant.status);
  const facts = (c.merchant.facts ?? {}) as Record<string, unknown>;
  const docIssues = c.documents.filter((d) => {
    const expected = (d.person_id ? c.persons.find((p) => p.id === d.person_id)?.full_name : undefined) ?? c.merchant.legal_name;
    return d.status !== 'verified' || documentWarnings(d.type, d.issue_date, d.expiry_date, d.name_on_document, expected, now).length > 0;
  }).length;
  const required = requiredDocuments({ merchant: c.merchant, documents: c.documents, persons: c.persons }, now);
  const missingRequired = required.filter((r) => r.state === 'missing').length;
  const taxDocMissing = required.some((r) => r.type === 'tax' && r.state === 'missing');
  const openHits = c.hits.filter((h) => h.disposition === 'open').length;
  const row = (key: ControlKey, done: boolean, count = 0, applies = true): ControlState => ({ key, applies, done: final || done, count: final ? 0 : count });
  return [
    { ...row('documents', c.documents.length > 0 && docIssues + missingRequired === 0, docIssues + missingRequired), missing: final ? 0 : missingRequired },
    row('ownership', c.persons.length > 0 && c.links.length > 0),
    row('screening', openHits === 0, openHits),
    row('diligence', Boolean(facts['edd_complete']), 0, c.merchant.edd_required),
    row('tax', !facts['tax_flag'] && !taxDocMissing),
    row('risk', c.risk.length > 0),
    row('memo', c.memo.length > 0),
  ];
}

/** Share of applicable controls that are complete, 0–100. */
export function caseProgress(controls: ControlState[]): number {
  const applicable = controls.filter((c) => c.applies);
  if (!applicable.length) return 0;
  return Math.round((applicable.filter((c) => c.done).length / applicable.length) * 100);
}
