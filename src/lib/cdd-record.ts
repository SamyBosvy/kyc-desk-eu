// Customer-due-diligence record checked against the AMLR (EU) 2024/1624 and AMLA's final draft CDD RTS
// (finalised 1 October 2026, not yet in the Official Journal). Structural checks only.
type Doc = { type: string; issue_date?: string | null; expiry_date?: string | null; name_on_document?: string | null; person_id?: string | null; status?: string | null };
type Person = { id: string; full_name: string; nationality?: string | null; date_of_birth?: string | null; roles?: string[] | null };
type Merchant = { legal_name: string; trading_name?: string | null; registration_number?: string | null; country: string; facts?: unknown };

export type CddField = { key: string; ok: boolean; detail?: Record<string, string>; article: string };
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/** asOf: when the file was verified (decision date for a decided case); a decided case is not failed just because time has passed since. */
export function cddRecord(m: Merchant, persons: Person[], docs: Doc[], qualifyingUbos: number, now: Date, asOf?: string | null): CddField[] {
  const ref = asOf ? new Date(asOf) : now;
  const reg = docs.filter((d) => d.type === 'register' && !d.person_id).sort((a, b) => String(b.issue_date).localeCompare(String(a.issue_date)))[0];
  const ageDays = reg?.issue_date ? Math.max(0, Math.floor((ref.getTime() - new Date(reg.issue_date).getTime()) / 86400000)) : null;
  const facts = (m.facts ?? {}) as Record<string, unknown>;
  const idMismatch = persons.filter((p) => { const id = docs.find((d) => d.person_id === p.id && d.type === 'id'); return !id || norm(id.name_on_document ?? '') !== norm(p.full_name); });
  const noBo = qualifyingUbos === 0;
  const seniors = persons.filter((p) => (p.roles ?? []).some((r) => r === 'director' || r === 'senior_manager'));
  return [
    { key: 'cdd_legal_trade', ok: !!m.legal_name?.trim() && !!m.trading_name?.trim(), detail: { legal: m.legal_name, trade: m.trading_name || '—' }, article: 'RTS Art. 2' },
    { key: 'cdd_register', ok: ageDays !== null && ageDays <= 92, detail: { n: ageDays === null ? '—' : String(ageDays) }, article: 'AMLR Art. 22(1)' },
    { key: idMismatch.length === 0 ? 'cdd_names_id_ok' : 'cdd_names_id', ok: idMismatch.length === 0, detail: { names: idMismatch.map((p) => p.full_name).join(', ') || '—' }, article: 'RTS Art. 1' },
    { key: 'cdd_nationality', ok: persons.every((p) => !!p.nationality && !!p.date_of_birth), detail: {}, article: 'AMLR Art. 22(1)(a)' },
    { key: noBo ? (seniors.length && facts['no_bo_identified'] ? 'cdd_no_bo_done' : 'cdd_no_bo') : 'cdd_bo', ok: !noBo || (seniors.length > 0 && !!facts['no_bo_identified']), detail: { n: String(seniors.length) }, article: 'AMLR Art. 22(2)–(3)' },
  ];
}

/** Existing customers must be brought in line: 1 year for higher risk, 5 years for the others (AMLR Art. 26(2)), counted from when the RTS apply. */
export function remediationClock(risk: string): 'rem_1y' | 'rem_5y' { return risk === 'high' ? 'rem_1y' : 'rem_5y'; }
