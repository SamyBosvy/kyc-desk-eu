import { useMemo, useState } from 'react';
import { X, Send, CalendarClock } from 'lucide-react';
import { useI18n, dateLabel } from '@/lib/i18n';
import { addBusinessDays, documentWarnings } from '@/lib/compliance';
import { requestItems, requestMessage } from '@/lib/document-request';
import { documentReason } from '@/lib/document-reasons';

type Props = {
  data: Parameters<typeof requestItems>[0];
  now: Date;
  docLabel: (type: string) => string;
  onClose: () => void;
  onSend: (payload: { rationale: string; items: string[]; due: string }) => void;
  sending: boolean;
};

export function RequestDocsDialog({ data, now, docLabel, onClose, onSend, sending }: Props) {
  const { t, language } = useI18n();
  const initial = useMemo(
    () =>
      requestItems(data, now, t, docLabel, (d, expected) =>
        documentReason(
          { issued: d.issue_date, expiry: d.expiry_date, nameOnDocument: d.name_on_document, expectedName: expected, now, ...firstFlag(d, expected, now) },
          t,
          (x) => dateLabel(x, language),
        ),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data, language],
  );
  const [checked, setChecked] = useState<Record<string, boolean>>(() => Object.fromEntries(initial.map((i) => [i.id, i.checked])));
  const [due, setDue] = useState(() => addBusinessDays(now, 10).toISOString().slice(0, 10));
  const [edited, setEdited] = useState<string | null>(null);
  const chosen = initial.filter((i) => checked[i.id]);
  const generated = requestMessage(data.merchant.legal_name, chosen.map((i) => i.label), dateLabel(due, language), t);
  const message = edited ?? generated;
  const valid = chosen.length > 0 && message.trim().length >= 8 && due >= now.toISOString().slice(0, 10);
  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-label={t('requestDocs')} className="modal modal-wide">
        <div className="modal-title">
          <h2>{t('requestDocs')}</h2>
          <button className="icon-button" aria-label={t('close')} onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        <div className="modal-scroll">
          <fieldset className="request-list">
            <legend>{t('reqWhat')}</legend>
            {initial.map((i) => (
              <label key={i.id} className={`request-item ${checked[i.id] ? 'on' : ''}`}>
                <input type="checkbox" checked={Boolean(checked[i.id])} onChange={(e) => setChecked({ ...checked, [i.id]: e.target.checked })} />
                <span>
                  <strong>{i.label}</strong>
                  {i.detail && <small>{i.detail}</small>}
                </span>
              </label>
            ))}
          </fieldset>
          <div className="field">
            <label htmlFor="request-due">
              <CalendarClock size={13} /> {t('reqDue')}
            </label>
            <input id="request-due" type="date" value={due} min={now.toISOString().slice(0, 10)} onChange={(e) => setDue(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="request-message">{t('reqMessageLabel')}</label>
            <textarea id="request-message" rows={9} value={message} onChange={(e) => setEdited(e.target.value)} />
            <small className="muted">{t('reqTippingOff')}</small>
            {edited !== null && (
              <button type="button" className="link-button" onClick={() => setEdited(null)}>
                {t('reqRegenerate')}
              </button>
            )}
          </div>
        </div>
        <div className="modal-footer flex-actions" style={{ justifyContent: 'space-between' }}>
          <span className="muted">{chosen.length} {t('reqSelected')}</span>
          <div className="flex-actions">
            <button className="button secondary" onClick={onClose}>
              {t('cancel')}
            </button>
            <button className="button primary" disabled={!valid || sending} onClick={() => onSend({ rationale: message, items: chosen.map((i) => i.label), due })}>
              <Send size={14} />
              {t('reqSend')}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function firstFlag(d: { type: string; issue_date: string | null; expiry_date: string | null; name_on_document: string }, expected: string, now: Date) {
  return { flag: documentWarnings(d.type, d.issue_date, d.expiry_date, d.name_on_document, expected, now)[0] ?? '' };
}
