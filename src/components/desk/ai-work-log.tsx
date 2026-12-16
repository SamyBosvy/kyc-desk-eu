import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n';
import { fill } from '@/lib/alert-explain';
import { recordAiReview } from '@/lib/ai.functions';
import { actorKind, type AiRun } from '@/lib/ai-evidence';

/** AI draft with a citation chip on every sentence, the evidence it used and its work log.
 *  The analyst accepts, edits or rejects it; each choice is written to the audit log. */
export function AiWorkLog({ run, text, merchantId, alertId, demo, onAccept, onEdit, onDone, readonly }: { run: AiRun | null; text: string; merchantId: string; alertId?: string; demo: boolean; onAccept?: (text: string) => void; onEdit?: (text: string) => void; onDone?: () => void; readonly?: boolean }) {
  const { t } = useI18n();
  const [reject, setReject] = useState(false);
  const [reason, setReason] = useState('');
  const review = useServerFn(recordAiReview);
  const record = async (outcome: 'accepted' | 'edited' | 'rejected') => {
    if (demo) { toast.info(t('demoWrite')); return; }
    try { await review({ data: { merchant_id: merchantId, alert_id: alertId, outcome, reason } }); } catch { toast.error(t('ai_reason_needed')); return; }
    if (outcome === 'accepted') onAccept?.(text);
    if (outcome === 'edited') onEdit?.(text);
    onDone?.();
  };
  const sentences = run?.sentences ?? [{ text, evidence: [] }];
  const label = (id: string) => run?.evidence.find((e) => e.id === id);
  return (
    <div className="ai-run">
      <div className="ai-run-main">
        <p className="fact-label">{t('aiLabel')} · <span className="badge">{t('ai_actor_ai')}</span></p>
        <p className="ai-text">{sentences.map((s, i) => (
          <span key={i} className={s.evidence.length ? '' : 'ai-uncited'}>{s.text}{' '}
            {s.evidence.map((id) => <sup key={id} className="ai-cite" title={label(id)?.fact ?? id}>[{id}]</sup>)}{' '}
          </span>
        ))}</p>
        {run && run.uncited > 0 && <p className="risk-high-text">{fill(t('ai_uncited'), { n: String(run.uncited) })}</p>}
        {!readonly && (
          <div className="flex-actions mt-4">
            {onAccept && <button className="button secondary" onClick={() => record('accepted')}>{t('acceptSuggestion')}</button>}
            {onEdit && <button className="button secondary" onClick={() => record('edited')}>{t('ai_edit')}</button>}
            <button className="button ghost" onClick={() => setReject(!reject)}>{t('ai_reject')}</button>
          </div>
        )}
        {reject && <div className="memo-sections mt-4"><textarea aria-label={t('ai_reject_reason')} placeholder={t('ai_reject_reason')} value={reason} onChange={(e) => setReason(e.target.value)} /><button className="button secondary" disabled={!demo && reason.trim().length < 8} onClick={() => record('rejected')}>{t('ai_reject_confirm')}</button></div>}
      </div>
      {run && (
        <aside className="ai-run-log">
          <p className="fact-label">{t('ai_evidence')}</p>
          <ul>{run.evidence.map((e) => <li key={e.id}><strong>{e.id}</strong> · {t('ev_' + e.kind)} · {e.label}</li>)}</ul>
          {run.steps.length > 0 && <><p className="fact-label mt-4">{t('ai_steps')}</p><ol>{run.steps.map((s, i) => <li key={i}>{s}</li>)}</ol></>}
          {run.assumptions.length > 0 && <><p className="fact-label mt-4">{t('ai_assumptions')}</p><ul>{run.assumptions.map((s, i) => <li key={i}>{s}</li>)}</ul></>}
          <p className="muted mt-4">{t('ai_oversight')}</p>
        </aside>
      )}
    </div>
  );
}

/** "AI" or "AI + human" tag next to an audit entry; nothing for purely human actions. */
export function ActorTag({ action, actor }: { action: string; actor?: string | null | undefined }) {
  const { t } = useI18n();
  const k = actorKind(action, actor);
  return k === 'human' ? null : <span className={`badge actor-${k}`}> {t('ai_actor_' + k)}</span>;
}
