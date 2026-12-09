// Small text helpers for the PDF dossier.
/** Notes stored as "English / Français": keep the half in the interface language. */
export function pickLanguage(text: string | null | undefined, language: string): string {
  const v = (text ?? '').trim();
  const parts = v.split(' / ');
  if (parts.length === 2 && parts[0] && parts[1]) return language === 'fr' ? parts[1] : parts[0];
  return v;
}
/** "60.00%" → "60%", "33.33%" stays. */
export function tidyPercent(text: string): string {
  return text.replace(/(\d+)\.00%/g, '$1%');
}
