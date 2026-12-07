import { Scale, ExternalLink } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { legalRefs, type LegalTopic } from '@/lib/legal-basis';

/** Collapsible "Legal basis" box shown under each control. */
export function LegalBasis({ topic }: { topic: LegalTopic }) {
  const { t, language } = useI18n();
  return (
    <details className="legal-basis">
      <summary>
        <Scale size={13} />
        {t('legalBasis')}
      </summary>
      <ul>
        {legalRefs(topic, language).map((r) => (
          <li key={r.text}>
            <span className={`legal-source ${r.source}`}>{t('src_' + r.source)}</span>
            <a href={r.url} target="_blank" rel="noopener noreferrer">
              {r.text}
              <ExternalLink size={11} />
            </a>
          </li>
        ))}
      </ul>
      <p className="muted">{t('legalDisclaimer')}</p>
    </details>
  );
}
