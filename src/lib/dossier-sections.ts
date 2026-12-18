import { currency, dateLabel } from '@/lib/i18n';
import { localText } from '@/lib/demo-fr';
import { pickLanguage } from '@/lib/pdf-text';
import type { PdfSection } from '@/lib/pdf-export';

type DossierMerchant = {
  facts: unknown;
  registration_number: string | null;
  risk: string;
  expected_volume: number;
};

type DossierDocument = {
  type: string;
  person_id: string | null;
  status: string;
  issue_date: string | null;
  reason: string | null;
};

/** Case evidence shared by the on-screen dossier export and its regression tests. */
export function caseDossierEvidenceSections({
  merchant,
  documents,
  persons,
  language,
  t,
  docLabel,
}: {
  merchant: DossierMerchant;
  documents: DossierDocument[];
  persons: { id: string; full_name: string }[];
  language: string;
  t: (key: string) => string;
  docLabel: (type: string) => string;
}): PdfSection[] {
  const facts = (merchant.facts ?? {}) as Record<string, unknown>;
  return [
    {
      title: t('summary'),
      lines: [
        String(facts[language === 'fr' ? 'note_fr' : 'note_en'] ?? ''),
        `${t('registration')}${t('colon')}${merchant.registration_number}`,
        `${t('address')}${t('colon')}${localText(String(facts['address'] ?? '—'), language)}`,
        `${t('risk')}${t('colon')}${t(merchant.risk)}`,
        `${t('volume')}${t('colon')}${currency(merchant.expected_volume, language)}`,
      ],
    },
    {
      title: t('documents'),
      lines: documents.map((document) => [
        docLabel(document.type) + (document.person_id ? ' · ' + (persons.find((person) => person.id === document.person_id)?.full_name ?? '') : ''),
        t('docStatus_' + document.status),
        document.issue_date ? dateLabel(document.issue_date, language) : '—',
        pickLanguage(document.reason, language),
      ].filter(Boolean).join(' · ')),
    },
  ];
}
