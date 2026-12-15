// A saved example of an AI run on ALT-2026-006 for the public demo (the demo cannot call the AI).
import type { AiRun, Evidence } from './ai-evidence';

const EVIDENCE: Evidence[] = [
  { id: 'E1', kind: 'company', ref: '10000000-0000-4000-8000-000000000007', label: 'Ormeclair Services', fact: 'Ormeclair Services, Belgium, services; live since 24 August 2026' },
  { id: 'E2', kind: 'person', ref: 'leon-brumere', label: 'Leon Brumere', fact: 'Leon Brumere, shareholder of Ormeclair Services and Fernquay Studio' },
  { id: 'E3', kind: 'alert', ref: '30000000-0000-4000-8000-000000000006', label: 'ALT-2026-006', fact: 'Mule pattern: 25 new cards from 5 countries in 3 days' },
  { id: 'E4', kind: 'transaction', ref: 'refunds', label: '3 refunds · EUR 1,200', fact: '3 refunds totalling EUR 1,200 to French cards that never paid the merchant' },
  { id: 'E5', kind: 'media', ref: 'media-006', label: 'Ormeclair Services', fact: 'Media search on the company: nothing relevant' },
];

const EN = {
  sentences: [
    { text: 'Ormeclair Services received 25 card payments from 25 new cards issued in five countries within three days.', evidence: ['E1', 'E3'] },
    { text: 'It then refunded EUR 1,200 to French cards that had never paid it, which is the exit route seen in money-mule schemes.', evidence: ['E4'] },
    { text: 'Leon Brumere also owns Fernquay Studio, so the two merchants should be reviewed together.', evidence: ['E2'] },
    { text: 'The media search found nothing relevant; this does not lower the suspicion.', evidence: ['E5'] },
  ],
  steps: ['Read the alert facts and the linked payments', 'Compared refund cards with paying cards', 'Checked the owners against other merchants', 'Read the saved media search'],
  assumptions: ['The payer countries are taken from card BINs and were not verified with the issuers', 'No customer explanation is on file yet'],
};
const FR = {
  sentences: [
    { text: 'Ormeclair Services a reçu 25 paiements de 25 nouvelles cartes émises dans cinq pays en trois jours.', evidence: ['E1', 'E3'] },
    { text: 'Elle a ensuite remboursé 1 200 EUR vers des cartes françaises qui ne l’avaient jamais payée, voie de sortie observée dans les schémas de mules financières.', evidence: ['E4'] },
    { text: 'Leon Brumere détient aussi Fernquay Studio{N}: les deux commerçants doivent être examinés ensemble.'.replace('{N}', ' '), evidence: ['E2'] },
    { text: 'La recherche presse ne relève rien de pertinent{N}; cela ne lève pas le soupçon.'.replace('{N}', ' '), evidence: ['E5'] },
  ],
  steps: ['Lecture des faits de l’alerte et des paiements liés', 'Comparaison des cartes remboursées et des cartes payeuses', 'Contrôle des bénéficiaires sur les autres commerçants', 'Lecture de la recherche presse enregistrée'],
  assumptions: ['Les pays des payeurs viennent des BIN des cartes et n’ont pas été vérifiés auprès des émetteurs', 'Aucune explication du client n’est encore au dossier'],
};

export function demoAiRun(language: string): AiRun {
  const v = language === 'fr' ? FR : EN;
  const used = [...new Set(v.sentences.flatMap((s) => s.evidence))];
  return { ...v, evidence: EVIDENCE, used, uncited: 0, text: v.sentences.map((s) => s.text).join(' ') };
}
