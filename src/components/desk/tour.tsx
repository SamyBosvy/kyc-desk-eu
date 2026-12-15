import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Compass, X, ArrowRight, ArrowLeft } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

const KEY = 'kyc-desk-tour-step';
const EVENT = 'kyc-desk-tour';

type Step = { to: string; params: Record<string, string>; search: Record<string, string> };
export const TOUR_STEPS: Step[] = [
  { to: '/', params: {}, search: {} },
  { to: '/cases/$id', params: { id: '10000000-0000-4000-8000-000000000014' }, search: { tab: 'screening' } },
  { to: '/cases/$id', params: { id: '10000000-0000-4000-8000-000000000016' }, search: { tab: 'ownership' } },
  { to: '/monitoring/$id', params: { id: '30000000-0000-4000-8000-000000000001' }, search: {} },
  { to: '/approvals', params: {}, search: {} },
];
/** The investigation story: one lead followed from the network view to the report awaiting validation. */
export const STORY_STEPS: Step[] = [
  { to: '/network', params: {}, search: {} },
  { to: '/monitoring/$id', params: { id: '30000000-0000-4000-8000-000000000007' }, search: {} },
  { to: '/cases/$id', params: { id: '10000000-0000-4000-8000-000000000008' }, search: { tab: 'people' } },
  { to: '/monitoring/$id', params: { id: '30000000-0000-4000-8000-000000000006' }, search: {} },
  { to: '/approvals', params: {}, search: {} },
];
const A = (n: number) => `30000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const C = (n: number) => `10000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
/** Three-minute paths by role, for recruiters who only have a few minutes. */
export const ROLE_STEPS: Record<'rqa' | 'rtm' | 'rmlro', Step[]> = {
  rqa: [{ to: '/quality', params: {}, search: { tab: 'qa' } }, { to: '/monitoring/$id', params: { id: A(10) }, search: {} }, { to: '/quality', params: {}, search: { tab: 'metrics' } }],
  rtm: [{ to: '/monitoring', params: {}, search: {} }, { to: '/quality', params: {}, search: { tab: 'rules' } }, { to: '/network', params: {}, search: {} }],
  rmlro: [{ to: '/monitoring/$id', params: { id: A(6) }, search: {} }, { to: '/cases/$id', params: { id: C(16) }, search: { tab: 'ownership' } }, { to: '/dashboard', params: {}, search: {} }],
};
export type TourName = 'tour' | 'story' | 'rqa' | 'rtm' | 'rmlro';
const TOURS: Record<TourName, Step[]> = { tour: TOUR_STEPS, story: STORY_STEPS, ...ROLE_STEPS };
type TourState = { name: TourName; step: number };

/** Stored as "name:step"; a bare number is the main tour (older sessions). */
export function parseTour(v: string | null): TourState {
  if (!v) return { name: 'tour', step: 0 };
  const [a, b] = v.includes(':') ? v.split(':') : ['tour', v];
  const name: TourName = a && a in TOURS ? (a as TourName) : 'tour';
  const n = Number(b);
  return { name, step: Number.isInteger(n) && n >= 1 && n <= TOURS[name].length ? n : 0 };
}
function read(): TourState {
  try {
    return parseTour(sessionStorage.getItem(KEY));
  } catch {
    return { name: 'tour', step: 0 };
  }
}
function write(state: TourState) {
  try {
    if (state.step) sessionStorage.setItem(KEY, `${state.name}:${state.step}`);
    else sessionStorage.removeItem(KEY);
  } catch {
    /* storage unavailable: the tour still works for this page view */
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: state }));
}

export function useStartTour(name: TourName = 'tour') {
  const navigate = useNavigate();
  return () => {
    write({ name, step: 1 });
    const s = TOURS[name][0]!;
    navigate({ to: s.to, params: s.params, search: s.search });
  };
}

/** Five-step guided tour of the public demo. */
export function Tour() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [state, setState] = useState<TourState>({ name: 'tour', step: 0 });
  useEffect(() => {
    setState(read());
    const on = (e: Event) => setState((e as CustomEvent<TourState>).detail);
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  const { name, step } = state;
  const steps = TOURS[name];
  const prefix = name;
  if (!step) return null;
  const goTo = (n: number) => {
    write({ name, step: n });
    const s = steps[n - 1]!;
    navigate({ to: s.to, params: s.params, search: s.search });
  };
  return (
    <aside className="tour-card" role="dialog" aria-label={t(prefix + 'Title')}>
      <div className="tour-head">
        <span>
          <Compass size={14} /> {t(prefix + 'Title')} · {step}/{steps.length}
        </span>
        <button className="icon-button" aria-label={t('tourEnd')} onClick={() => write({ name, step: 0 })}>
          <X size={15} />
        </button>
      </div>
      <h3>{t(`${prefix}${step}Title`)}</h3>
      <p>{t(`${prefix}${step}Body`)}</p>
      <div className="tour-progress">{steps.map((_, i) => <i key={i} className={i < step ? 'on' : ''} />)}</div>
      <div className="flex-actions" style={{ justifyContent: 'space-between' }}>
        <button className="button ghost" disabled={step === 1} onClick={() => goTo(step - 1)}>
          <ArrowLeft size={13} />
          {t('tourBack')}
        </button>
        {step < steps.length ? (
          <button className="button primary" onClick={() => goTo(step + 1)}>
            {t('tourNext')}
            <ArrowRight size={13} />
          </button>
        ) : (
          <button className="button primary" onClick={() => write({ name, step: 0 })}>
            {t('tourFinish')}
          </button>
        )}
      </div>
    </aside>
  );
}
