import { daysUntil } from '@/lib/clock';
import { fill } from '@/lib/alert-explain';

export type DocReasonInput = { flag: string; issued: string | null; expiry: string | null; nameOnDocument: string; expectedName: string; now: Date };

/** Turns a document warning flag into the specific sentence an analyst needs. */
export function documentReason(
  { flag, issued, expiry, nameOnDocument, expectedName, now }: DocReasonInput,
  t: (key: string) => string,
  formatDate: (d: string) => string,
): string {
  if (flag === 'expired' && expiry) {
    const ago = -daysUntil(expiry, now);
    return ago <= 0 ? t('docExpiredToday') : fill(t(ago === 1 ? 'docExpiredOne' : 'docExpiredDays'), { n: ago, date: formatDate(expiry) });
  }
  if (flag === 'expiring' && expiry) {
    const n = daysUntil(expiry, now);
    return n <= 0 ? t('docExpiresToday') : fill(t(n === 1 ? 'docExpiresOne' : 'docExpiresDays'), { n, date: formatDate(expiry) });
  }
  if (flag === 'stale' && issued) return fill(t('docStale'), { date: formatDate(issued) });
  if (flag === 'name_mismatch') return fill(t('docNameMismatch'), { found: nameOnDocument, expected: expectedName });
  return t('documentExpired');
}
