// Quality of a suspicious-activity report draft, scored on the four markers Tracfin publishes
// in its annual report: length of the statement of facts, attachments, persons and financial
// instruments identified, and precision of the suspected offence. Rule-based, nothing is sent.

export const TRACFIN_MEDIAN_FACTS = 2365; // median length of the statement of facts in 2025 (characters)
export const TRACFIN_SHORT = 280; // reports at or under this length are the weakest 4 %

export type StrCheck = { key: string; ok: boolean; detail: Record<string, string> };

const OFFENCE_WORDS = /(blanchiment|money laundering|fraude|fraud|escroquerie|mule|structur|fractionn|carding|test de cartes|card[- ]testing|abus de bien|financement du terrorisme|terrorist financing|fraude fiscale|tax evasion|corruption)/i;
const INSTRUMENT_WORDS = /(\bcard|\bcarte|iban|virement|transfer|refund|rembourse|paiement|payment|wallet|portefeuille)/i;

export function strQuality(input: { sections: Record<string, unknown>; persons: { full_name: string }[]; merchantName: string; linkedTx: number; typology: string }): { checks: StrCheck[]; score: number; factsLength: number } {
  const text = (k: string) => (typeof input.sections[k] === 'string' ? (input.sections[k] as string) : '');
  const facts = text('facts');
  const all = ['facts', 'transactions', 'suspicion', 'diligence', 'measures'].map(text).join(' ');
  const named = input.persons.filter((p) => all.toLowerCase().includes(p.full_name.toLowerCase().split(' ').slice(-1)[0]!));
  const checks: StrCheck[] = [
    { key: facts.length <= TRACFIN_SHORT ? 'sq_length_short' : 'sq_length', ok: facts.length >= TRACFIN_MEDIAN_FACTS / 2, detail: { n: String(facts.length), median: String(TRACFIN_MEDIAN_FACTS) } },
    { key: 'sq_attachments', ok: input.linkedTx > 0, detail: { n: String(input.linkedTx) } },
    { key: 'sq_persons', ok: all.toLowerCase().includes(input.merchantName.toLowerCase().split(' ')[0]!) && (input.persons.length === 0 || named.length > 0), detail: { n: String(named.length), total: String(input.persons.length) } },
    { key: 'sq_instruments', ok: INSTRUMENT_WORDS.test(all), detail: {} },
    { key: 'sq_offence', ok: (!!input.typology && input.typology !== 'typ_other') || OFFENCE_WORDS.test(text('suspicion')), detail: {} },
    { key: 'sq_measures', ok: text('measures').length > 20, detail: {} },
  ];
  return { checks, score: Math.round((checks.filter((c) => c.ok).length / checks.length) * 100), factsLength: facts.length };
}

/** Fields the ERMES filing form asks for, and whether the draft has them. */
export function ermesChecklist(input: { merchant?: { legal_name?: string; registration_number?: string | null; country?: string } | null; persons: unknown[]; linkedTx: number; sections: Record<string, unknown> }) {
  const has = (k: string) => typeof input.sections[k] === 'string' && (input.sections[k] as string).trim().length > 0;
  return [
    { key: 'erm_declarant', ok: true },
    { key: 'erm_entity', ok: !!input.merchant?.legal_name && !!input.merchant?.registration_number },
    { key: 'erm_persons', ok: input.persons.length > 0 },
    { key: 'erm_operations', ok: input.linkedTx > 0 },
    { key: 'erm_analysis', ok: has('facts') && has('suspicion') },
    { key: 'erm_attachments', ok: input.linkedTx > 0 },
  ];
}
