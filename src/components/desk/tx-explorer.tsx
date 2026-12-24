import { txType } from '@/lib/tx-type';
import { useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { useClientQuery } from '@/lib/use-client-query';
import { useI18n, currency } from '@/lib/i18n';
import { txForQuery } from '@/lib/desk.queries';
import { filterTx, monthlyTotals, toCsv, type TxFilter } from '@/lib/tx-tools';
import { downloadText } from '@/lib/download';
import { countryCode } from '@/lib/country';
import { Panel } from './primitives';

/** Every transaction of one merchant, with filters, monthly totals against the declared volume and CSV export. */
export function TxExplorer({ merchantId, reference, declared, demo, live = true }: { merchantId: string; reference: string; declared: number; demo: boolean; live?: boolean }) {
  const { t, language } = useI18n();
  const q = useClientQuery(txForQuery(demo, [merchantId]));
  const all = useMemo(() => (q.data ?? []).filter((x) => x.merchant_id === merchantId), [q.data, merchantId]);
  const [f, setF] = useState<TxFilter>({ type: '', country: '', card: '' });
  const [shown, setShown] = useState(25);
  const rows = useMemo(() => filterTx(all, f), [all, f]);
  const months = monthlyTotals(rows.filter((r) => r.type === 'card_payment' || r.type === 'payment'));
  const max = Math.max(declared, ...months.map((m) => m.total), 1);
  const types = [...new Set(all.map((x) => x.type))].sort();
  const countries = [...new Set(all.map((x) => x.payer_country ?? '').filter(Boolean))].sort();
  const monthName = (k: string) => new Intl.DateTimeFormat(language === 'fr' ? 'fr-FR' : 'en-GB', { month: 'short', timeZone: 'UTC' }).format(new Date(k + '-01T00:00:00Z'));
  const dt = (s: string) => new Intl.DateTimeFormat(language === 'fr' ? 'fr-FR' : 'en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Dublin' }).format(new Date(s));
  return (
    <Panel title={t('tx_title')} subtitle={q.isLoading ? t('loading') : `${rows.length} / ${all.length}`} action={<button className="button secondary" disabled={!rows.length} onClick={() => downloadText(`${reference}-transactions.csv`, toCsv(rows))}><Download size={14} />CSV</button>}>
      {!q.isLoading && all.length === 0 ? <p className="muted">{t(live ? 'em_noTx' : 'em_notLive')}</p> : <>
      <div className="tx-filters">
        <select aria-label={t('txType')} value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}>
          <option value="">{t('tx_allTypes')}</option>
          {types.map((x) => <option key={x} value={x}>{txType(t, x)}</option>)}
        </select>
        <select aria-label={t('country')} value={f.country} onChange={(e) => setF({ ...f, country: e.target.value })}>
          <option value="">{t('tx_allCountries')}</option>
          {countries.map((x) => <option key={x} value={x}>{countryCode(x, t)}</option>)}
        </select>
        <label className="tx-search"><Search size={13} /><input placeholder={t('tx_card')} value={f.card} onChange={(e) => setF({ ...f, card: e.target.value })} /></label>
      </div>
      {months.length > 0 && (
        <div className="volume-chart" role="img" aria-label={t('monthlyVolumes')}>
          <div className="volume-bars">
            {months.map((m) => <span key={m.month} className={m.total > declared * 3 ? 'peak' : ''} style={{ height: `${Math.max(3, (m.total / max) * 100)}%` }} title={`${monthName(m.month)}: ${currency(Math.round(m.total), language)} · ${m.count}`} />)}
            {declared > 0 && <i className="declared-line" style={{ bottom: `${(declared / max) * 100}%` }} />}
          </div>
          <div className="volume-labels">{months.map((m) => <small key={m.month}>{monthName(m.month)}</small>)}</div>
        </div>
      )}
      <div className="table-wrap">
        <table className="data-table compact">
          <thead><tr><th>{t('date')}</th><th>{t('txType')}</th><th>{t('amount')}</th><th>{t('country')}</th><th>{t('tx_card')}</th></tr></thead>
          <tbody>
            {[...rows].reverse().slice(0, shown).map((x) => (
              <tr key={x.id}><td>{dt(x.occurred_at)}</td><td>{txType(t, x.type)}</td><td className="mono">{currency(Number(x.amount), language)}</td><td>{countryCode(x.payer_country, t)}</td><td className="mono">{x.card_fingerprint ?? '—'}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > shown && <button className="button ghost" onClick={() => setShown(shown + 50)}>{t('tx_more')}</button>}
    </>}
    </Panel>
  );
}
