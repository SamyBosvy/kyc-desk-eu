import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { CreditCard, Users } from 'lucide-react';
import { useI18n, currency, dateLabel } from '@/lib/i18n';
import { deskQuery, txQuery } from '@/lib/desk.queries';
import { sharedCards, sharedPeople } from '@/lib/tx-tools';
import { fill } from '@/lib/alert-explain';
import { Panel, Empty, Notice } from './primitives';
import { useStartTour } from './tour';

/** Links between merchants: cards paying at several merchants and the same person on several cases. */
export function NetworkPage({ demo = true }: { demo?: boolean }) {
  const { t, language } = useI18n();
  const { data } = useSuspenseQuery(deskQuery(demo));
  const [focus, setFocus] = useState<string | null>(null);
  const startStory = useStartTour('story');
  const tx = useQuery(txQuery(demo));
  const cards = sharedCards(tx.data ?? []);
  const company = (id: string) => { const m = data.merchants.find((x) => x.id === id); return m ? `${m.registration_number || m.legal_name}`.toLowerCase() : id; };
  const people = sharedPeople([...data.persons].sort((a, b) => (data.merchants.find((m) => m.id === a.merchant_id)?.reference ?? '').localeCompare(data.merchants.find((m) => m.id === b.merchant_id)?.reference ?? '')), company);
  const name = (id: string) => data.merchants.find((m) => m.id === id);
  const caseLink = (id: string) => {
    const m = name(id);
    return m ? <Link key={id} to={demo ? '/cases/$id' : '/desk/cases/$id'} params={{ id }} search={{ tab: 'monitoring' }} className="chip-link">{m.legal_name} <small>{m.reference}</small></Link> : null;
  };
  const nodes = [...new Set([...cards.flatMap((c) => c.merchants.map((m) => m.merchantId)), ...people.flatMap((p) => p.entries.map((e) => e.merchant_id))])];
  const links = [...cards.map((c) => ({ id: c.card, kind: 'card' as const, ms: c.merchants.map((m) => m.merchantId) })), ...people.map((p) => ({ id: p.name, kind: 'person' as const, ms: [...new Set(p.entries.map((e) => e.merchant_id))] }))];
  const H = Math.max(nodes.length, links.length) * 44 + 20;
  const offL = ((Math.max(nodes.length, links.length) - nodes.length) * 44) / 2;
  const offR = ((Math.max(nodes.length, links.length) - links.length) * 44) / 2;
  const cardLabel = (id: string) => `${t('net_card')} ••••${id.slice(-4)}`;
  const touches = (l: (typeof links)[number]) => focus === null || l.id === focus || l.ms.includes(focus);
  const lit = (id: string) => focus === null || id === focus || links.some((l) => (l.id === focus && l.ms.includes(id)) || (l.ms.includes(focus) && (l.id === id || l.ms.includes(id))));
  const pick = (id: string) => setFocus((f) => (f === id ? null : id));
  const focused = focus ? name(focus) : undefined;
  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{t('monitoring')}</div><h1>{t('net_title')}</h1><p>{t('net_sub')}</p></div>{demo && <button className="button secondary" onClick={startStory}>{t('aboutStory')}</button>}</div>
      <Notice>{t('net_explain')}</Notice>
      {links.length > 0 && (
        <Panel title={t('net_map')} subtitle={t('net_mapHint')} action={focus ? <button className="button ghost small" onClick={() => setFocus(null)}>{t('net_clear')}</button> : undefined}>
          <svg className={`network-map ${focus ? 'focused' : ''}`} viewBox={`0 0 760 ${H}`} role="img" aria-label={t('net_map')}>
            {links.map((l, i) =>
              l.ms.map((mId) => {
                const j = nodes.indexOf(mId);
                const y1 = 30 + offR + i * 44, y2 = 30 + offL + j * 44;
                return <path key={l.id + mId} d={`M 520 ${y1} C 400 ${y1}, 340 ${y2}, 230 ${y2}`} className={`net-edge ${l.kind} ${touches(l) && (focus === null || l.id === focus || mId === focus || l.ms.includes(focus)) ? 'on' : 'off'}`} />;
              }),
            )}
            {nodes.map((id, j) => (
              <g key={id} transform={`translate(20 ${16 + offL + j * 44})`} className={`net-g ${lit(id) ? 'on' : 'off'} ${focus === id ? 'picked' : ''}`} onClick={() => pick(id)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(id); } }} aria-pressed={focus === id}>
                <title>{name(id)?.legal_name} · {name(id)?.reference}</title>
                <rect width="210" height="28" rx="7" className={`net-node merchant risk-${name(id)?.risk ?? 'low'}`} />
                <circle cx="14" cy="14" r="4" className={`net-dot risk-${name(id)?.risk ?? 'low'}`} />
                <text x="26" y="18">{(name(id)?.legal_name ?? '').slice(0, 24)}</text>
              </g>
            ))}
            {links.map((l, i) => (
              <g key={l.id} transform={`translate(520 ${16 + offR + i * 44})`} className={`net-g ${lit(l.id) ? 'on' : 'off'} ${focus === l.id ? 'picked' : ''}`} onClick={() => pick(l.id)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(l.id); } }} aria-pressed={focus === l.id}>
                <title>{l.kind === 'card' ? l.id : l.id}</title>
                <rect width="220" height="28" rx="14" className={`net-node ${l.kind}`} />
                <text x="12" y="18">{(l.kind === 'card' ? '💳 ' + cardLabel(l.id) : '👤 ' + l.id.slice(0, 24)) + ` · ${l.ms.length}`}</text>
              </g>
            ))}
          </svg>
          {focused && <div className="net-focus"><strong>{focused.legal_name}</strong> <small className="muted">{focused.reference} · {t(focused.risk)}</small> <Link className="button secondary small" to={demo ? '/cases/$id' : '/desk/cases/$id'} params={{ id: focused.id }} search={{ tab: 'monitoring' }}>{t('net_openCase')}</Link></div>}
        </Panel>
      )}
      <Panel title={t('net_cards')} subtitle={tx.isLoading ? t('loading') : String(cards.length)}>
        {cards.length === 0 && !tx.isLoading && <Empty text={t('em_netCards')} />}
        <div className="net-list">
          {cards.map((c) => (
            <div key={c.card} className="net-row">
              <CreditCard size={15} />
              <div>
                <strong>{cardLabel(c.card)} <small className="mono muted">{c.card}</small></strong>
                <small>{fill(t('net_cardLine'), { n: c.merchants.length, tx: c.count, amount: currency(Math.round(c.amount), language) })}</small>
                <div className="chips">{c.merchants.map((m) => caseLink(m.merchantId))}</div>
              </div>
            </div>
          ))}
        </div>
      </Panel>
      <Panel title={t('net_people')} subtitle={String(people.length)}>
        {people.length === 0 && <Empty text={t('em_netPeople')} />}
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
