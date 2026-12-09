import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';
import { CheckCircle2, Circle } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { saveEddAnswers } from '@/lib/actions.functions';
import { eddQuestions, eddProgress, MIN_ANSWER, type EddAnswers } from '@/lib/edd-questions';
import { fill } from '@/lib/alert-explain';
import {localText} from '@/lib/demo-fr';
import { Panel } from './primitives';

/** Enhanced due diligence questions for this case's triggers, each with its answer and an evidence tick. */
export function EddQuestionnaire({ id, triggers, saved, readonly }: { id: string; triggers: { key: string }[]; saved: EddAnswers | undefined; readonly: boolean }) {
  const { t, language } = useI18n();
  const questions = eddQuestions(triggers);
  const [answers, setAnswers] = useState<EddAnswers>(saved ?? {});
  const progress = eddProgress(questions, answers);
  const queryClient = useQueryClient();
  const save = useServerFn(saveEddAnswers);
  const mutation = useMutation({ mutationFn: save, onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['case'] }); toast.success(t('saved')); }, onError: () => toast.error(t('error')) });
  const set = (q: string, patch: Partial<{ text: string; evidence: boolean }>) => setAnswers((a) => ({ ...a, [q]: { text: a[q]?.text ?? '', evidence: a[q]?.evidence ?? false, ...patch } }));
  return (
    <Panel title={t('eq_title')} subtitle={fill(t('eq_progress'), { done: progress.done, total: progress.total })}>
      <div className="edd-meter" aria-hidden="true"><span style={{ width: `${(progress.done / Math.max(1, progress.total)) * 100}%` }} /></div>
      <ol className="edd-questions">
        {questions.map((q) => {
          const a = answers[q];
          const ok = (a?.text.trim().length ?? 0) >= MIN_ANSWER && !!a?.evidence;
          return (
            <li key={q} className={ok ? 'done' : ''}>
              <div className="edd-q">{ok ? <CheckCircle2 size={15} /> : <Circle size={15} />}<div><strong>{t(q)}</strong><small>{t(q + 'Hint')}</small></div></div>
              {readonly ? (
                <p className={a?.text ? 'edd-a' : 'edd-a muted'}>{localText(a?.text,language) || t('eq_noAnswer')}{a?.evidence && <em className="edd-ev">{t('eq_evidence')}</em>}</p>
              ) : (
                <>
                  <textarea aria-label={t(q)} value={a?.text ?? ''} onChange={(e) => set(q, { text: e.target.value })} rows={2} />
                  <label className="check-line"><input type="checkbox" checked={!!a?.evidence} onChange={(e) => set(q, { evidence: e.target.checked })} /> {t('eq_evidenceBox')}</label>
                </>
              )}
            </li>
          );
        })}
      </ol>
      {!readonly && <button className="button secondary" disabled={mutation.isPending} onClick={() => mutation.mutate({ data: { id, answers } })}>{t('eq_save')}</button>}
    </Panel>
  );
}
