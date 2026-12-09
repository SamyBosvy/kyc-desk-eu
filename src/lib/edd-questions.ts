// Enhanced due diligence questionnaire: which questions apply, and whether it is complete.
export type EddAnswer = { text: string; evidence: boolean };
export type EddAnswers = Record<string, EddAnswer>;

const BASE = ['eq_purpose', 'eq_wealth', 'eq_flows', 'eq_media'];
const BY_TRIGGER: Record<string, string[]> = {
  trigPep: ['eq_pepRole', 'eq_pepWealth'],
  trigCountry: ['eq_geography'],
  trigComplex: ['eq_structure'],
  trigMcc: ['eq_sector'],
  trigVolume: ['eq_volume'],
  trigFunds: ['eq_funds'],
};
export const MIN_ANSWER = 20;

/** Questions for these EDD triggers: the four every EDD needs, then one or two per trigger. */
export function eddQuestions(triggers: { key: string }[]): string[] {
  return [...new Set([...BASE, ...triggers.flatMap((t) => BY_TRIGGER[t.key] ?? [])])];
}

/** Answered = at least MIN_ANSWER characters and the evidence box ticked. */
export function eddProgress(questions: string[], answers: EddAnswers | undefined) {
  const done = questions.filter((q) => (answers?.[q]?.text.trim().length ?? 0) >= MIN_ANSWER && !!answers?.[q]?.evidence);
  return { done: done.length, total: questions.length, complete: done.length === questions.length, missing: questions.filter((q) => !done.includes(q)) };
}
