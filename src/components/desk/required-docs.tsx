import { CheckCircle2, AlertTriangle, CircleDashed, ListChecks } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { fill } from '@/lib/alert-explain';
import type { RequiredDoc } from '@/lib/required-documents';

/** Checklist of documents the case needs, with what is on file, to review or missing. */
export function RequiredDocs({ items, legalForm, docLabel }: { items: RequiredDoc[]; legalForm: string; docLabel: (t: string) => string }) {
  const { t } = useI18n();
  const ok = items.filter((i) => i.state === 'ok').length;
  const icon = { ok: <CheckCircle2 size={14} className="ok" />, problem: <AlertTriangle size={14} className="warn" />, missing: <CircleDashed size={14} className="ko" /> };
  return (
    <section className="panel required-docs">
      <div className="required-head">
        <h2>
          <ListChecks size={16} /> {t('rq_title')}
        </h2>
        <span className={`badge ${ok === items.length ? 'risk-low' : 'risk-medium'}`}>{fill(t('rq_count'), { ok, n: items.length })}</span>
      </div>
      <p className="muted">{fill(t('rq_basis'), { form: legalForm || '—' })}</p>
      <ul>
        {items.map((i) => (
          <li key={i.key} className={i.state}>
            {icon[i.state]}
            <span>
              <strong>{docLabel(i.type)}</strong>
              {i.personId && <> · {i.owner}</>}
            </span>
            <small>{t('rq_' + i.reason)}</small>
            <em>{t('rq_state_' + i.state)}</em>
          </li>
        ))}
      </ul>
    </section>
  );
}
