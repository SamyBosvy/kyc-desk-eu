import { useState } from 'react';
import { PanelRight, X } from 'lucide-react';
import { useI18n, dateLabel } from '@/lib/i18n';
import { localText } from '@/lib/demo-fr';
import { caseTimeline, type TimelineEntry } from '@/lib/case-timeline';
import { ActorTag } from './ai-work-log';
import { TxExplorer } from './tx-explorer';

const KINDS: TimelineEntry['kind'][] = ['action', 'ai', 'document', 'screening', 'alert', 'decision', 'memo'];

/** Single chronological feed for a case, filterable by kind. */
export function CaseTimeline({ data }: { data: Parameters<typeof caseTimeline>[0] }) {
  const { t, language } = useI18n();
  const [hide, setHide] = useState<string[]>([]);
  const entries = caseTimeline(data, t).filter((e) => !hide.includes(e.kind));
  return (
    <div>
      <div className="chips">{KINDS.map((k) => <button key={k} className={`chip-link ${hide.includes(k) ? '' : 'on'}`} onClick={() => setHide(hide.includes(k) ? hide.filter((x) => x !== k) : [...hide, k])}>{t('tl_k_' + k)}</button>)}</div>
      <div className="timeline mt-4">{entries.map((e, i) => (
        <div key={i} className={`timeline-event tl-${e.kind}`}><div>
          <h3>{e.title}{e.action && <ActorTag action={e.action} actor={e.actor} />}</h3>
          {e.detail && <p>{localText(e.detail, language)}</p>}
          <time>{dateLabel(e.at, language)}{e.actor ? ' · ' + e.actor : ''} · {t('tl_k_' + e.kind)}</time>
        </div></div>
      ))}</div>
    </div>
  );
}

/** A panel pinned beside any case tab, so the analyst does not have to switch tabs to compare. */
export function PinnedSide({ data, merchant, demo, ownership }: { data: Parameters<typeof caseTimeline>[0]; merchant: { id: string; reference: string; expected_volume: number | string }; demo: boolean; ownership: React.ReactNode }) {
  const { t } = useI18n();
  const [pin, setPin] = useState<'' | 'timeline' | 'ownership' | 'transactions'>('');
  return (
    <>
      <div className="pin-picker">
        <PanelRight size={14} />
        <select aria-label={t('pin_label')} value={pin} onChange={(e) => setPin(e.target.value as never)}>
          <option value="">{t('pin_label')}</option>
          {(['timeline', 'ownership', 'transactions'] as const).map((k) => <option key={k} value={k}>{t('pin_' + k)}</option>)}
        </select>
      </div>
      {pin && (
        <aside className="pinned-side" aria-label={t('pin_' + pin)}>
          <div className="pinned-head"><strong>{t('pin_' + pin)}</strong><button className="icon-button" aria-label={t('close')} onClick={() => setPin('')}><X size={16} /></button></div>
          <div className="pinned-body">
            {pin === 'timeline' && <CaseTimeline data={data} />}
            {pin === 'ownership' && ownership}
            {pin === 'transactions' && <TxExplorer merchantId={merchant.id} reference={merchant.reference} declared={Number(merchant.expected_volume)} demo={demo} />}
          </div>
        </aside>
      )}
    </>
  );
}
