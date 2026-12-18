// Fictional QA reviews for the public demo (second-line reviewers who did not work the files).
// Comments use the "English / Français" form so localText() shows one language.
import type { QaReview } from './quality';

const C = (n: number) => `10000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const A = (n: number) => `30000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

export const DEMO_QA_REVIEWS: QaReview[] = [
  { target_type: 'alert', target_id: A(6), reviewer: 'Inès Quarel', at: '2026-11-30T10:00:00Z', result: 'pass', reopened: false, errors: [],
    items: { qa_a_tx: 'pass', qa_a_media: 'pass', qa_a_rationale: 'pass', qa_a_disposition: 'pass', qa_a_report: 'pass', qa_a_tipping: 'pass' },
    comments: { qa_a_report: 'Statement of facts names the cards, the refunds and the shared owner. / L’exposé des faits cite les cartes, les remboursements et le bénéficiaire commun.' } },
  { target_type: 'alert', target_id: A(6), reviewer: 'Tomas Brevik', at: '2026-12-01T09:30:00Z', result: 'fail', reopened: false, errors: ['err_evidence'],
    items: { qa_a_tx: 'pass', qa_a_media: 'fail', qa_a_rationale: 'pass', qa_a_disposition: 'pass', qa_a_report: 'pass', qa_a_tipping: 'pass' },
    comments: { qa_a_media: 'Media search covers the company only, not the second owner. / La recherche presse ne couvre que la société, pas le second bénéficiaire.' } },
  { target_type: 'alert', target_id: A(3), reviewer: 'Inès Quarel', at: '2026-12-03T14:00:00Z', result: 'pass', reopened: false, errors: [],
    items: { qa_a_tx: 'pass', qa_a_media: 'pass', qa_a_rationale: 'pass', qa_a_disposition: 'pass', qa_a_report: 'na', qa_a_tipping: 'na' },
    comments: { qa_a_rationale: 'Seasonal peak explained with prior-year months. / Pic saisonnier expliqué par les mois de l’année précédente.' } },
  { target_type: 'alert', target_id: A(10), reviewer: 'Tomas Brevik', at: '2026-12-02T11:15:00Z', result: 'fail', reopened: true, errors: ['err_rationale', 'err_timeliness'],
    items: { qa_a_tx: 'pass', qa_a_media: 'na', qa_a_rationale: 'fail', qa_a_disposition: 'fail', qa_a_report: 'na', qa_a_tipping: 'na' },
    comments: { qa_a_rationale: 'Invoices on file cover only part of the €62,000 above the declared volume; the rest is not explained. / Les factures au dossier ne couvrent qu’une partie des 62\u202f000\u00a0€ au-delà du volume déclaré\u202f; le reste n’est pas expliqué.', qa_a_disposition: 'Sent back for rework: ALT-2026-013. / Renvoyée pour reprise\u202f: ALT-2026-013.' } },
  { target_type: 'case', target_id: C(10), reviewer: 'Inès Quarel', at: '2026-11-27T09:00:00Z', result: 'pass', reopened: false, errors: [],
    items: { qa_c_ids: 'pass', qa_c_ubo: 'pass', qa_c_screening: 'pass', qa_c_risk: 'pass', qa_c_edd: 'pass', qa_c_memo: 'pass', qa_c_approval: 'pass' },
    comments: { qa_c_approval: 'Volume cap matches the memo. / Le plafond de volume correspond à la note de décision.' } },
  { target_type: 'case', target_id: C(20), reviewer: 'Tomas Brevik', at: '2026-11-28T16:40:00Z', result: 'pass', reopened: false, errors: [],
    items: { qa_c_ids: 'pass', qa_c_ubo: 'pass', qa_c_screening: 'pass', qa_c_risk: 'pass', qa_c_edd: 'na', qa_c_memo: 'pass', qa_c_approval: 'pass' },
    comments: {} },
  { target_type: 'case', target_id: C(4), reviewer: 'Inès Quarel', at: '2026-11-26T10:20:00Z', result: 'fail', reopened: false, errors: ['err_screening'],
    items: { qa_c_ids: 'pass', qa_c_ubo: 'pass', qa_c_screening: 'fail', qa_c_risk: 'pass', qa_c_edd: 'na', qa_c_memo: 'pass', qa_c_approval: 'pass' },
    comments: { qa_c_screening: 'Company name not screened before approval (screened later). / Raison sociale non filtrée avant l’acceptation (filtrée ensuite).' } },
];
