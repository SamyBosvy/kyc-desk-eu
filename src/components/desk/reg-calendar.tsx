import { useI18n, dateLabel } from '@/lib/i18n';
import { deskNow } from '@/lib/clock';
import { Panel } from './primitives';

/** Dates that change how this desk works, with what changes. Status is stated plainly (final draft vs in force). */
const ITEMS = [
  { key: 'rc_amla_rts', date: '2026-10-01', status: 'rc_s_draft' },
  { key: 'rc_ai_art50', date: '2026-08-02', status: 'rc_s_force' },
  { key: 'rc_amlr', date: '2027-07-10', status: 'rc_s_adopted' },
  { key: 'rc_ai_high', date: '2027-12-02', status: 'rc_s_adopted' },
];

export function RegCalendar({ demo }: { demo: boolean }) {
  const { t, language } = useI18n();
  const now = deskNow(demo);
  return (
    <Panel title={t('rc_title')} subtitle={t('rc_sub')}>
      <div className="timeline">
        {[...ITEMS].sort((a, b) => a.date.localeCompare(b.date)).map((i) => {
          const days = Math.ceil((new Date(i.date).getTime() - now.getTime()) / 86400000);
          return (
            <div key={i.key} className="timeline-event"><div>
              <h3>{dateLabel(i.date, language)} · {t(i.key)} <span className={`badge ${days < 0 && i.status !== 'rc_s_draft' ? 'risk-low' : ''}`}>{t(i.status)}</span></h3>
              <p>{t(i.key + '_desk')}</p>
              <time>{i.status === 'rc_s_draft' ? t('rc_pending_oj') : days < 0 ? t('rc_past') : `${days} ${t('days')}`}</time>
            </div></div>
          );
        })}
      </div>
    </Panel>
  );
}
