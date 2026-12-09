import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { LockKeyhole } from 'lucide-react';
import { getConfiguration } from '@/lib/actions.functions';
import { getDemoConfiguration } from '@/lib/desk.functions';
import { useI18n, currency } from '@/lib/i18n';
import { fill } from '@/lib/alert-explain';
import { percent, ruleText, sortRules } from '@/lib/config-text';
import { countryCode } from '@/lib/country';
import { Panel, Notice, Badge } from './primitives';

export function useConfiguration(demo: boolean) {
  const demoFn = useServerFn(getDemoConfiguration);
  const privateFn = useServerFn(getConfiguration);
  return useQuery({ queryKey: ['configuration', demo ? 'demo' : 'private'], queryFn: () => (demo ? demoFn() : privateFn()) });
}

/** Read-only view of the live workspace configuration for the demo and for non-owners. */
export function ConfigSummary({ demo }: { demo: boolean }) {
  const { t, language } = useI18n();
  const config = useConfiguration(demo);
  const s = config.data?.settings;
  const rules = sortRules(config.data?.rules ?? []);
  const years = (n: number) => fill(t(n === 1 ? 'yearOne' : 'yearMany'), { n });
  const review = (s?.review_years ?? {}) as Record<string, number>;
  const weights = (s?.risk_weights ?? {}) as Record<string, number>;
  const weightLabel: Record<string, string> = { customer: 'customer', geography: 'geography', product: 'product', volume: 'volumeFactor' };
  const rows: [string, string][] = s
    ? [
        ['uboThreshold', percent(Number(s.ubo_threshold), language)],
        ['sla', `${s.sla_days} ${t('businessDays')}`],
        ['screeningThreshold', percent(Number(s.screening_threshold), language)],
        ['reviewPeriods', ['high', 'medium', 'low'].filter((k) => review[k]).map((k) => `${t(k)} ${years(review[k]!)}`).join(' · ')],
        ['riskWeights', Object.entries(weights).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${t(weightLabel[k] ?? k)} ${percent(v, language)}`).join(' · ')],
        ['eddVolumeMultiple', `${s.volume_edd_multiple}×`],
        ['highRiskCountries', (s.high_risk_countries ?? []).map((c: string) => countryCode(c, t)).join(', ') || '—'],
        ['riskMcc', (s.high_risk_mcc ?? []).join(', ') || '—'],
      ]
    : [];
  return (
    <>
      <Panel title={t('configuration')}>
        {config.isError && <p className="muted">{t('error')}</p>}
        {rows.map(([k, v]) => (
          <div className="setting-row" key={k}>
            <span>{t(k)}</span>
            <span className="mono">{v}</span>
          </div>
        ))}
        <div className="mt-4">
          <Notice>
            <LockKeyhole size={14} />
            {t('unavailable')}
          </Notice>
        </div>
      </Panel>
      <Panel title={t('rules')}>
        {config.isError && <p className="muted">{t('error')}</p>}
        {rules.map((r) => (
          <div className="rule-row" key={r.id}>
            <h3>
              {t(r.code)}
              <Badge value={r.enabled ? 'ruleOn' : 'ruleOff'} />
            </h3>
            <p>{ruleText(r.code, r.parameters as Record<string, unknown>, t, (n) => currency(n, language), language)}</p>
          </div>
        ))}
      </Panel>
    </>
  );
}
