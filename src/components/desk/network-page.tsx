import { Link } from '@tanstack/react-router';
import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { CreditCard, Users, Info } from 'lucide-react';
import { useI18n, currency, dateLabel } from '@/lib/i18n';
import { deskQuery, txQuery } from '@/lib/desk.queries';
import { sharedCards, sharedPeople } from '@/lib/tx-tools';
import { fill } from '@/lib/alert-explain';
import { Panel, Empty, Notice } from './primitives';

/** Links between merchants: cards paying at several merchants and the same person on several cases. */
export function NetworkPage({ demo = true }: { demo?: boolean }) {
  const { t, language } = useI18n();
  const { data } = useSuspenseQuery(deskQuery(demo));
  const tx = useQuery(txQuery(demo));
  const cards = sharedCards(tx.data ?? []);
  const people = sharedPeople(data.persons);
  const name = (id: string) => data.merchants.find((m) => m.id === id);
  const caseLink = (id: string) => {
    const m = name(id);
    return m ? <Link key={id} to={demo ? '/cases/$id' : '/desk/cases/$id'} params={{ id }} search={{ tab: 'monitoring' }} className="chip-link">{m.legal_name} <small>{m.reference}</small></Link> : null;
  };
  const nodes = [...new Set([...cards.flatMap((c) => c.merchants.map((m) => m.merchantId)), ...people.flatMap((p) => p.entries.map((e) => e.merchant_id))])];
  const links = [...cards.map((c) => ({ id: c.card, kind: 'card' as const, ms: c.merchants.map((m) => m.merchantId) })), ...people.map((p) => ({ id: p.name, kind: 'person' as const, ms: [...new Set(p.entries.map((e) => e.merchant_id))] }))];
  const H = Math.max(nodes.length, links.length) * 44 + 20;
  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{t('monitoring')}</div><h1>{t('net_title')}</h1><p>{t('net_sub')}</p></div></div>
      <Notice><Info size={14} />{t('net_explain')}</Notice>
      {links.length > 0 && (
        <Panel title={t('net_map')}>
          <svg className="network-map" viewBox={`0 0 760 ${H}`} role="img" aria-label={t('net_map')}>
            {links.map((l, i) =>
              l.ms.map((mId) => {
                const j = nodes.indexOf(mId);
                return <path key={l.id + mId} d={`M 520 ${30 + i * 44} C 400 ${30 + i * 44}, 340 ${30 + j * 44}, 230 ${30 + j * 44}`} className={`net-edge ${l.kind}`} />;
              }),
            )}
            {nodes.map((id, j) => (
              <g key={id} transform={`translate(20 ${16 + j * 44})`}>
                <rect width="210" height="28" rx="7" className="net-node merchant" />
                <text x="10" y="18">{(name(id)?.legal_name ?? '').slice(0, 26)}</text>
              </g>
            ))}
            {links.map((l, i) => (
              <g key={l.id} transform={`translate(520 ${16 + i * 44})`}>
                <rect width="220" height="28" rx="14" className={`net-node ${l.kind}`} />
                <text x="12" y="18">{(l.kind === 'card' ? '💳 ' : '👤 ') + l.id.slice(0, 24)}</text>
              </g>
            ))}
          </svg>
        </Panel>
      )}
      <Panel title={t('net_cards')} subtitle={tx.isLoading ? t('loading') : String(cards.length)}>
        {cards.length === 0 && !tx.isLoading && <Empty />}
        <div className="net-list">
          {cards.map((c) => (
            <div key={c.card} className="net-row">
              <CreditCard size={15} />
              <div>
                <strong className="mono">{c.card}</strong>
                <small>{fill(t('net_cardLine'), { n: c.merchants.length, tx: c.count, amount: currency(Math.round(c.amount), language) })}</small>
                <div className="chips">{c.merchants.map((m) => caseLink(m.merchantId))}</div>
              </div>
            </div>
          ))}
        </div>
      </Panel>
      <Panel title={t('net_people')} subtitle={String(people.length)}>
        {people.length === 0 && <Empty />}
        <div className="net-list">
          {people.map((p) => (
            <div key={p.name + p.dob} className="net-row">
              <Users size={15} />
              <div>
                <strong>{p.name}</strong>
                <small>{p.dob ? dateLabel(p.dob, language) : '—'} · {fill(t('net_personLine'), { n: new Set(p.entries.map((e) => e.merchant_id)).size })}</small>
                <div className="chips">{p.entries.map((e) => <span key={e.id}>{caseLink(e.merchant_id)}<em>{(e.roles ?? []).map((r) => t(r)).join(', ')}</em></span>)}</div>
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </>
  );
}
