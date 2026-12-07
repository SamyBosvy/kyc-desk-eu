import { useState } from 'react';
import { X, GraduationCap, CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { FINDINGS, scoreAttempt, type Attempt, type ModelAnswer, type Finding, type TrainingDecision } from '@/lib/training';

/** Work the case blind, then compare with the reference answer built from the case data. */
export function TrainingDialog({ model, caseName, onClose }: { model: ModelAnswer; caseName: string; onClose: () => void }) {
  const { t } = useI18n();
  const [attempt, setAttempt] = useState<Attempt>({ decision: '', risk: '', findings: [] });
  const [revealed, setRevealed] = useState(false);
  const result = revealed ? scoreAttempt(attempt, model) : null;
  const toggle = (f: Finding) => setAttempt({ ...attempt, findings: attempt.findings.includes(f) ? attempt.findings.filter((x) => x !== f) : [...attempt.findings, f] });
  const decisions: TrainingDecision[] = ['approved', 'conditions', 'pending', 'rejected'];
  const mark = (ok: boolean) => (ok ? <CheckCircle2 size={14} className="ok" /> : <XCircle size={14} className="ko" />);
  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-label={t('trainTitle')} className="modal modal-wide training">
        <div className="modal-title">
          <h2>
            <GraduationCap size={18} /> {t('trainTitle')}
          </h2>
          <button className="icon-button" aria-label={t('close')} onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        <div className="modal-scroll">
          <p className="muted">{t('trainIntro').replace('{case}', caseName)}</p>
          <div className="field">
            <label>{t('trainDecision')}</label>
            <div className="choice-row">
              {decisions.map((d) => (
                <button key={d} type="button" disabled={revealed} className={`choice ${attempt.decision === d ? 'on' : ''} ${result && model.decision === d ? 'expected' : ''}`} onClick={() => setAttempt({ ...attempt, decision: d })}>
                  {t('train_' + d)}
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <label>{t('trainRisk')}</label>
            <div className="choice-row">
              {['low', 'medium', 'high'].map((r) => (
                <button key={r} type="button" disabled={revealed} className={`choice ${attempt.risk === r ? 'on' : ''} ${result && model.risk === r ? 'expected' : ''}`} onClick={() => setAttempt({ ...attempt, risk: r })}>
                  {t(r)}
                </button>
              ))}
            </div>
          </div>
          <fieldset className="request-list">
            <legend>{t('trainFindings')}</legend>
            {FINDINGS.map((f) => {
              const row = result?.perFinding.find((p) => p.finding === f);
              return (
                <label key={f} className={`request-item ${attempt.findings.includes(f) ? 'on' : ''}`}>
                  <input type="checkbox" disabled={revealed} checked={attempt.findings.includes(f)} onChange={() => toggle(f)} />
                  <span>
                    <strong>{t(f)}</strong>
                    {row && (
                      <small className={row.expected === row.given ? 'ok' : 'ko'}>
                        {mark(row.expected === row.given)} {t(row.expected ? 'trainPresent' : 'trainAbsent')}
                      </small>
                    )}
                  </span>
                </label>
              );
            })}
          </fieldset>
          {result && (
            <div className="training-result">
              <p className="training-score">
                {result.score}
                <small>/100</small>
              </p>
              <ul>
                <li>
                  {mark(result.decision)} {t('trainDecision')}: <strong>{t('train_' + model.decision)}</strong>
                </li>
                <li>
                  {mark(result.risk)} {t('trainRisk')}: <strong>{t(model.risk)}</strong>
                </li>
              </ul>
              <p>{t(model.reason)}</p>
            </div>
          )}
        </div>
        <div className="modal-footer flex-actions" style={{ justifyContent: 'space-between' }}>
          <span className="muted">{t('trainNote')}</span>
          {revealed ? (
            <button className="button secondary" onClick={() => { setRevealed(false); setAttempt({ decision: '', risk: '', findings: [] }); }}>
              <RotateCcw size={14} />
              {t('trainAgain')}
            </button>
          ) : (
            <button className="button primary" disabled={!attempt.decision || !attempt.risk} onClick={() => setRevealed(true)}>
              {t('trainReveal')}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
