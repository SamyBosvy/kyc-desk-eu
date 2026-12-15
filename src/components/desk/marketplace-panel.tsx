import { useI18n, currency } from '@/lib/i18n';
import { fill } from '@/lib/alert-explain';
import { countryCode } from '@/lib/country';
import { marketplaceReview, type Marketplace } from '@/lib/marketplace';
import { Panel, Notice } from './primitives';

export function MarketplacePanel({ mp, declared, highRiskCountries }: { mp: Marketplace; declared: number; highRiskCountries: string[] }) {
  const { t, language } = useI18n();
  const r = marketplaceReview(mp, declared, highRiskCountries);
  const pct = (n: number | null) => (n === null ? '—' : language === 'fr' ? `${n} %` : `${n}%`);
  return (
    <Panel title={t('mp_title')} subtitle={fill(t('mp_sub'), { n: String(mp.sub_merchants.length) })}>
      <div className="metric-grid">
        <div className="metric-card"><p className="fact-label">{t('mp_total')}</p><p className="metric-value">{currency(r.total, language)}</p><small className="muted">{fill(t('mp_vs_declared'), { p: pct(r.share) })}</small></div>
        <div className="metric-card"><p className="fact-label">{t('mp_top')}</p><p className="metric-value">{pct(r.top?.share ?? null)}</p><small className="muted">{r.top?.name}</small></div>
        <div className="metric-card"><p className="fact-label">{t('mp_sampled')}</p><p className="metric-value">{r.sampled}/{mp.sub_merchants.length}</p><small className="muted">{fill(t('mp_sample_fails'), { n: String(r.sampleFails) })}</small></div>
      </div>
      <div className="table-scroll mt-4"><table className="desk-table"><thead><tr><th>{t('mp_sub_merchant')}</th><th>{t('country')}</th><th>MCC</th><th>{t('mp_volume')}</th><th>{t('mp_cdd')}</th><th>{t('mp_sample')}</th></tr></thead>
        <tbody>{r.rows.map((s) => <tr key={s.name}><td><strong>{s.name}</strong>{s.flags.length > 0 && <div className="chips">{s.flags.map((f) => <span key={f} className="badge risk-high">{t(f)}</span>)}</div>}</td><td>{countryCode(s.country, t)}</td><td className="mono">{s.mcc}</td><td>{currency(s.monthly_volume, language)}</td><td><span className={`badge ${s.cdd === 'verified' ? 'risk-low' : 'risk-medium'}`}>{t('mp_cdd_' + s.cdd)}</span></td><td>{s.sampled ? <span className={`badge ${s.sample_result === 'fail' ? 'risk-high' : 'risk-low'}`}>{t('q_' + (s.sample_result ?? 'pass'))}</span> : <span className="muted">—</span>}</td></tr>)}</tbody></table></div>
      {r.nextSample.length > 0 && <div className="mt-4"><Notice warning>{fill(t('mp_next'), { names: r.nextSample.join(', ') })}</Notice></div>}
      <p className="muted mt-4">{t('mp_source')}</p>
    </Panel>
  );
}
