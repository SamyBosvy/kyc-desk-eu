// Fictional rule change log for the public demo (maker-checker history).
import type { RuleChange } from './quality';

export const DEMO_CHANGES: Record<string, RuleChange[]> = {
  structuring: [{ at: '2026-10-02T09:00:00Z', by: 'Mila Varenne', from: { threshold: 10000, count: 4, days: 7 }, to: { threshold: 10000, count: 5, days: 7 }, reason: 'Backtest: 4 payments flagged 9 merchants and none was escalated; 5 payments still flags the 3 merchants analysts went on to review. / Test rétrospectif\u202f: 4 paiements signalaient 9 commerçants sans aucune transmission\u202f; 5 paiements signalent encore les 3 commerçants revus ensuite par un analyste.', status: 'approved', approver: 'Inès Quarel', decided_at: '2026-10-03T14:00:00Z' }],
  mule: [{ at: '2026-11-20T10:00:00Z', by: 'Elias Montrel', from: { cards: 20, countries: 5, merchant_age_days: 90 }, to: { cards: 18, countries: 5, merchant_age_days: 90 }, reason: 'Run 18 cards in shadow for a month after Ormeclair and Fernquay. / Tester 18 cartes en mode fantôme pendant un mois après Ormeclair et Fernquay.', status: 'approved', approver: 'Inès Quarel', decided_at: '2026-11-21T09:00:00Z', shadow: true }],
};
