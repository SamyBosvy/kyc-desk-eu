// Who was screened, when, against what, and with what result.
export type ScreeningRun = { at: string; subjects: number; lists: number; threshold: number; added: number };
type Hit = { person_id: string | null; disposition: string | null };

export function screeningRuns(facts: Record<string, unknown>): ScreeningRun[] {
  const r = facts['screening_runs'];
  return Array.isArray(r) ? (r as ScreeningRun[]).filter((x) => x && typeof x.at === 'string').sort((a, b) => b.at.localeCompare(a.at)) : [];
}

/** One row per screened subject: the company first, then each person, with its open and cleared hits. */
export function screeningSubjects(company: string, persons: { id: string; full_name: string }[], hits: Hit[]) {
  const row = (name: string, kind: 'company' | 'person', id: string | null) => {
    const mine = hits.filter((h) => h.person_id === id);
    return { name, kind, hits: mine.length, open: mine.filter((h) => !h.disposition || h.disposition === 'open').length, confirmed: mine.filter((h) => h.disposition === 'true_match').length, cleared: mine.filter((h) => h.disposition === 'false_positive').length };
  };
  return [row(company, 'company', null), ...persons.map((p) => row(p.full_name, 'person', p.id))];
}
