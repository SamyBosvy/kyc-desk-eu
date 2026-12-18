import { Link } from '@tanstack/react-router';
import { Compass, PlayCircle, Video, Linkedin, LogIn, Users, ScrollText, Sparkles, Scale, FolderSearch, Activity, Newspaper, ClipboardCheck, GraduationCap, Globe, Database, ShieldCheck, Waypoints, SlidersHorizontal, CalendarClock, Github } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { Brand } from './primitives';
import { useStartTour } from './tour';

/** Five-minute recorded walkthrough of the public demo. */
const LOOM_URL = 'https://www.loom.com/share/91de0b3e4ca94cb88d75284183594a30';

/** Screens taken from the public demo, in public/screenshots. */
const SHOTS = ['01-queue', '02-monitoring', '03-alert-ai', '04-report-quality', '05-network', '06-quality-qa', '07-rules-lab', '08-case-fr'];

/** Public landing page for recruiters and visitors: what the desk is, what it proves, how to try it. */
export function AboutPage() {
  const { t, language, setLanguage } = useI18n();
  const startTour = useStartTour();
  const startStory = useStartTour('story');
  const startQa = useStartTour('rqa');
  const startTm = useStartTour('rtm');
  const startMlro = useStartTour('rmlro');
  const proofs = [
    { icon: Users, title: 'proofFourEyes', body: 'proofFourEyesBody' },
    { icon: ScrollText, title: 'proofAudit', body: 'proofAuditBody' },
    { icon: Sparkles, title: 'proofAi', body: 'proofAiBody' },
    { icon: Scale, title: 'proofLaw', body: 'proofLawBody' },
  ];
  const inside = [
    { icon: FolderSearch, key: 'insideKyb' },
    { icon: Activity, key: 'insideTm' },
    { icon: Newspaper, key: 'insideMedia' },
    { icon: ClipboardCheck, key: 'insideApprovals' },
    { icon: GraduationCap, key: 'insideTraining' },
    { icon: Globe, key: 'insideBilingual' },
    { icon: Waypoints, key: 'insideNetwork' },
    { icon: SlidersHorizontal, key: 'insideWhatIf' },
    { icon: CalendarClock, key: 'insideLifecycle' },
  ];
  return (
    <div className="about">
      <header className="about-top">
        <Brand />
        <button className="language-button" onClick={() => setLanguage(language === 'fr' ? 'en' : 'fr')} aria-label={t('language')}>
          <Globe size={14} /> {language === 'fr' ? 'EN' : 'FR'}
        </button>
      </header>
      <section className="about-hero">
        <p className="about-eyebrow">{t('aboutEyebrow')}</p>
        <h1>{t('aboutHeadline')}</h1>
        <p className="about-lede">{t('aboutLede')}</p>
        <div className="flex-actions about-ctas">
          <button className="button primary" onClick={startTour}>
            <Compass size={15} />
            {t('aboutTour')}
          </button>
          <button className="button secondary" onClick={startStory}>
            <Waypoints size={15} />
            {t('aboutStory')}
          </button>
          <Link to="/" className="button secondary">
            <PlayCircle size={15} />
            {t('aboutDemo')}
          </Link>
          <div className="flex flex-col items-start gap-2">
            <a href={LOOM_URL} className="button secondary" target="_blank" rel="noreferrer">
              <Video size={15} />
              {t('aboutVideo')}
            </a>
            <a href="https://www.linkedin.com/in/samy-bosvy" className="button secondary text-sm" target="_blank" rel="noopener noreferrer">
              <Linkedin size={13} />
              {t('aboutLinkedIn')}
            </a>
          </div>
          <Link to="/auth" className="button ghost">
            <LogIn size={15} />
            {t('aboutSignIn')}
          </Link>
        </div>
        <p className="about-note">
          <ShieldCheck size={13} /> {t('aboutFictional')}
        </p>
      </section>
      <section className="about-section">
        <h2>{t('shots_title')}</h2>
        <p className="muted">{t('shots_sub')}</p>
        <div className="about-shots">
          {SHOTS.map((f, i) => (
            <figure key={f} className="about-shot">
              <a href={`/screenshots/${f}${language === 'fr' ? '-fr' : ''}.webp`} target="_blank" rel="noreferrer">
                <img src={`/screenshots/${f}${language === 'fr' ? '-fr' : ''}.webp`} alt={t('shot_' + (i + 1))} width={1394} height={864} loading="lazy" decoding="async" />
              </a>
              <figcaption>{t('shot_' + (i + 1))}</figcaption>
            </figure>
          ))}
        </div>
      </section>
      <section className="about-section">
        <h2>{t('role_title')}</h2>
        <p className="muted">{t('role_sub')}</p>
        <div className="about-grid three">
          {[['rqa', startQa], ['rtm', startTm], ['rmlro', startMlro]].map(([k, go]) => (
            <article key={k as string} className="about-card">
              <h3>{t((k as string) + 'Title')}</h3>
              <p>{t((k as string) + 'Pitch')}</p>
              <button className="button secondary mt-4" onClick={go as () => void}>{t('role_start')}</button>
            </article>
          ))}
        </div>
      </section>
      <section className="about-section">
        <h2>{t('aboutProves')}</h2>
        <div className="about-grid four">
          {proofs.map(({ icon: Icon, title, body }) => (
            <article key={title} className="about-card">
              <span className="about-icon">
                <Icon size={18} />
              </span>
              <h3>{t(title)}</h3>
              <p>{t(body)}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="about-section">
        <h2>{t('aboutInside')}</h2>
        <div className="about-grid three">
          {inside.map(({ icon: Icon, key }) => (
            <div key={key} className="about-item">
              <Icon size={16} />
              <span>
                <strong>{t(key)}</strong>
                <small>{t(key + 'Body')}</small>
              </span>
            </div>
          ))}
        </div>
      </section>
      <section className="about-section about-stack">
        <h2>
          <Database size={16} /> {t('aboutStack')}
        </h2>
        <p>{t('aboutStackBody')}</p>
      </section>
      <footer className="about-footer">
        <span>{t('aboutAuthor')} · <a href="https://github.com/SamyBosvy" target="_blank" rel="noopener noreferrer" className="about-link"><Github size={13} /> GitHub</a></span>
        <span>{t('aboutDisclaimer')}</span>
        <span>{t('copyright')}</span>
      </footer>
    </div>
  );
}
