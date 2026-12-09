/** Country code for lists and tables. "ZZ" is the user-assigned ISO code the training data uses for its fictional high-risk jurisdiction, so it is labelled as such. */
export function countryCode(code: string | null | undefined, t: (k: string) => string): string {
  if (!code) return '—';
  return code === 'ZZ' ? t('countryZZShort') : code;
}
