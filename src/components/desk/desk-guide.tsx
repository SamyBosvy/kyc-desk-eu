import { Link } from '@tanstack/react-router';
import { Users, UserCheck, Settings2, ListChecks, Workflow, Keyboard } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

/** Short illustrated guide: who does what, the checks behind every decision, the case lifecycle and shortcuts. */
export function DeskGuide({ demo, onStartTour }: { demo: boolean; onStartTour?: (() => void) | undefined }) {
  const { t } = useI18n();
  const roles = [
    { icon: Users, k: 'g_analyst' },
    { icon: UserCheck, k: 'g_reviewer' },
    { icon: Settings2, k: 'g_owner' },
  ];
  const steps = ['new', 'review', 'pending', 'approval', 'approved'];
  return (
    <div className="guide">
      <h3><Users size={15} /> {t('g_roles')}</h3>
      <div className="guide-roles">{roles.map(({ icon: Icon, k }) => <div key={k}><Icon size={16} /><strong>{t(k)}</strong><small>{t(k + 'Body')}</small></div>)}</div>
      <h3><Workflow size={15} /> {t('g_lifecycle')}</h3>
      <ol className="guide-flow">{steps.map((s) => <li key={s}>{t(s)}</li>)}</ol>
      <p className="muted">{t('g_lifecycleBody')}</p>
      <h3><ListChecks size={15} /> {t('g_checks')}</h3>
      <p>{t('g_checksBody')}</p>
      <h3><Keyboard size={15} /> {t('ks_title')}</h3>
      <ul className="guide-keys">
        <li><kbd>Ctrl</kbd>+<kbd>K</kbd> {t('globalSearch')}</li>
        <li><kbd>J</kbd>/<kbd>K</kbd> {t('ks_rows')}</li>
        <li><kbd>G</kbd> <kbd>Q</kbd>/<kbd>C</kbd>/<kbd>M</kbd>/<kbd>A</kbd>/<kbd>D</kbd> {t('ks_go')}</li>
        <li><kbd>X</kbd> {t('ks_select')} · <kbd>E</kbd> {t('ks_escalate')} · <kbd>C</kbd> {t('ks_close')} · <kbd>A</kbd> {t('ks_assign')}</li>
        <li><kbd>G</kbd> <kbd>U</kbd> {t('ks_quality')}</li>
        <li><kbd>?</kbd> {t('ks_help')}</li>
      </ul>
      {demo && (
        <div className="flex-actions">
          {onStartTour && <button className="button secondary" onClick={onStartTour}>{t('aboutTour')}</button>}
          <Link to="/about" className="button ghost">{t('aboutLink')}</Link>
        </div>
      )}
    </div>
  );
}
