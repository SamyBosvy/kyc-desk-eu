import { History, Sparkles, PenLine } from 'lucide-react';
import { useI18n, dateLabel } from '@/lib/i18n';
import { memoVersions, versionDate, changedSections, type MemoRow } from '@/lib/memo-history';
import { Panel, Empty } from './primitives';

/** Every saved version of the memo: when, by whom, whether an AI suggestion was used, and which sections changed. */
export function MemoHistory({ rows, authorName }: { rows: MemoRow[]; authorName: (id: string | null) => string }) {
  const { t, language } = useI18n();
  const versions = memoVersions(rows);
  return (
    <Panel title={t('mh_title')} subtitle={t('mh_sub')} action={<History size={15} className="muted" />}>
      {versions.length === 0 && <Empty />}
      <ol className="memo-history">
        {[...versions].reverse().map((v, i) => {
          const idx = versions.length - 1 - i;
          const changed = changedSections(versions[idx - 1], v);
          const date = versionDate(v);
          return (
            <li key={v.id}>
              <div className="mh-head">
                <strong>{t('mh_version')} {idx + 1}</strong>
                <span className="muted">{date ? dateLabel(date, language) : t('mh_original')} · {authorName(v.author_id)}</span>
                {v.ai_used ? <span className="badge risk-medium"><Sparkles size={11} /> {t('mh_ai')}</span> : <span className="badge"><PenLine size={11} /> {t('mh_human')}</span>}
              </div>
              {idx > 0 && <small className="muted">{changed.length ? `${t('mh_changed')}: ${changed.map((k) => t(k === 'conditions' ? 'memoConditions' : k === 'screening' ? 'screeningMemo' : k === 'edd' ? 'diligence' : k)).join(', ')}` : t('mh_noChange')}</small>}
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}
