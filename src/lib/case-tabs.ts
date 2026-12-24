export const CASE_TABS = ['summary', 'people', 'documents', 'ownership', 'screening', 'diligence', 'tax', 'risk', 'memo', 'monitoring', 'journal'] as const;

/** The tab named in the URL, or the summary when the link is old or mistyped. */
export function caseTab(value: unknown): string {
  return (CASE_TABS as readonly unknown[]).includes(value) ? String(value) : 'summary';
}
