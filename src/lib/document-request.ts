import { documentWarnings } from '@/lib/compliance';

export type RequestItem = { id: string; label: string; detail?: string; checked: boolean };

type Doc = { id: string; status: string; type: string; issue_date: string | null; expiry_date: string | null; name_on_document: string; person_id: string | null };
type Input = {
  merchant: { legal_name: string; edd_required: boolean; facts: unknown };
  documents: Doc[];
  persons: { id: string; full_name: string }[];
};

/**
 * Builds the request checklist: documents with a problem and documents missing for each person
 * are pre-selected; standard company documents not on file are offered; EDD evidence is added when required.
 */
export function requestItems(c: Input, now: Date, t: (k: string) => string, docLabel: (type: string) => string, reason: (d: Doc, expected: string) => string): RequestItem[] {
  const items: RequestItem[] = [];
  const facts = (c.merchant.facts ?? {}) as Record<string, unknown>;
  const owner = (d: Doc) => (d.person_id ? c.persons.find((p) => p.id === d.person_id)?.full_name : undefined) ?? c.merchant.legal_name;
  for (const d of c.documents) {
    const expected = owner(d);
    const flags = documentWarnings(d.type, d.issue_date, d.expiry_date, d.name_on_document, expected, now);
    if (d.status !== 'verified' || flags.length > 0) {
      items.push({ id: `doc:${d.id}`, label: `${docLabel(d.type)} · ${expected}`, detail: flags.length ? reason(d, expected) : t('awaitingVerification'), checked: true });
    }
  }
  for (const p of c.persons) {
    for (const type of ['id', 'address']) {
      if (!c.documents.some((d) => d.person_id === p.id && d.type === type)) items.push({ id: `missing:${p.id}:${type}`, label: `${docLabel(type)} · ${p.full_name}`, detail: t('notOnFile'), checked: true });
    }
  }
  for (const type of ['register', 'tax']) {
    if (!c.documents.some((d) => !d.person_id && d.type === type)) items.push({ id: `missing:company:${type}`, label: docLabel(type), detail: t('notOnFile'), checked: true });
  }
  if (c.merchant.edd_required) {
    const open = !facts['edd_complete'];
    items.push({ id: 'edd:funds', label: t('reqSourceFunds'), detail: t('eddEvidence'), checked: open });
    items.push({ id: 'edd:bank', label: t('reqBankStatement'), detail: t('eddEvidence'), checked: open });
  }
  items.push({ id: 'std:articles', label: t('reqArticles'), checked: false });
  items.push({ id: 'std:shareholders', label: t('reqShareholders'), checked: false });
  return items;
}

/** The message sent to the merchant. Neutral wording: never mentions screening, suspicion or reports. */
export function requestMessage(company: string, labels: string[], due: string, t: (k: string) => string): string {
  return t('reqMessage').replace('{company}', company).replace('{date}', due).replace('{items}', labels.map((l) => `• ${l}`).join('\n'));
}
