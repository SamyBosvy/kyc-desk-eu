import { useSuspenseQuery } from '@tanstack/react-query';
import { useI18n, dateLabel } from '@/lib/i18n';
import { deskQuery } from '@/lib/desk.queries';
import { ruleText } from '@/lib/config-text';
import { currency } from '@/lib/i18n';
import { liveParams, ruleChanges } from '@/lib/quality';
import { DEMO_CHANGES } from '@/lib/demo-rule-changes';
import { useConfiguration } from './config-summary';
import { Panel } from './primitives';

const RULES = ['structuring', 'rapid', 'mule', 'corridor', 'spike', 'refund'];

/** One card per rule and one for the risk model: purpose, owner, settings, last change, results, limits. */
export function ModelCards({ demo }: { demo: boolean }) {
  const { t, language } = useI18n();
  const { data } = useSuspenseQuery(deskQuery(demo));
  const config = useConfiguration(demo);
  const rules = (config.data?.rules ?? []) as { code: string; enabled: boolean; parameters: unknown }[];
  const pct = (n: number) => (language === 'fr' ? `${n} %` : `${n}%`);
  return (
    <Panel title={t('mc2_title')} subtitle={t('mc2_sub')}>
      <div className="card-grid panel-pad">
        {RULES.map((code) => {
          const r = rules.find((x) => x.code === code);
          const al = data.alerts.filter((a) => a.rule === code);
          const esc = al.filter((a) => a.status === 'escalated' || a.status === 'report').length;
          const last = (demo ? DEMO_CHANGES[code] ?? [] : ruleChanges(r?.parameters)).filter((c) => c.status === 'approved' && !c.shadow).slice(-1)[0];
          return (
            <article key={code} className="model-card">
              <h3>{t(code)} <span className={`badge ${r?.enabled ? 'risk-low' : ''}`}>{t(r?.enabled ? 'mc2_on' : 'mc2_off')}</span></h3>
              <dl>
                <div><dt>{t('mc2_purpose')}</dt><dd>{t('mc2_p_' + code)}</dd></div>
                <div><dt>{t('mc2_settings')}</dt><dd>{r ? ruleText(code, liveParams(r.parameters) as Record<string, unknown>, t, (n) => currency(n, language), language) : '—'}</dd></div>
                <div><dt>{t('mc2_owner')}</dt><dd>{t('mc2_owner_v')}</dd></div>
                <div><dt>{t('mc2_last')}</dt><dd>{last ? `${dateLabel(last.decided_at ?? last.at, language)} · ${last.by} → ${last.approver ?? ''}` : t('mc2_never')}</dd></div>
                <div><dt>{t('mc2_results')}</dt><dd>{al.length} {t('mi_alerts').toLowerCase()} · {al.length ? pct(Math.round((esc / al.length) * 100)) : '—'} {t('mc2_escalated')}</dd></div>
                <div><dt>{t('mc2_limits')}</dt><dd>{t('mc2_l_' + code)}</dd></div>
              </dl>
            </article>
          );
        })}
        <article className="model-card">
          <h3>{t('mc2_risk_model')}</h3>
          <dl>
            <div><dt>{t('mc2_purpose')}</dt><dd>{t('mc2_p_risk')}</dd></div>
            <div><dt>{t('mc2_settings')}</dt><dd>{t('mc2_s_risk')}</dd></div>
            <div><dt>{t('mc2_owner')}</dt><dd>{t('mc2_owner_v')}</dd></div>
            <div><dt>{t('mc2_results')}</dt><dd>{['high', 'medium', 'low'].map((b) => `${t(b)} ${data.merchants.filter((m) => m.risk === b).length}`).join(' · ')}</dd></div>
            <div><dt>{t('mc2_limits')}</dt><dd>{t('mc2_l_risk')}</dd></div>
          </dl>
        </article>
      </div>
    </Panel>
  );
}
