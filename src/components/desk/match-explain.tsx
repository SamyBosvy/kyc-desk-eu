import { CheckCircle2, XCircle, CircleHelp, CircleDot } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { explainMatch } from '@/lib/match-explain';

/** Shows which identifiers agree, so the analyst can see why the score is what it is. */
export function MatchExplain({ score, input }: { score: number; input: Parameters<typeof explainMatch> }) {
  const { t } = useI18n();
  const { factors, verdict } = explainMatch(...input);
  const icon = { match: <CheckCircle2 size={13} className="ok" />, partial: <CircleDot size={13} className="warn" />, differs: <XCircle size={13} className="ko" />, unknown: <CircleHelp size={13} className="muted" /> };
  return (
    <div className="match-explain">
      <p><strong>{t('mx_why').replace('{score}', String(score))}</strong></p>
      <ul>
        {factors.map((f) => (
          <li key={f.key}>{icon[f.result]} {t('mx_' + f.key)}: {t('mx_' + f.result)}{f.key === 'name' && f.detail ? ` (${t('mx_tokens').replace('{n}', f.detail)})` : ''}</li>
        ))}
      </ul>
      <p className={`mx-verdict ${verdict}`}>{t('mx_v_' + verdict)}</p>
    </div>
  );
}
