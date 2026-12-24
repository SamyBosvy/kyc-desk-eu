import { Link, useNavigate } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';
import { RefreshCw, History } from 'lucide-react';
import { useClientQuery } from '@/lib/use-client-query';
import { useI18n, currency } from '@/lib/i18n';
import { caseQuery, deskQuery } from '@/lib/desk.queries';
import { openReviews } from '@/lib/trends';
import { startPeriodicReview } from '@/lib/actions.functions';
import { reviewChanges } from '@/lib/periodic-review';
import { fill } from '@/lib/alert-explain';
import { Panel } from './primitives';

/** On a live relationship: open its periodic review as a new case. */
export function StartReviewButton({ id, demo }: { id: string; demo: boolean }) {
  const { t } = useI18n();
  const desk = useClientQuery(deskQuery(demo));
  const open = desk.data ? openReviews(desk.data.merchants as { id: string; reference: string; status: string; sla_due?: string; facts?: unknown }[]).get(id) : undefined;
  const navigate = useNavigate();
  const start = useServerFn(startPeriodicReview);
  const mutation = useMutation({ mutationFn: start, onSuccess: (r) => navigate({ to: '/desk/cases/$id', params: { id: r.id }, search: { tab: 'summary' } }), onError: () => toast.error(t('error')) });
  if (open) return <Link className="button secondary" to={demo ? '/cases/$id' : '/desk/cases/$id'} params={{ id: open.id }} search={{ tab: 'summary' }}><RefreshCw size={14} /> {fill(t('pr_inProgress'), { ref: open.reference })}</Link>;
  return (
    <button className="button secondary" disabled={mutation.isPending} onClick={() => (demo ? toast.info(t('demoWrite')) : mutation.mutate({ data: { id } }))}>
      <RefreshCw size={14} /> {t('pr_start')}
    </button>
  );
}

/** On a periodic review: the previous decision and what has changed since. */
export function PreviousReview({ facts, merchant, people, demo }: { facts: Record<string, unknown>; merchant: { risk: string; expected_volume: number | string }; people: { full_name: string; roles?: string[] | null; pep?: string | null }[]; demo: boolean }) {
  const { t, language } = useI18n();
  const prevId = typeof facts['previous_case_id'] === 'string' ? (facts['previous_case_id'] as string) : null;
  const prev = useClientQuery({ ...caseQuery(prevId ?? '', demo), enabled: !!prevId });
  if (!prevId) return null;
  const changes = reviewChanges({ risk: facts['previous_risk'] as string | undefined, volume: facts['previous_volume'] as number | undefined }, merchant, prev.data ? (prev.data.persons as { full_name: string; pep?: string | null }[]) : null, people);
  const value = (k: string, v: string) => (k === 'from' || k === 'to') && /^\d+$/.test(v) ? currency(Number(v), language) : /^(low|medium|high)$/.test(v) ? t(v) : v;
  return (
    <div className="pr-wrap"><Panel title={t('pr_title')} action={<History size={15} className="muted" />}>
      <div className="panel-pad"><p className="muted">{fill(t('pr_since'), { ref: String(facts['previous_reference'] ?? '') })} <Link to={demo ? '/cases/$id' : '/desk/cases/$id'} params={{ id: prevId }} search={{ tab: 'summary' }}>{t('pr_open')}</Link></p>
      {changes.length === 0 ? <p>{t('pr_noChange')}</p> : (
        <ul className="pr-changes">{changes.map((c, i) => <li key={i}>{fill(t(c.key), Object.fromEntries(Object.entries(c.vars ?? {}).map(([k, v]) => [k, value(k, v)])))}</li>)}</ul>
      )}
      </div>
    </Panel></div>
  );
}
