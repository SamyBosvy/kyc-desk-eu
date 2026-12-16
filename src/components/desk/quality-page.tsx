import { useMemo, useState } from 'react';
import { useQuery, useQueryClient, useSuspenseQuery, useMutation } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Link } from '@tanstack/react-router';
import { toast } from 'sonner';
import { ShieldCheck, Gauge, FlaskConical, X, Database } from 'lucide-react';
import { QueryLibrary } from './query-library';
import { deskQuery, txQuery } from '@/lib/desk.queries';
import { useI18n, dateLabel } from '@/lib/i18n';
import { deskNow } from '@/lib/clock';
import { fill } from '@/lib/alert-explain';
import { localText } from '@/lib/demo-fr';
import { DEMO_QA_REVIEWS } from '@/lib/demo-qa';
import { ALERT_CHECKLIST, CASE_CHECKLIST, ERROR_TAGS, backtest, calibration, liveParams, opsMetrics, qaSample, qaStats, ruleChanges, type QaItemResult, type QaReview, type QaTarget, type RuleChange } from '@/lib/quality';
import type { RuleParameters } from '@/lib/monitoring-engine';
import { getMyRole, getQaReviews, saveQaReview, proposeRuleChange, decideRuleChange } from '@/lib/actions.functions';
import { useConfiguration } from './config-summary';
import { ModelCards } from './model-cards';
import { Panel, Empty, Notice, Badge } from './primitives';

type Tab = 'qa' | 'metrics' | 'rules' | 'queries';
const pct = (n: number | null | string, lang: string) => (n === null ? '—' : lang === 'fr' ? `${n}\u202f%` : `${n}%`);

export function QualityPage({ demo = true, tab = 'qa' }: { demo?: boolean; tab?: Tab }) {
  const { t } = useI18n();
  const base = demo ? '/quality' : '/desk/quality';
  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{t('q_eyebrow')}</div><h1>{t('q_title')}</h1><p>{t('q_sub')}</p></div></div>
      <div className="queue-tabs">
        {(['qa', 'metrics', 'rules', 'queries'] as const).map((k) => (
          <Link key={k} to={base} search={{ tab: k }} className={tab === k ? 'active' : ''}>
            {k === 'qa' ? <ShieldCheck size={14} /> : k === 'metrics' ? <Gauge size={14} /> : k === 'rules' ? <FlaskConical size={14} /> : <Database size={14} />} {t('q_tab_' + k)}
          </Link>
        ))}
      </div>
      <div className="mt-6">{tab === 'qa' ? <QaTab demo={demo} /> : tab === 'metrics' ? <MetricsTab demo={demo} /> : tab === 'rules' ? <RulesLab demo={demo} /> : <QueryLibrary demo={demo} />}</div>
    </>
  );
}

function useReviews(demo: boolean) {
  const fn = useServerFn(getQaReviews);
  return useQuery({ queryKey: ['qa-reviews', demo], queryFn: async () => (demo ? DEMO_QA_REVIEWS : ((await fn()) as unknown as QaReview[])), staleTime: 30000 });
}
function useRole(demo: boolean) {
  const fn = useServerFn(getMyRole);
  return useQuery({ queryKey: ['my-role'], queryFn: () => fn(), enabled: !demo, staleTime: 300000 });
}

function QaTab({ demo }: { demo: boolean }) {
  const { t, language } = useI18n();
  const { data } = useSuspenseQuery(deskQuery(demo));
  const reviews = useReviews(demo).data ?? [];
  const now = deskNow(demo);
  const [seed, setSeed] = useState(now.toISOString().slice(0, 7));
  const [rate, setRate] = useState(10);
  const sample = useMemo(() => qaSample(data.merchants as never, data.alerts as never, data.decisions as never, seed, rate / 100), [data, seed, rate]);
  const [open, setOpen] = useState<QaTarget | null>(null);
  const analystOf = (r: QaReview) => (r.target_type === 'case' ? data.merchants.find((m) => m.id === r.target_id)?.analyst_name : data.alerts.find((a) => a.id === r.target_id)?.analyst_name) ?? '—';
  const stats = qaStats(reviews, analystOf);
  const pairs = useMemo(() => {
    const by = new Map<string, QaReview[]>();
    for (const r of reviews) by.set(r.target_id, [...(by.get(r.target_id) ?? []), r]);
    return [...by.values()].filter((v) => v.length >= 2 && v[0]!.reviewer !== v[1]!.reviewer).map((v) => ({ a: v[0]!, b: v[1]!, score: calibration(v[0]!, v[1]!) }));
  }, [reviews]);
  const refOf = (r: QaReview) => (r.target_type === 'case' ? data.merchants.find((m) => m.id === r.target_id)?.reference : data.alerts.find((a) => a.id === r.target_id)?.reference) ?? '';
  return (
    <div className="detail-grid">
      <div className="full-width">
        <Panel title={t('q_sample')} subtitle={fill(t('q_sample_sub'), { n: String(sample.length) })} action={
          <div className="flex-actions">
            <label className="inline-field">{t('q_period')}<input type="month" value={seed} onChange={(e) => setSeed(e.target.value)} /></label>
            <label className="inline-field">{t('q_rate')}<select value={rate} onChange={(e) => setRate(Number(e.target.value))}>{[5, 10, 20].map((r) => <option key={r} value={r}>{pct(r, language)}</option>)}</select></label>
          </div>}>
          {sample.length === 0 ? <Empty text={t('em_qa')} /> : (
            <div className="table-scroll"><table className="desk-table"><thead><tr>{['q_file', 'q_kind', 'analyst', 'q_closed', 'q_why', 'q_status', ''].map((k) => <th key={k}>{k ? t(k) : ''}</th>)}</tr></thead>
              <tbody>{sample.map((s) => {
                const done = reviews.filter((r) => r.target_id === s.id);
                return (
                  <tr key={s.type + s.id}>
                    <td><Link to={s.type === 'case' ? (demo ? '/cases/$id' : '/desk/cases/$id') : (demo ? '/monitoring/$id' : '/desk/monitoring/$id')} params={{ id: s.id }}><strong>{s.reference}</strong></Link><br /><small className="muted">{s.label}</small></td>
                    <td>{t(s.type === 'case' ? 'q_case' : 'q_alert')}</td>
                    <td>{s.analyst}</td>
                    <td>{dateLabel(s.closedAt, language)}</td>
                    <td><span className={`badge ${s.reason === 'random' ? '' : 'risk-medium'}`}>{t('q_reason_' + s.reason)}</span></td>
                    <td>{done.length ? done.map((r, i) => <span key={i} className={`badge ${r.result === 'pass' ? 'risk-low' : 'risk-high'}`}>{t('q_' + r.result)}{r.reopened ? ' · ' + t('q_reopened') : ''}</span>) : <span className="muted">{t('q_todo')}</span>}</td>
                    <td><button className="button secondary" onClick={() => setOpen(s)}>{t(done.length ? 'q_add_review' : 'q_review')}</button></td>
                  </tr>
                );
              })}</tbody></table></div>
          )}
        </Panel>
      </div>
      <Panel title={t('q_pass_rate')} subtitle={fill(t('q_reviews_n'), { n: String(reviews.length) })}>
        <p className="metric-value">{pct(stats.passRate, language)}</p>
        <div className="settings-note">{stats.byAnalyst.map((a) => <p key={a.analyst}><strong>{a.analyst}</strong> · {a.pass}/{a.total} · {pct(a.rate, language)}</p>)}</div>
      </Panel>
      <Panel title={t('q_errors')} subtitle={t('q_errors_sub')}>
        {stats.errors.length === 0 ? <Empty text={t('em_qa_errors')} /> : <div className="settings-note">{stats.errors.map(([e, n]) => <p key={e}>{t(e)} · <strong>{n}</strong></p>)}</div>}
      </Panel>
      <div className="full-width">
        <Panel title={t('q_calibration')} subtitle={t('q_calibration_sub')}>
          {pairs.length === 0 ? <Empty text={t('em_calibration')} /> : pairs.map((p) => (
            <div key={p.a.target_id} className="rule-row">
              <h3>{refOf(p.a)} · {p.a.reviewer} / {p.b.reviewer} · <span className={`badge ${p.score >= 90 ? 'risk-low' : 'risk-medium'}`}>{fill(t('q_agree'), { n: String(p.score) })}</span></h3>
              <p className="muted">{Object.keys({ ...p.a.items, ...p.b.items }).filter((k) => p.a.items[k] !== p.b.items[k]).map((k) => `${t(k)}: ${t('q_' + (p.a.items[k] ?? 'na'))} ≠ ${t('q_' + (p.b.items[k] ?? 'na'))}`).join(' · ')}</p>
            </div>
          ))}
        </Panel>
      </div>
      <div className="full-width">
        <Panel title={t('q_log')}>
          {reviews.length === 0 ? <Empty text={t('em_qa_log')} /> : <div className="timeline">{reviews.map((r, i) => (
            <div className="timeline-event" key={i}><div><h3>{refOf(r)} · {r.reviewer} · <span className={`badge ${r.result === 'pass' ? 'risk-low' : 'risk-high'}`}>{t('q_' + r.result)}</span></h3>
              {Object.entries(r.comments).filter(([, v]) => v).map(([k, v]) => <p key={k}><strong>{t(k)}</strong> — {localText(v, language)}</p>)}
              <time>{dateLabel(r.at, language)}</time></div></div>
          ))}</div>}
        </Panel>
      </div>
      {open && <QaDialog demo={demo} target={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function QaDialog({ demo, target, onClose }: { demo: boolean; target: QaTarget; onClose: () => void }) {
  const { t } = useI18n();
  const qc = useQueryClient();
  const items = target.type === 'case' ? CASE_CHECKLIST : ALERT_CHECKLIST;
  const [result, setResult] = useState<Record<string, QaItemResult>>(Object.fromEntries(items.map((k) => [k, 'pass'])));
  const [comments, setComments] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<string[]>([]);
  const [reopen, setReopen] = useState(false);
  const save = useServerFn(saveQaReview);
  const m = useMutation({ mutationFn: () => save({ data: { target_type: target.type, target_id: target.id, items: result, comments, errors, reopened: reopen } }), onSuccess: (r) => { qc.invalidateQueries({ queryKey: ['qa-reviews'] }); qc.invalidateQueries({ queryKey: ['desk'] }); toast.success(r?.rework ? fill(t('q_rework_opened'), { ref: r.rework }) : t('saved')); onClose(); }, onError: (e) => { const msg = (e as Error).message; toast.error(t(msg.includes('FOUR_EYES') ? 'q_own_work' : msg.includes('APPROVER') ? 'q_reviewer_only' : msg.includes('RATIONALE') ? 'q_comment_needed' : 'error')); } });
  const failing = Object.values(result).includes('fail');
  const missing = items.some((k) => result[k] === 'fail' && (comments[k] ?? '').trim().length < 8);
  return (
    <div className="modal-backdrop">
      <section role="dialog" aria-modal="true" aria-label={fill(t('q_dialog'), { ref: target.reference })} className="modal modal-wide">
        <div className="modal-title"><h2>{fill(t('q_dialog'), { ref: target.reference })}</h2><button className="icon-button" aria-label={t('close')} onClick={onClose}><X size={20} /></button></div>
        <div className="modal-scroll">
        <p className="muted">{target.label} · {target.analyst} · {t('q_reason_' + target.reason)}</p>
        {items.map((k) => (
          <div key={k} className="qa-item">
            <span>{t(k)}</span>
            <div className="segmented">{(['pass', 'fail', 'na'] as const).map((v) => <button key={v} className={result[k] === v ? 'on' : ''} onClick={() => setResult({ ...result, [k]: v })}>{t('q_' + v)}</button>)}</div>
            {result[k] === 'fail' && <textarea aria-label={t('q_comment')} placeholder={t('q_comment')} value={comments[k] ?? ''} onChange={(e) => setComments({ ...comments, [k]: e.target.value })} />}
          </div>
        ))}
        {failing && <>
          <p className="fact-label mt-4">{t('q_errors')}</p>
          <div className="chips">{ERROR_TAGS.map((e) => <button key={e} className={`chip-link ${errors.includes(e) ? 'on' : ''}`} onClick={() => setErrors(errors.includes(e) ? errors.filter((x) => x !== e) : [...errors, e])}>{t(e)}</button>)}</div>
          <label className="check-line mt-4"><input type="checkbox" checked={reopen} onChange={(e) => setReopen(e.target.checked)} /> {t('q_reopen')}</label>
        </>}
        <div className="flex-actions mt-6">
          <span className={`badge ${failing ? 'risk-high' : 'risk-low'}`}>{t('q_' + (failing ? 'fail' : 'pass'))}</span>
          <button className="button primary" disabled={!demo && (missing || m.isPending)} onClick={() => (demo ? toast.info(t('demoWrite')) : m.mutate())}>{t('q_submit')}</button>
        </div>
        </div>
      </section>
    </div>
  );
}

function MetricsTab({ demo }: { demo: boolean }) {
  const { t, language } = useI18n();
  const { data } = useSuspenseQuery(deskQuery(demo));
  const reviews = useReviews(demo).data ?? [];
  const m = opsMetrics({ merchants: data.merchants as never, alerts: data.alerts as never, decisions: data.decisions as never, reports: data.reports as never, memos: data.memos as never, reviews }, deskNow(demo));
  const max = Math.max(1, ...m.ageBuckets.map((b) => b.n));
  const cards = [
    ['mi_ttd', `${m.timeToDisposition} ${t('days')}`, 'mi_ttd_f'], ['mi_sla', pct(m.slaBreachRate, language), 'mi_sla_f'], ['mi_override', pct(m.overrideRate, language), 'mi_override_f'],
    ['mi_ai', pct(m.aiAcceptance, language), 'mi_ai_f'], ['mi_qa', pct(m.qaPassRate, language), 'mi_qa_f'],
  ];
  return (
    <div className="detail-grid">
      <div className="full-width"><div className="metric-grid">{cards.map(([k, v, f]) => <div key={k} className="metric-card"><p className="fact-label">{t(k!)}</p><p className="metric-value">{v}</p><small className="muted formula">{t(f!)}</small></div>)}</div></div>
      <Panel title={t('mi_backlog')} subtitle={t('mi_backlog_sub')}>
        <div className="bar-list">{m.ageBuckets.map((b) => <div key={b.key} className="bar-row"><span>{t(b.key)}</span><i style={{ width: `${(b.n / max) * 100}%` }} /><strong>{b.n}</strong></div>)}</div>
      </Panel>
      <Panel title={t('mi_analysts')} subtitle={t('mi_analysts_sub')}>
        <table className="desk-table"><thead><tr><th>{t('analyst')}</th><th>{t('mi_closed')}</th><th>{t('mi_per_day')}</th><th>{t('mi_avg')}</th></tr></thead>
          <tbody>{m.analysts.map((a) => <tr key={a.name}><td>{a.name}</td><td>{a.closed}</td><td>{a.perDay}</td><td>{a.avgDays}</td></tr>)}</tbody></table>
      </Panel>
      <div className="full-width">
        <Panel title={t('mi_rules')} subtitle={t('mi_rules_sub')}>
          <table className="desk-table"><thead><tr><th>{t('rule')}</th><th>{t('mi_alerts')}</th><th>{t('mi_escalation')}</th><th>{t('mi_report')}</th></tr></thead>
            <tbody>{m.rules.map((r) => <tr key={r.rule}><td>{t(r.rule)}</td><td>{r.alerts}</td><td>{pct(r.escalation, language)}</td><td>{pct(r.report, language)}</td></tr>)}</tbody></table>
          <p className="muted mt-4">{t('mi_rules_note')}</p>
        </Panel>
      </div>
    </div>
  );
}

const FIELDS: Record<string, (keyof RuleParameters)[]> = { structuring: ['threshold', 'count', 'days'], rapid: ['payout_ratio', 'hours', 'count', 'days'], mule: ['cards', 'countries', 'merchant_age_days'], spike: ['multiple'], refund: ['rate'] };

const DEMO_CHANGES: Record<string, RuleChange[]> = {
  structuring: [{ at: '2026-10-02T09:00:00Z', by: 'Mila Varenne', from: { threshold: 10000, count: 4, days: 7 }, to: { threshold: 10000, count: 5, days: 7 }, reason: 'Backtest: count 4 fired on 9 merchants with no escalation; count 5 keeps both known cases. / Test rétrospectif : le seuil 4 alertait 9 commerçants sans transmission ; 5 garde les deux cas connus.', status: 'approved', approver: 'Inès Quarel', decided_at: '2026-10-03T14:00:00Z' }],
  mule: [{ at: '2026-11-20T10:00:00Z', by: 'Elias Montrel', from: { cards: 20, countries: 5, merchant_age_days: 90 }, to: { cards: 18, countries: 5, merchant_age_days: 90 }, reason: 'Run 18 cards in shadow for a month after Ormeclair and Fernquay. / Tester 18 cartes en mode fantôme pendant un mois après Ormeclair et Fernquay.', status: 'approved', approver: 'Inès Quarel', decided_at: '2026-11-21T09:00:00Z', shadow: true }],
};

function RulesLab({ demo }: { demo: boolean }) {
  const { t, language } = useI18n();
  const qc = useQueryClient();
  const { data } = useSuspenseQuery(deskQuery(demo));
  const tx = useQuery(txQuery(demo));
  const config = useConfiguration(demo);
  const role = useRole(demo).data;
  const rules = (config.data?.rules ?? []) as { id: string; code: string; enabled: boolean; parameters: unknown }[];
  const [code, setCode] = useState('structuring');
  const rule = rules.find((r) => r.code === code);
  const live = liveParams(rule?.parameters);
  const [draft, setDraft] = useState<RuleParameters>({});
  const params = { ...live, ...draft };
  const [ran, setRan] = useState<{ live: ReturnType<typeof backtest>; test: ReturnType<typeof backtest> } | null>(null);
  const [reason, setReason] = useState('');
  const [shadow, setShadow] = useState(false);
  const changes = demo ? DEMO_CHANGES[code] ?? [] : ruleChanges(rule?.parameters);
  const shadowParams = (rule?.parameters as Record<string, unknown> | undefined)?.['_shadow'] as RuleParameters | undefined ?? (demo ? changes.find((c) => c.shadow && c.status === 'approved')?.to : undefined);
  const now = deskNow(demo);
  const run = () => setRan({ live: backtest(tx.data ?? [], data.merchants, data.alerts as never, code, live, now), test: backtest(tx.data ?? [], data.merchants, data.alerts as never, code, params, now) });
  const shadowRun = useMemo(() => (shadowParams && tx.data ? backtest(tx.data, data.merchants, data.alerts as never, code, shadowParams, now) : null), [shadowParams, tx.data, data, code]);
  const propose = useServerFn(proposeRuleChange);
  const decide = useServerFn(decideRuleChange);
  const done = () => { qc.invalidateQueries({ queryKey: ['configuration'] }); toast.success(t('saved')); setDraft({}); setReason(''); setRan(null); };
  const err = (e: unknown) => toast.error(t((e as Error).message.includes('FOUR_EYES') ? 'q_own_change' : (e as Error).message.includes('PENDING') ? 'rl_pending' : 'q_not_allowed'));
  const pm = useMutation({ mutationFn: () => propose({ data: { id: rule!.id, to: params as Record<string, number>, reason, shadow } }), onSuccess: done, onError: err });
  const dm = useMutation({ mutationFn: (approve: boolean) => decide({ data: { id: rule!.id, approve, comment: reason.trim() } }), onSuccess: done, onError: err });
  const pending = changes.find((c) => c.status === 'proposed');
  const Result = ({ r, title }: { r: ReturnType<typeof backtest>; title: string }) => (
    <div className="metric-card"><p className="fact-label">{title}</p>
      <p><strong>{r.fired}</strong> {t('rl_fired')} · {t('rl_recall')} <strong>{pct(r.recall, language)}</strong> ({r.caught}/{r.knownBad}) · {t('rl_productivity')} <strong>{pct(r.productivity, language)}</strong></p>
      {r.missed.length > 0 && <p className="risk-high-text">{t('rl_missed')}: {r.missed.join(', ')}</p>}
      {r.falsePositives.length > 0 && <p className="muted">{t('rl_fp')}: {r.falsePositives.join(', ')}</p>}
      <p className="muted">{t('rl_below')}: {r.belowLine.length ? r.belowLine.join(', ') : '—'}</p>
    </div>
  );
  return (
    <div className="detail-grid">
      <div className="full-width">
        <Panel title={t('rlab_title')} subtitle={t('rlab_sub')}>
          <div className="whatif-form">
            <label>{t('rule')}<select value={code} onChange={(e) => { setCode(e.target.value); setDraft({}); setRan(null); }}>{Object.keys(FIELDS).map((c) => <option key={c} value={c}>{t(c)}</option>)}</select></label>
            {(FIELDS[code] ?? []).map((k) => (
              <label key={k}>{t('wi_' + k)}<input type="number" min={0} value={Number(params[k] ?? 0)} onChange={(e) => { setDraft({ ...draft, [k]: Number(e.target.value) }); setRan(null); }} /><small className="muted">{fill(t('wi_live'), { v: String(live[k] ?? '—') })}</small></label>
            ))}
            <button className="button primary" disabled={!tx.data} onClick={run}>{t('rl_run')}</button>
          </div>
          {!tx.data && <p className="muted">{t('loading')}</p>}
          {ran && <div className="metric-grid mt-4"><Result r={ran.live} title={t('rl_live')} /><Result r={ran.test} title={t('rl_test')} /></div>}
          <p className="muted mt-4">{t('rlab_note')}</p>
        </Panel>
      </div>
      <Panel title={t('rl_shadow')} subtitle={t('rl_shadow_sub')}>
        {shadowParams && shadowRun ? <><p>{Object.entries(shadowParams).map(([k, v]) => `${t('wi_' + k)} ${v}`).join(' · ')}</p><p><strong>{shadowRun.fired}</strong> {t('rl_fired')} · {t('rl_recall')} {pct(shadowRun.recall, language)}</p><p className="muted">{t('rl_flagged')}: {shadowRun.flagged.join(', ') || '—'}</p></> : <Empty text={t('em_shadow')} />}
      </Panel>
      <Panel title={t('rl_propose')} subtitle={t('rl_propose_sub')}>
        {pending ? (
          <div className="settings-note">
            <p><strong>{pending.by}</strong> · {dateLabel(pending.at, language)}</p>
            <p>{Object.entries(pending.to).filter(([k, v]) => String((pending.from as Record<string, unknown>)[k]) !== String(v)).map(([k, v]) => `${t('wi_' + k)} ${String((pending.from as Record<string, unknown>)[k])} → ${String(v)}`).join(' · ')}{pending.shadow ? ' · ' + t('rl_shadow_mode') : ''}</p>
            <p>{localText(pending.reason, language)}</p>
            {!demo && role && ['owner', 'reviewer'].includes(role.role) && (pending as { by_id?: string }).by_id !== role.id && <><textarea aria-label={t('reason')} placeholder={t('rl_decide_reason')} value={reason} onChange={(e) => setReason(e.target.value)} /><div className="flex-actions"><button className="button primary" disabled={dm.isPending || reason.trim().length < 8} onClick={() => dm.mutate(true)}>{t('approve')}</button><button className="button secondary" disabled={dm.isPending || reason.trim().length < 8} onClick={() => dm.mutate(false)}>{t('rl_reject')}</button></div></>}{!demo && role && (pending as { by_id?: string }).by_id === role.id && <p className="muted">{t('q_own_change')}</p>}
          </div>
        ) : (
          <div className="memo-sections">
            <p className="muted">{Object.keys(draft).length ? Object.entries(draft).map(([k, v]) => `${t('wi_' + k)} ${String(live[k as keyof RuleParameters])} → ${v}`).join(' · ') : t('rl_no_draft')}</p>
            <textarea aria-label={t('reason')} placeholder={t('rl_reason')} value={reason} onChange={(e) => setReason(e.target.value)} />
            <label className="check-line"><input type="checkbox" checked={shadow} onChange={(e) => setShadow(e.target.checked)} /> {t('rl_shadow_mode')}</label>
            <button className="button primary" disabled={!demo && (!Object.keys(draft).length || reason.trim().length < 8 || !ran || pm.isPending)} onClick={() => (demo ? toast.info(t('demoWrite')) : pm.mutate())}>{t('rl_submit')}</button>
            {!ran && Object.keys(draft).length > 0 && <small className="muted">{t('rl_run_first')}</small>}
          </div>
        )}
      </Panel>
      <div className="full-width">
        <Panel title={t('rl_log')}>
          {changes.length === 0 ? <Empty text={t('em_rule_log')} /> : <div className="timeline">{[...changes].reverse().map((c, i) => (
            <div key={i} className="timeline-event"><div>
              <h3>{t(code)} · {c.by}{c.approver ? ` → ${c.approver}` : ''} · <Badge value={c.status === 'approved' ? 'validated' : c.status === 'rejected' ? 'returned' : 'submitted'} label={t('rl_' + c.status)} />{c.shadow ? <span className="badge"> {t('rl_shadow_mode')}</span> : null}</h3>
              <p>{Object.entries(c.to).filter(([k, v]) => String((c.from as Record<string, unknown>)[k]) !== String(v)).map(([k, v]) => `${t('wi_' + k)} ${String((c.from as Record<string, unknown>)[k])} → ${String(v)}`).join(' · ')}</p>
              <p className="muted">{localText(c.reason, language)}</p>
              <time>{dateLabel(c.at, language)}{c.decided_at ? ' · ' + dateLabel(c.decided_at, language) : ''}</time>
            </div></div>
          ))}</div>}
          {demo && <Notice>{t('rl_demo_note')}</Notice>}
        </Panel>
      </div>
      <div className="full-width"><ModelCards demo={demo} /></div>
    </div>
  );
}
