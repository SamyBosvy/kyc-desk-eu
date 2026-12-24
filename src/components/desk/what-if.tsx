import { useMemo, useState } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { FlaskConical, Play } from 'lucide-react';
import { useClientQuery } from '@/lib/use-client-query';
import { useI18n } from '@/lib/i18n';
import { deskQuery, txQuery } from '@/lib/desk.queries';
import { whatIf } from '@/lib/tx-tools';
import { deskNow } from '@/lib/clock';
import { fill } from '@/lib/alert-explain';
import type { RuleParameters } from '@/lib/monitoring-engine';
import { useConfiguration } from './config-summary';
import { Panel } from './primitives';

const EDITABLE: Record<string, (keyof RuleParameters)[]> = {
  structuring: ['threshold', 'count', 'days'],
  rapid: ['payout_ratio', 'hours', 'count', 'days'],
  mule: ['cards', 'countries', 'merchant_age_days'],
  spike: ['multiple'],
  refund: ['rate'],
};

/** Tune a rule and see which merchants it would have flagged over the whole history. Nothing is saved. */
export function WhatIf({ demo }: { demo: boolean }) {
  const { t } = useI18n();
  const { data } = useSuspenseQuery(deskQuery(demo));
  const tx = useClientQuery(txQuery(demo));
  const config = useConfiguration(demo);
  const rules = (config.data?.rules ?? []) as { code: string; enabled: boolean; parameters: RuleParameters }[];
  const [code, setCode] = useState('structuring');
  const base = rules.find((r) => r.code === code)?.parameters ?? {};
  const [params, setParams] = useState<RuleParameters>({});
  const [ran, setRan] = useState<ReturnType<typeof whatIf> | null>(null);
  const fields = EDITABLE[code] ?? [];
  const current = useMemo(() => ({ ...base, ...params }), [base, params]);
  const run = () => setRan(whatIf(tx.data ?? [], data.merchants, rules, code, params, deskNow(demo)));
  return (
    <Panel title={t('wi_title')} subtitle={t('wi_sub')}>
      <div className="whatif-form">
        <label>
          {t('rule')}
          <select value={code} onChange={(e) => { setCode(e.target.value); setParams({}); setRan(null); }}>
            {Object.keys(EDITABLE).map((c) => <option key={c} value={c}>{t(c)}</option>)}
          </select>
          <small aria-hidden="true">&nbsp;</small>
        </label>
        {fields.map((k) => (
          <label key={k}>
            {t('wi_' + k)}
            <input type="number" min={0} value={Number(current[k] ?? 0)} onChange={(e) => { setParams({ ...params, [k]: Number(e.target.value) }); setRan(null); }} />
            <small className="muted">{fill(t('wi_live'), { v: String(base[k] ?? '—') })}</small>
          </label>
        ))}
        <button className="button primary" disabled={!tx.data || !rules.length} onClick={run}><Play size={14} />{t('wi_run')}</button>
      </div>
      {ran && (
        <div className="whatif-result">
          <p><FlaskConical size={15} /> {fill(t('wi_result'), { before: ran.before.length, after: ran.after.length })}</p>
          {ran.added.length > 0 && <p className="ko">+ {ran.added.join(', ')}</p>}
          {ran.removed.length > 0 && <p className="ok">− {ran.removed.join(', ')}</p>}
          {ran.added.length === 0 && ran.removed.length === 0 && <p className="muted">{t('wi_same')}</p>}
        </div>
      )}
    </Panel>
  );
}
