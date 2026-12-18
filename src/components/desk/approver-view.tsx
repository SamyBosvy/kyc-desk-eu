import { CheckCircle2, AlertTriangle, MinusCircle } from 'lucide-react';
import { useI18n, currency } from '@/lib/i18n';
import type { ControlState } from '@/lib/case-controls';
import type { CaseConditions } from '@/lib/conditions';
import {localText} from '@/lib/demo-fr';
import { Badge } from './primitives';

/** What the approver needs side by side: the analyst's proposal on the left, the state of every control on the right. */
export function ApproverView({ outcome, rationale, preparedBy, controls, conditions }: { outcome: string; rationale: string; preparedBy: string; controls: ControlState[]; conditions?: CaseConditions | undefined }) {
  const { t, language } = useI18n();
  const open = controls.filter((c) => c.applies && !c.done);
  return (
    <div className="approver-grid">
      <section>
        <h3>{t('av_proposal')}</h3>
        <p><Badge value={outcome} label={t(`propose_${outcome}`)} /> <small className="muted">{preparedBy}</small></p>
        <blockquote className="av-rationale">{localText(rationale, language)}</blockquote>
        {conditions && (
          <ul className="av-conditions">
            {conditions.volume_cap ? <li>{t('cd_cap')}: {currency(Number(conditions.volume_cap), language)}</li> : null}
            {conditions.restrictions ? <li>{localText(conditions.restrictions,language)}</li> : null}
          </ul>
        )}
      </section>
      <section>
        <h3>{t('av_check')}</h3>
        <ul className="av-controls">
          {controls.map((c) => (
            <li key={c.key} className={!c.applies ? 'na' : c.done ? 'ok' : 'todo'}>
              {!c.applies ? <MinusCircle size={14} /> : c.done ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
              <span>{t(c.key)}</span>
              <small>{!c.applies ? t('notRequired') : c.done ? t('complete') : c.count ? `${c.count} ${t('av_open')}` : t('av_open')}</small>
            </li>
          ))}
        </ul>
        <p className={open.length ? 'av-verdict warn' : 'av-verdict ok'}>{open.length ? t('av_gaps') : t('av_clean')}</p>
      </section>
    </div>
  );
}
