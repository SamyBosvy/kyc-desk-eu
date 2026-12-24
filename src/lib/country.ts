/** Country code for lists and tables. "ZZ" is the user-assigned ISO code the training data uses for its fictional high-risk jurisdiction, so it is labelled as such. */
export function countryCode(code: string | null | undefined, t: (k: string) => string): string {
  if (!code) return '—';
  return code === 'ZZ' ? t('countryZZShort') : code;
}

/** Stored demo sentences name the fictional jurisdiction by its bare code; readers see the words instead. */
export function plainCountryText(text: string, language: string): string {
  const name = language === 'fr' ? 'pays fictif à haut risque' : 'fictional high-risk country';
  return text
    .replace(/(fictional high-risk country|pays fictif à haut risque) ZZ\b/g, '$1')
    .replace(/\bZZ-origin payments/g, `payments from a ${name}`)
    .replace(/\bZZ\b/g, name);
}
