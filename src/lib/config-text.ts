import { fill } from '@/lib/alert-explain';
import { countryCode } from '@/lib/country';

type Params = Record<string, unknown>;
const RULE_ORDER = ['structuring', 'rapid', 'mule', 'corridor', 'spike', 'refund'];

export function sortRules<T extends { code: string }>(rules: T[]): T[] {
  return [...rules].sort((a, b) => RULE_ORDER.indexOf(a.code) - RULE_ORDER.indexOf(b.code));
}

export function percent(n: number, language: string): string {
  return new Intl.NumberFormat(language === 'fr' ? 'fr-FR' : 'en-IE', { maximumFractionDigits: 1 }).format(n) + (language === 'fr' ? ' %' : '%');
}

/** Describes a monitoring rule from its live parameters, not from fixed text. */
export function ruleText(code: string, params: Params, t: (k: string) => string, money: (n: number) => string, language: string): string {
  const p = params ?? {};
  const num = (k: string) => Number(p[k] ?? 0);
  switch (code) {
    case 'structuring':
      return fill(t('rule_structuring'), { count: num('count'), threshold: money(num('threshold')), days: num('days') });
    case 'rapid':
      return fill(t('rule_rapid'), { ratio: percent(num('payout_ratio'), language), hours: num('hours'), count: num('count'), days: num('days') });
    case 'mule':
      return fill(t('rule_mule'), { cards: num('cards'), countries: num('countries'), age: num('merchant_age_days') });
    case 'corridor':
      return fill(t('rule_corridor'), { countries: Array.isArray(p['countries']) ? (p['countries'] as string[]).map((c) => countryCode(c, t)).join(', ') : '—' });
    case 'spike':
      return fill(t('rule_spike'), { multiple: num('multiple') });
    case 'refund':
      return fill(t('rule_refund'), { rate: percent(num('rate'), language) });
    default:
      return '';
  }
}
