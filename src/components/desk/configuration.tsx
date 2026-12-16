import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';
import { X, Plus } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { getConfiguration, updateConfiguration, updateMonitoringRule } from '@/lib/actions.functions';
import { eddCountries } from '@/lib/risk-lists';
import { useI18n } from '@/lib/i18n';
import { fill } from '@/lib/alert-explain';
import { Panel, Notice } from './primitives';

type Watch = { name: string; type: 'sanctions' | 'pep' | 'media'; birth: string; nationality: string };
type Config = {
  ubo_threshold: number; sla_days: number; screening_threshold: number; volume_edd_multiple: number;
  risk_weights: Record<string, number>; review_years: Record<string, number>;
  high_risk_countries: string[]; high_risk_mcc: string[]; watchlists: Watch[]; sector_norms: Record<string, number>;
};
const RULE_FIELDS: Record<string, string[]> = { structuring: ['threshold', 'count', 'days'], rapid: ['payout_ratio', 'hours', 'count', 'days'], mule: ['cards', 'countries', 'merchant_age_days'], spike: ['multiple'], refund: ['rate'] };

function Chips({ values, onChange, placeholder, upper = true }: { values: string[]; onChange: (v: string[]) => void; placeholder: string; upper?: boolean }) {
  const [draft, setDraft] = useState('');
  const add = () => {
    const v = upper ? draft.trim().toUpperCase() : draft.trim();
    if (v && !values.includes(v)) onChange([...values, v]);
    setDraft('');
  };
  return (
    <div className="chip-input">
      {values.map((v) => <span key={v} className="chip">{v}<button type="button" aria-label={`× ${v}`} onClick={() => onChange(values.filter((x) => x !== v))}><X size={11} /></button></span>)}
      <input value={draft} placeholder={placeholder} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); } }} onBlur={add} />
    </div>
  );
}

/** Owner-only configuration as real forms; saves through the same validated server actions as before. */
export function ConfigurationEditor() {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const read = useServerFn(getConfiguration);
  const save = useServerFn(updateConfiguration);
  const saveRule = useServerFn(updateMonitoringRule);
  const query = useQuery({ queryKey: ['configuration'], queryFn: () => read() });
  const [cfg, setCfg] = useState<Config | null>(null);
  const [ruleDrafts, setRuleDrafts] = useState<Record<string, Record<string, number>>>({});
  useEffect(() => {
    const s = query.data?.settings;
    if (s && !cfg) setCfg({ ubo_threshold: Number(s.ubo_threshold), sla_days: Number(s.sla_days), screening_threshold: Number(s.screening_threshold), volume_edd_multiple: Number(s.volume_edd_multiple), risk_weights: s.risk_weights as Record<string, number>, review_years: s.review_years as Record<string, number>, high_risk_countries: s.high_risk_countries ?? [], high_risk_mcc: s.high_risk_mcc ?? [], watchlists: (s.watchlists ?? []) as Watch[], sector_norms: s.sector_norms as Record<string, number> });
  }, [query.data, cfg]);
  const refresh = () => { queryClient.invalidateQueries({ queryKey: ['configuration'] }); toast.success(t('saved')); };
  const mutation = useMutation({ mutationFn: save, onSuccess: refresh, onError: () => toast.error(t('error')) });
  const rules = useMutation({ mutationFn: saveRule, onSuccess: refresh, onError: () => toast.error(t('error')) });
  if (!cfg) return <Panel title={t('configuration')}><p className="muted">{t('loading')}</p></Panel>;
  const total = Object.values(cfg.risk_weights).reduce((s, v) => s + Number(v), 0);
  const set = <K extends keyof Config>(k: K, v: Config[K]) => setCfg({ ...cfg, [k]: v });
  const num = (label: string, k: 'ubo_threshold' | 'sla_days' | 'screening_threshold' | 'volume_edd_multiple', min: number, max: number, step = 1, unit = '') => (
    <label className="cfg-field">
      <span>{t(label)} <strong>{cfg[k]}{unit}</strong></span>
      <input type="range" min={min} max={max} step={step} value={cfg[k]} onChange={(e) => set(k, Number(e.target.value))} />
    </label>
  );
  return (
    <div className="full-width">
      <Panel title={t('configuration')}>
        <Notice>{t('privacyText')}</Notice>
        <div className="cfg-grid">
          {num('uboThreshold', 'ubo_threshold', 10, 50, 1, '%')}
          {num('sla', 'sla_days', 1, 30, 1, ` ${t('businessDays')}`)}
          {num('screeningThreshold', 'screening_threshold', 50, 100, 1, '%')}
          {num('eddVolumeMultiple', 'volume_edd_multiple', 1, 10, 0.5, '×')}
        </div>
        <h3 className="cfg-h">{t('riskWeights')} <span className={`badge ${total === 100 ? 'risk-low' : 'risk-high'}`}>{fill(t('cfg_total'), { n: total })}</span></h3>
        <div className="cfg-grid">
          {Object.entries(cfg.risk_weights).map(([k, v]) => (
            <label key={k} className="cfg-field"><span>{t(k === 'volume' ? 'volumeFactor' : k)} <strong>{v}%</strong></span><input type="range" min={0} max={100} value={v} onChange={(e) => set('risk_weights', { ...cfg.risk_weights, [k]: Number(e.target.value) })} /></label>
          ))}
        </div>
        <h3 className="cfg-h">{t('reviewPeriods')}</h3>
        <div className="cfg-grid">
          {['high', 'medium', 'low'].map((k) => (
            <label key={k} className="cfg-field"><span>{t(k)}</span><input type="number" min={1} max={10} value={cfg.review_years[k] ?? 1} onChange={(e) => set('review_years', { ...cfg.review_years, [k]: Number(e.target.value) })} /></label>
          ))}
        </div>
        <h3 className="cfg-h">{t('highRiskCountries')}</h3>
        <Chips values={cfg.high_risk_countries} onChange={(v) => set('high_risk_countries', v)} placeholder={t('cfg_countryHint')} /><button type="button" className="button ghost" onClick={() => set('high_risk_countries', eddCountries(cfg.high_risk_countries.filter((c) => c === 'ZZ')))}>{t('rl_apply')}</button>
        <h3 className="cfg-h">{t('riskMcc')}</h3>
        <Chips values={cfg.high_risk_mcc} onChange={(v) => set('high_risk_mcc', v)} placeholder={t('cfg_mccHint')} />
        <h3 className="cfg-h">{t('watchlists')}</h3>
        <table className="data-table compact">
          <thead><tr><th>{t('cfg_name')}</th><th>{t('cfg_list')}</th><th>{t('birth')}</th><th>{t('nationality')}</th><th /></tr></thead>
          <tbody>
            {cfg.watchlists.map((w, i) => (
              <tr key={i}>
                <td><input value={w.name} onChange={(e) => set('watchlists', cfg.watchlists.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} /></td>
                <td><select value={w.type} onChange={(e) => set('watchlists', cfg.watchlists.map((x, j) => (j === i ? { ...x, type: e.target.value as Watch['type'] } : x)))}>{['sanctions', 'pep', 'media'].map((o) => <option key={o} value={o}>{t(o)}</option>)}</select></td>
                <td><input type="date" value={w.birth} onChange={(e) => set('watchlists', cfg.watchlists.map((x, j) => (j === i ? { ...x, birth: e.target.value } : x)))} /></td>
                <td><input maxLength={2} value={w.nationality} onChange={(e) => set('watchlists', cfg.watchlists.map((x, j) => (j === i ? { ...x, nationality: e.target.value.toUpperCase() } : x)))} /></td>
                <td><button type="button" className="icon-button" aria-label={t('cfg_delete')} onClick={() => set('watchlists', cfg.watchlists.filter((_, j) => j !== i))}><X size={14} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
        <button type="button" className="button ghost mt-4" onClick={() => set('watchlists', [...cfg.watchlists, { name: '', type: 'sanctions', birth: '', nationality: '' }])}><Plus size={13} />{t('cfg_addEntry')}</button>
        <div className="mt-6">
          <button className="button primary" disabled={mutation.isPending || total !== 100 || cfg.watchlists.some((w) => !w.name.trim())} onClick={() => mutation.mutate({ data: cfg })}>{t('save')}</button>
          {total !== 100 && <span className="muted cfg-warn">{t('cfg_mustTotal')}</span>}
        </div>
      </Panel>
      <div className="mt-6">
        <Panel title={t('rules')}>
          {query.data?.rules.map((rule) => {
            const params = { ...(rule.parameters as Record<string, number>), ...(ruleDrafts[rule.id] ?? {}) };
            return (
              <div className="rule-row" key={rule.id}>
                <h3>{t(rule.code)}<button className={`toggle ${rule.enabled ? 'enabled' : ''}`} aria-label={`${t('edit')} ${t(rule.code)}`} onClick={() => rules.mutate({ data: { id: rule.id, enabled: !rule.enabled, parameters: rule.parameters as Record<string, number | string | string[]> } })}><span /></button></h3>
                <div className="cfg-grid">
                  {(RULE_FIELDS[rule.code] ?? []).map((k) => (
                    <label key={k} className="cfg-field"><span>{t('wi_' + k)}</span><input type="number" readOnly value={Number(params[k] ?? 0)} /></label>
                  ))}
                  {rule.code === 'corridor' && <Chips values={((rule.parameters as Record<string, unknown>)['countries'] as string[]) ?? []} onChange={(v) => rules.mutate({ data: { id: rule.id, enabled: rule.enabled, parameters: { ...(rule.parameters as Record<string, number | string | string[]>), countries: v } } })} placeholder={t('cfg_countryHint')} />}
                </div>
                <p className="muted mt-2">{t('rules_via_lab')} <Link to="/desk/quality" search={{ tab: 'rules' } as never}>{t('rules_lab_link')}</Link></p>
                {ruleDrafts[rule.id] && <button className="button secondary" disabled={rules.isPending} onClick={() => rules.mutate({ data: { id: rule.id, enabled: rule.enabled, parameters: params } }, { onSuccess: () => setRuleDrafts({ ...ruleDrafts, [rule.id]: undefined as never }) })}>{t('save')}</button>}
              </div>
            );
          })}
        </Panel>
      </div>
    </div>
  );
}
