import { txType } from '@/lib/tx-type';
import { Building2, Landmark, Receipt, Tag } from 'lucide-react';
import { useI18n, currency } from '@/lib/i18n';
import { countryCode } from '@/lib/country';

type Tx = { id: string; occurred_at: string; type: string; amount: number | string; payer_country?: string | null; card_fingerprint?: string | null };

const TYPOLOGY: Record<string, string> = { structuring: 'typ_structuring', rapid: 'typ_rapid', mule: 'typ_mule', corridor: 'typ_corridor', spike: 'typ_spike', refund: 'typ_refund' };

/** The fixed blocks of a suspicious-activity report, laid out like the Tracfin form: who reports, who is concerned, which operations, which typology. */
export function ReportStructure({ alertRef, rule, merchant, persons, txs, typology, editable, onTypology }: { alertRef: string; rule: string; merchant: { legal_name: string; legal_form?: string | null; registration_number?: string | null; country: string; mcc?: string | null } | undefined; persons: { id: string; full_name: string; roles?: string[] | null }[]; txs: Tx[]; typology: string; editable: boolean; onTypology: (v: string) => void }) {
  const { t, language } = useI18n();
  const total = txs.reduce((s, x) => s + Number(x.amount), 0);
  const current = typology || TYPOLOGY[rule] || 'typ_other';
  const dt = (s: string) => new Intl.DateTimeFormat(language === 'fr' ? 'fr-FR' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Europe/Dublin' }).format(new Date(s));
  return (
    <div className="sar-blocks">
      <section className="sar-block">
        <h3><Landmark size={14} /> 1. {t('sar_reporter')}</h3>
        <dl className="person-facts"><div><dt>{t('sar_entity')}</dt><dd>Northwind Payments ({t('sar_fictional')})</dd></div><div><dt>{t('sar_officer')}</dt><dd>{t('sar_officerName')}</dd></div><div><dt>{t('sar_ref')}</dt><dd className="mono">{alertRef}</dd></div></dl>
      </section>
      <section className="sar-block">
        <h3><Building2 size={14} /> 2. {t('sar_concerned')}</h3>
        {merchant && <p><strong>{merchant.legal_name}</strong> · {merchant.legal_form ?? '—'} · {merchant.registration_number ?? '—'} · {merchant.country} · MCC {merchant.mcc ?? '—'}</p>}
        <ul className="person-list">{persons.map((p) => <li key={p.id}><span>{p.full_name}</span><small className="muted">{(p.roles ?? []).map((r) => t(r)).join(', ')}</small></li>)}</ul>
      </section>
      <section className="sar-block">
        <h3><Receipt size={14} /> 3. {t('sar_operations')} <span className="muted">· {txs.length} · {currency(Math.round(total), language)}</span></h3>
        <div className="table-wrap"><table className="data-table compact"><thead><tr><th>{t('date')}</th><th>{t('txType')}</th><th>{t('amount')}</th><th>{t('country')}</th></tr></thead><tbody>{txs.slice(0, 40).map((x) => <tr key={x.id}><td>{dt(x.occurred_at)}</td><td>{txType(t, x.type)}</td><td className="mono">{currency(Number(x.amount), language)}</td><td>{countryCode(x.payer_country, t)}</td></tr>)}</tbody></table></div>
      </section>
      <section className="sar-block">
        <h3><Tag size={14} /> 4. {t('sar_typology')}</h3>
        {editable ? (
          <select value={current} onChange={(e) => onTypology(e.target.value)}>{[...new Set([...Object.values(TYPOLOGY), 'typ_fraud', 'typ_other'])].map((k) => <option key={k} value={k}>{t(k)}</option>)}</select>
        ) : (
          <p>{t(current)}</p>
        )}
      </section>
      <p className="muted sar-note">{t('sar_tipping')}</p>
    </div>
  );
}
