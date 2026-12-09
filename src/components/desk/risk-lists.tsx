import { ExternalLink } from 'lucide-react';
import { useI18n, dateLabel } from '@/lib/i18n';
import { RISK_LISTS, countryName } from '@/lib/risk-lists';
import { fill } from '@/lib/alert-explain';
import { Panel } from './primitives';
import { useConfiguration } from './config-summary';

/** The official high-risk country lists the desk uses, with their dates and sources, and which ones are switched on. */
export function RiskListsPanel({ active }: { active: string[] }) {
  const { t, language } = useI18n();
  const on = new Set(active);
  return (
    <Panel title={t('rl_title')} subtitle={t('rl_sub')}>
      <div className="rl-lists">
        {RISK_LISTS.map((l) => (
          <section key={l.key}>
            <h3>{t('rl_' + l.key)} <small className="muted">{fill(t('rl_asOf'), { date: dateLabel(l.asOf, language) })}</small></h3>
            <p className="muted">{t('rl_' + l.key + 'Use')}</p>
            <div className="chips">
              {l.codes.map((c) => <span key={c} className={`chip ${on.has(c) ? 'on' : ''}`} title={c}>{countryName(c, language, t)}</span>)}
            </div>
            <a className="about-link" href={l.source} target="_blank" rel="noopener noreferrer">{t('rl_source')} <ExternalLink size={12} /></a>
          </section>
        ))}
      </div>
      <p className="muted rl-note">{t('rl_note')}</p>
    </Panel>
  );
}

/** The lists panel fed by the workspace configuration. */
export function RiskLists({ demo }: { demo: boolean }) {
  const config = useConfiguration(demo);
  return <RiskListsPanel active={(config.data?.settings?.high_risk_countries ?? []) as string[]} />;
}
