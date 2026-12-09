import type { ControlState } from './case-controls';
import { fill } from './alert-explain';
/** "2 missing · 1 to review": missing documents are not on file, so they are never "to review". */
export function controlCountLabel(c: ControlState, t: (k: string) => string): string {
  const missing = c.missing ?? 0;
  const review = c.count - missing;
  const parts = [missing > 0 ? fill(t('docsMissing'), { n: missing }) : '', review > 0 ? fill(t('docsToReview'), { n: review }) : ''].filter(Boolean);
  return parts.length ? parts.join(' · ') : t('required');
}
