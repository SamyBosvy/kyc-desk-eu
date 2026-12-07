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

function read(): number {
  try {
    const v = Number(sessionStorage.getItem(KEY));
    return Number.isInteger(v) && v >= 1 && v <= TOUR_STEPS.length ? v : 0;
  } catch {
    return 0;
  }
}
function write(step: number) {
  try {
    if (step) sessionStorage.setItem(KEY, String(step));
    else sessionStorage.removeItem(KEY);
  } catch {
    /* storage unavailable: the tour still works for this page view */
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: step }));
}

export function useStartTour() {
  const navigate = useNavigate();
  return () => {
    write(1);
    const s = TOUR_STEPS[0]!;
    navigate({ to: s.to, params: s.params, search: s.search });
  };
}

/** Five-step guided tour of the public demo. */
export function Tour() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  useEffect(() => {
    setStep(read());
    const on = (e: Event) => setStep((e as CustomEvent<number>).detail);
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  if (!step) return null;
  const goTo = (n: number) => {
    write(n);
    const s = TOUR_STEPS[n - 1]!;
    navigate({ to: s.to, params: s.params, search: s.search });
  };
  return (
    <aside className="tour-card" role="dialog" aria-label={t('tourTitle')}>
      <div className="tour-head">
        <span>
          <Compass size={14} /> {t('tourTitle')} · {step}/{TOUR_STEPS.length}
        </span>
        <button className="icon-button" aria-label={t('tourEnd')} onClick={() => write(0)}>
          <X size={15} />
        </button>
      </div>
      <h3>{t(`tour${step}Title`)}</h3>
      <p>{t(`tour${step}Body`)}</p>
      <div className="tour-progress">{TOUR_STEPS.map((_, i) => <i key={i} className={i < step ? 'on' : ''} />)}</div>
      <div className="flex-actions" style={{ justifyContent: 'space-between' }}>
        <button className="button ghost" disabled={step === 1} onClick={() => goTo(step - 1)}>
          <ArrowLeft size={13} />
          {t('tourBack')}
        </button>
        {step < TOUR_STEPS.length ? (
          <button className="button primary" onClick={() => goTo(step + 1)}>
            {t('tourNext')}
            <ArrowRight size={13} />
          </button>
        ) : (
          <button className="button primary" onClick={() => write(0)}>
            {t('tourFinish')}
          </button>
        )}
      </div>
    </aside>
  );
}
