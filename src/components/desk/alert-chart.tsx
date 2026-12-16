import { txType } from '@/lib/tx-type';
import {useI18n, dateLabel, currency} from '@/lib/i18n';

type Tx = {id: string; occurred_at: string; amount: number; type: string};

// Dated chart of the alert's linked transactions: one bar per transaction on a
// real time axis, coloured by type, with the rule threshold drawn when there is one.
export function AlertChart({txs, threshold}: {txs: Tx[]; threshold?: number | null}) {
  const {t, language} = useI18n();
  if (!txs.length) return <p className="muted">{t('noRecords')}</p>;
  const W = 640, H = 220, L = 64, R = 16, T = 16, B = 40;
  const times = txs.map(x => Date.parse(x.occurred_at));
  const t0 = Math.min(...times), t1 = Math.max(...times);
  const span = Math.max(t1 - t0, 86400000);
  const maxAmount = Math.max(...txs.map(x => Math.abs(x.amount)), threshold ?? 0) * 1.1;
  const x = (ms: number) => L + ((ms - t0) / span) * (W - L - R);
  const y = (v: number) => T + (1 - v / maxAmount) * (H - T - B);
  const barW = Math.max(3, Math.min(14, (W - L - R) / (txs.length * 1.6)));
  const colour = (type: string) => (type === 'card_payment' ? 'var(--chart-payment, #3730A3)' : type === 'payout' ? 'var(--chart-payout, #475569)' : 'var(--chart-refund, #D97706)');
  const mid = t0 + span / 2;
  const total = txs.reduce((n, tx) => n + tx.amount, 0);
  const types = [...new Set(txs.map(tx => tx.type))];
  return (
    <figure className="alert-chart-svg">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${txs.length} · ${currency(total, language)} · ${dateLabel(new Date(t0).toISOString(), language)} – ${dateLabel(new Date(t1).toISOString(), language)}`}>
        <line x1={L} y1={y(0)} x2={W - R} y2={y(0)} stroke="currentColor" strokeOpacity={0.25} />
        <line x1={L} y1={T} x2={L} y2={y(0)} stroke="currentColor" strokeOpacity={0.25} />
        <text x={L - 8} y={y(0)} textAnchor="end" dominantBaseline="middle" fontSize={11} fill="currentColor" opacity={0.7}>0</text>
        <text x={L - 8} y={y(maxAmount / 1.1)} textAnchor="end" dominantBaseline="middle" fontSize={11} fill="currentColor" opacity={0.7}>{currency(Math.round(maxAmount / 1.1), language)}</text>
        {threshold ? (
          <g>
            <line x1={L} x2={W - R} y1={y(threshold)} y2={y(threshold)} stroke="#DC2626" strokeDasharray="5 4" />
            <text x={W - R} y={y(threshold) - 6} textAnchor="end" fontSize={11} fill="#DC2626">{t('chartThreshold')} {currency(threshold, language)}</text>
          </g>
        ) : null}
        {txs.map((tx, i) => {
          const ms = Date.parse(tx.occurred_at);
          const px = span === 86400000 && t1 === t0 ? L + ((i + 0.5) / txs.length) * (W - L - R) : x(ms);
          const v = Math.abs(tx.amount);
          return (
            <rect key={tx.id} x={px - barW / 2} y={y(v)} width={barW} height={Math.max(1, y(0) - y(v))} rx={2} fill={colour(tx.type)}>
              <title>{`${dateLabel(tx.occurred_at, language)} · ${txType(t, tx.type)} · ${currency(tx.amount, language)}`}</title>
            </rect>
          );
        })}
        {[t0, mid, t1].map((ms, i) => (
          <text key={i} x={x(ms)} y={H - 14} textAnchor={i === 0 ? 'start' : i === 2 ? 'end' : 'middle'} fontSize={11} fill="currentColor" opacity={0.7}>{dateLabel(new Date(ms).toISOString(), language)}</text>
        ))}
      </svg>
      <figcaption className="chart-legend">
        {types.map(type => (
          <span key={type}><i style={{background: colour(type)}} />{txType(t, type)}</span>
        ))}
        {threshold ? <span><i className="dash" />{t('chartThreshold')}</span> : null}
      </figcaption>
    </figure>
  );
}
