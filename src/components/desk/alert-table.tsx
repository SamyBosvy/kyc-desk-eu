import { Fragment, useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';
import { Activity, ArrowRight, BellOff } from 'lucide-react';
import { useI18n, dateLabel } from '@/lib/i18n';
import { tileTone } from './queue';
import { alertPriority, muteState } from '@/lib/alert-priority';
import { bulkCloseAlerts, muteRule } from '@/lib/actions.functions';
import { Avatar, Badge, Sla, shortName } from './primitives';
import { SortHeader } from './sort-header';

type A = { id: string; reference: string; merchant_id: string; rule: string; score: number; status: string; sla_due: string; created_at: string; analyst_name: string | null };
type M = { id: string; legal_name: string; risk: string; created_at: string; facts: unknown };

/** Alert list: priority with its reasons, optional grouping by merchant, bulk close and rule muting. */
export function AlertTable({ demo, rows, merchants, alerts, hits, rules, now, sort, dir, onSort, sorted, grouped }: { demo: boolean; rows: A[]; merchants: M[]; alerts: A[]; hits: { merchant_id: string; disposition: string | null; list_type: string }[]; rules: { code: string; parameters: unknown }[]; now: Date; sort: string; dir: 'asc' | 'desc'; onSort: (col: string, d: 'asc' | 'desc') => void; sorted: (rows: A[]) => A[]; grouped: boolean }) {
  const { t, language } = useI18n();
  const qc = useQueryClient();
  const [picked, setPicked] = useState<string[]>([]);
  const [reason, setReason] = useState('');
  const [days, setDays] = useState(30);
  const prio = useMemo(() => new Map(rows.map((a) => [a.id, alertPriority(a, { merchants, alerts, hits, now })])), [rows, merchants, alerts, hits, now]);
  const list = sort === 'priority' ? [...rows].sort((x, y) => (prio.get(y.id)!.score - prio.get(x.id)!.score) * (dir === 'asc' ? -1 : 1)) : sorted(rows);
  const groups = useMemo(() => {
    if (!grouped) return [{ key: '', items: list }];
    const by = new Map<string, A[]>();
    for (const a of list) by.set(a.merchant_id, [...(by.get(a.merchant_id) ?? []), a]);
    return [...by].map(([key, items]) => ({ key, items })).sort((x, y) => Math.max(...y.items.map((a) => prio.get(a.id)!.score)) - Math.max(...x.items.map((a) => prio.get(a.id)!.score)));
  }, [grouped, list, prio]);
  const openIds = rows.filter((a) => ['open', 'review'].includes(a.status)).map((a) => a.id);
  const toggle = (id: string) => setPicked(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]);
  const close = useServerFn(bulkCloseAlerts);
  const mute = useServerFn(muteRule);
  const done = () => { qc.invalidateQueries({ queryKey: ['desk'] }); toast.success(t('saved')); setPicked([]); setReason(''); };
  const closeM = useMutation({ mutationFn: () => close({ data: { ids: picked, rationale: reason } }), onSuccess: done, onError: () => toast.error(t('bulk_error')) });
  const pickedAlerts = rows.filter((a) => picked.includes(a.id));
  const oneRule = new Set(pickedAlerts.map((a) => a.rule)).size === 1 ? pickedAlerts[0]?.rule : null;
  const muteM = useMutation({ mutationFn: () => mute({ data: { merchant_ids: [...new Set(pickedAlerts.map((a) => a.merchant_id))], rule: oneRule as 'structuring', days, reason } }), onSuccess: done, onError: () => toast.error(t('bulk_error')) });
  const pct = (n: number) => `${n}/100`;
  const row = (a: A) => {
    const m = merchants.find((x) => x.id === a.merchant_id);
    const p = prio.get(a.id)!;
    const muted = muteState(rules, a.merchant_id, a.rule, now);
    const why = p.factors.map((f) => `${f.delta > 0 ? '+' : ''}${f.delta} ${t(f.key)}`).join('\n');
    return (
      <tr key={a.id} className={picked.includes(a.id) ? 'row-picked' : ''}>
        <td className="pick-cell">{openIds.includes(a.id) && <input type="checkbox" aria-label={`${t('bulk_pick')} ${a.reference}`} checked={picked.includes(a.id)} onChange={() => toggle(a.id)} />}</td>
        <td><Link className="merchant-cell" to={demo ? '/monitoring/$id' : '/desk/monitoring/$id'} params={{ id: a.id }}><span className={`merchant-symbol symbol-${tileTone(a.merchant_id)}`}><Activity size={16} /></span><span><strong>{m?.legal_name}</strong><small>{a.reference}{muted && <span className={`badge ${muted.state === 'active' ? '' : 'risk-medium'}`} title={muted.mute.reason}> <BellOff size={11} /> {muted.state === 'active' ? `${t('muted_until')} ${dateLabel(muted.mute.until, language)}` : t('mute_expired')}</span>}</small></span></Link></td>
        <td>{t(a.rule)}</td>
        <td><span className={`badge prio risk-${p.score >= 75 ? 'high' : p.score >= 50 ? 'medium' : 'low'}`} title={`${t('prio_base')} ${Math.round(a.score * 0.7)}\n${why}`}>{pct(p.score)}</span><div className="prio-why">{p.factors.slice(0, 2).map((f) => <small key={f.key} className={f.delta > 0 ? 'up' : 'down'}>{f.delta > 0 ? '▲' : '▼'} {t(f.key)}</small>)}</div></td>
        <td><Badge value={a.status} /></td>
        <td><Sla date={a.sla_due} done={['closed', 'report'].includes(a.status)} /></td>
        <td><span className="analyst-cell"><Avatar name={a.analyst_name ?? ''} />{shortName(a.analyst_name ?? '')}</span></td>
        <td><Link to={demo ? '/monitoring/$id' : '/desk/monitoring/$id'} params={{ id: a.id }} aria-label={`${t('analysis')} ${a.reference}`}><ArrowRight size={14} /></Link></td>
      </tr>
    );
  };
  return (
    <>
      {picked.length > 0 && (
        <div className="bulk-bar">
          <strong>{picked.length} {t('bulk_selected')}</strong>
          <input aria-label={t('bulk_reason')} placeholder={t('bulk_reason')} value={reason} onChange={(e) => setReason(e.target.value)} />
          <button className="button secondary" disabled={!demo && (reason.trim().length < 8 || closeM.isPending)} onClick={() => (demo ? toast.info(t('demoWrite')) : closeM.mutate())}>{t('bulk_close')}</button>
          {oneRule && <><select aria-label={t('mute_days')} value={days} onChange={(e) => setDays(Number(e.target.value))}>{[30, 60, 90].map((d) => <option key={d} value={d}>{d} {t('days')}</option>)}</select>
            <button className="button secondary" disabled={!demo && (reason.trim().length < 8 || muteM.isPending)} onClick={() => (demo ? toast.info(t('demoWrite')) : muteM.mutate())}><BellOff size={14} /> {t('mute_rule')}</button></>}
          <button className="button ghost" onClick={() => setPicked([])}>{t('bulk_clear')}</button>
        </div>
      )}
      <div className="table-scroll"><table className="desk-table">
        <thead><tr>
          <th className="pick-cell"><input type="checkbox" aria-label={t('bulk_all')} checked={openIds.length > 0 && openIds.every((id) => picked.includes(id))} onChange={(e) => setPicked(e.target.checked ? openIds : [])} /></th>
          {['merchant', 'rule', 'priority', 'status', 'deadline', 'analyst'].map((c) => <SortHeader key={c} label={t(c === 'priority' ? 'prio_col' : c)} column={c} sort={sort} dir={dir} onSort={onSort} />)}<th />
        </tr></thead>
        <tbody>{groups.map((g) => (
          <Fragment key={g.key || 'all'}>
            {grouped && <tr className="group-row"><td colSpan={8}><strong>{merchants.find((m) => m.id === g.key)?.legal_name}</strong> · {g.items.length} {t('grp_alerts')}{g.items.length > 1 ? ' · ' + t('grp_case') : ''}</td></tr>}
            {g.items.map(row)}
          </Fragment>
        ))}</tbody>
      </table></div>
    </>
  );
}
