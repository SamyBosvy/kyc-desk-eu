import { ShieldCheck, AlertTriangle } from 'lucide-react';
import { useClientQuery } from '@/lib/use-client-query';
import { useI18n, currency, dateLabel } from '@/lib/i18n';
import { txForQuery } from '@/lib/desk.queries';
import { localText } from '@/lib/demo-fr';
import { deskNow, dayKey } from '@/lib/clock';
import { conditionStatus, type CaseConditions } from '@/lib/conditions';
import { fill } from '@/lib/alert-explain';
import { Panel } from './primitives';

export function ConditionsFields({ value, onChange }: { value: CaseConditions; onChange: (v: CaseConditions) => void }) {
  const { t } = useI18n();
  return (
    <fieldset className="conditions-fields">
      <legend>{t('cd_title')}</legend>
      <label>{t('cd_cap')}<input type="number" min={0} value={value.volume_cap} onChange={(e) => onChange({ ...value, volume_cap: Number(e.target.value) })} /></label>
      <label>{t('cd_restrictions')}<input type="text" maxLength={500} placeholder={t('cd_restrictionsHint')} value={value.restrictions} onChange={(e) => onChange({ ...value, restrictions: e.target.value })} /></label>
      <label>{t('cd_expires')}<input type="date" value={value.expires_on} onChange={(e) => onChange({ ...value, expires_on: e.target.value })} /></label>
      <label>{t('cd_followUp')}<input type="date" value={value.follow_up_on} onChange={(e) => onChange({ ...value, follow_up_on: e.target.value })} /></label>
    </fieldset>
  );
}

/** The conditions agreed at approval and whether the merchant is keeping to them. */
export function ConditionsPanel({ conditions, merchantId, demo }: { conditions: CaseConditions; merchantId: string; demo: boolean }) {
  const { t, language } = useI18n();
  const tx = useClientQuery(txForQuery(demo, [merchantId]));
  const st = conditionStatus(conditions, (tx.data ?? []).filter((x) => x.merchant_id === merchantId), dayKey(deskNow(demo)));
  const month = (k: string) => new Intl.DateTimeFormat(language === 'fr' ? 'fr-FR' : 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(k + '-01T00:00:00Z'));
  const ok = !st.breaches.length && !st.expired && !st.followUpDue;
  return (
    <Panel title={t('cd_title')} action={ok ? <span className="badge risk-low"><ShieldCheck size={11} /> {t('cd_ok')}</span> : <span className="badge risk-high"><AlertTriangle size={11} /> {t('cd_attention')}</span>}>
      <dl className="person-facts">
        <div><dt>{t('cd_cap')}</dt><dd>{conditions.volume_cap ? currency(conditions.volume_cap, language) : '—'}</dd></div>
        <div><dt>{t('cd_restrictions')}</dt><dd>{localText(conditions.restrictions, language) || '—'}</dd></div>
        <div><dt>{t('cd_expires')}</dt><dd>{conditions.expires_on ? dateLabel(conditions.expires_on, language) : '—'}{st.expired && <strong className="ko"> · {t('cd_expired')}</strong>}</dd></div>
        <div><dt>{t('cd_followUp')}</dt><dd>{conditions.follow_up_on ? dateLabel(conditions.follow_up_on, language) : '—'}{st.followUpDue && <strong className="ko"> · {t('cd_due')}</strong>}</dd></div>
      </dl>
      {st.breaches.length > 0 && (
        <ul className="breach-list">
          {st.breaches.map((b) => <li key={b.month}><AlertTriangle size={13} /> {fill(t('cd_breach'), { month: month(b.month), total: currency(Math.round(b.total), language), cap: currency(conditions.volume_cap, language) })}</li>)}
        </ul>
      )}
    </Panel>
  );
}
