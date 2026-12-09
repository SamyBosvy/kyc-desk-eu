// Official high-risk country lists, dated. Update after each FATF plenary (February, June, October)
// and each amendment of EU Delegated Regulation 2016/1675.
export type RiskList = { key: 'fatfBlack' | 'fatfGrey' | 'euHigh'; asOf: string; source: string; codes: string[] };

export const RISK_LISTS: RiskList[] = [
  { key: 'fatfBlack', asOf: '2026-10-30', source: 'https://www.fatf-gafi.org/en/publications/High-risk-and-other-monitored-jurisdictions/call-for-action-october-2026.html', codes: ['KP', 'IR', 'MM'] },
  { key: 'fatfGrey', asOf: '2026-10-30', source: 'https://www.fatf-gafi.org/en/publications/High-risk-and-other-monitored-jurisdictions/increased-monitoring-october-2026.html', codes: ['AO', 'BO', 'BA', 'CM', 'HT', 'IQ', 'KE', 'KW', 'LA', 'LB', 'NP', 'PG', 'SS', 'SY', 'VE', 'VN', 'VG', 'YE'] },
  { key: 'euHigh', asOf: '2026-01-29', source: 'https://eur-lex.europa.eu/eli/reg_del/2016/1675/2026-01-29/eng', codes: ['AF', 'DZ', 'AO', 'BO', 'VG', 'CM', 'CI', 'KP', 'CD', 'HT', 'IR', 'KE', 'LA', 'LB', 'MC', 'MM', 'NA', 'NP', 'RU', 'SS', 'SY', 'TT', 'VU', 'VE', 'VN', 'YE'] },
];

/** Every code on the FATF call-for-action list and the EU high-risk list (the lists that require enhanced due diligence), plus any extra codes. */
export function eddCountries(extra: string[] = []): string[] {
  const lists = RISK_LISTS.filter((l) => l.key !== 'fatfGrey');
  return [...new Set([...lists.flatMap((l) => l.codes), ...extra])].sort();
}

/** Country name in the interface language; the fictional ZZ keeps its training label. */
export function countryName(code: string, language: string, t: (k: string) => string): string {
  if (code === 'ZZ') return t('countryZZShort');
  try { return new Intl.DisplayNames([language === 'fr' ? 'fr' : 'en'], { type: 'region' }).of(code) ?? code; } catch { return code; }
}
