import { CheckCircle2, CircleAlert } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { fill } from '@/lib/alert-explain';
import { ermesChecklist, strQuality } from '@/lib/str-quality';

/** Quality score of a report draft on Tracfin's published markers, plus the ERMES field checklist. */
export function StrQualityPanel({ sections, persons, merchant, linkedTx, typology }: { sections: Record<string, unknown>; persons: { full_name: string }[]; merchant?: { legal_name: string; registration_number?: string | null; country?: string } | undefined; linkedTx: number; typology: string }) {
  const { t, language } = useI18n();
  const q = strQuality({ sections, persons, merchantName: merchant?.legal_name ?? '', linkedTx, typology });
  const ermes = ermesChecklist({ merchant: merchant ?? null, persons, linkedTx, sections });
  const tone = q.score >= 80 ? 'risk-low' : q.score >= 50 ? 'risk-medium' : 'risk-high';
  return (
    <div className="str-quality">
      <div className="str-quality-head"><strong>{t('sq_title')}</strong><span className={`badge ${tone}`}>{language === 'fr' ? `${q.score} / 100` : `${q.score}/100`}</span></div>
      <ul className="check-list">{q.checks.map((c) => <li key={c.key} className={c.ok ? 'ok' : 'warn'}>{c.ok ? <CheckCircle2 size={14} /> : <CircleAlert size={14} />} {fill(t(c.key), c.detail)}</li>)}</ul>
      <p className="fact-label mt-4">{t('erm_title')}</p>
      <ul className="check-list compact">{ermes.map((c) => <li key={c.key} className={c.ok ? 'ok' : 'warn'}>{c.ok ? <CheckCircle2 size={14} /> : <CircleAlert size={14} />} {t(c.key)}</li>)}</ul>
      <p className="muted mt-4">{t('sq_source')}</p>
    </div>
  );
}
