// Free-text sections of a report draft, always in the order a reader expects.
export const REPORT_ORDER = ['facts', 'transactions', 'suspicion', 'diligence', 'measures'];
/** The validated Ormeclair report has a translated copy for the demo; every other draft shows its own text. */
export const DEMO_TRANSLATED_ALERT = '30000000-0000-4000-8000-000000000006';

export function orderedSections(sections: Record<string, unknown>): [string, string][] {
  const entries = Object.entries(sections).filter(([k, v]) => k !== 'typology' && typeof v === 'string') as [string, string][];
  const rank = (k: string) => { const i = REPORT_ORDER.indexOf(k); return i < 0 ? REPORT_ORDER.length : i; };
  return entries.sort((a, b) => rank(a[0]) - rank(b[0]) || a[0].localeCompare(b[0]));
}
