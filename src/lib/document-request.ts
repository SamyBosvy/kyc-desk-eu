import { documentWarnings } from '@/lib/compliance';
import { requiredDocuments } from '@/lib/required-documents';

export type RequestItem = { id: string; label: string; detail?: string; checked: boolean };

type Doc = { id: string; status: string; type: string; issue_date: string | null; expiry_date: string | null; name_on_document: string; person_id: string | null };
type Input = {
  merchant: { legal_name: string; edd_required: boolean; facts: unknown; legal_form?: string | null; risk?: string };
  documents: Doc[];
  persons: { id: string; full_name: string; roles?: string[] | null }[];
};

/** Request checklist: documents with a problem, then every required document not on file (see required-documents.ts). */
export function requestItems(c: Input, now: Date, t: (k: string) => string, docLabel: (type: string) => string, reason: (d: Doc, expected: string) => string): RequestItem[] {
  const items: RequestItem[] = [];
  const owner = (d: Doc) => (d.person_id ? c.persons.find((p) => p.id === d.person_id)?.full_name : undefined) ?? c.merchant.legal_name;
  for (const d of c.documents) {
    const expected = owner(d);
    const flags = documentWarnings(d.type, d.issue_date, d.expiry_date, d.name_on_document, expected, now);
    if (d.status !== 'verified' || flags.length > 0) {
      items.push({ id: `doc:${d.id}`, label: `${docLabel(d.type)} · ${expected}`, detail: flags.length ? reason(d, expected) : t('awaitingVerification'), checked: true });
    }
  }
  for (const r of requiredDocuments({ merchant: c.merchant, documents: c.documents, persons: c.persons }, now)) {
    if (r.state !== 'missing') continue;
    items.push({ id: `missing:${r.key}`, label: r.personId ? `${docLabel(r.type)} · ${r.owner}` : docLabel(r.type), detail: t(r.reason === 'edd' ? 'eddEvidence' : 'notOnFile'), checked: true });
  }
  return items;
}

/** The message sent to the merchant. Neutral wording: never mentions screening, suspicion or reports. */
export function requestMessage(company: string, labels: string[], due: string, t: (k: string) => string): string {
  return t('reqMessage').replace('{company}', company).replace('{date}', due).replace('{items}', labels.map((l) => `• ${l}`).join('\n'));
}
