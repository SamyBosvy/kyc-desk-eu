import type { ControlState } from '@/lib/case-controls';

export type TrainingDecision = 'approved' | 'conditions' | 'rejected' | 'pending';
export const FINDINGS = ['f_pep', 'f_sanctions', 'f_complex', 'f_docs', 'f_tax', 'f_country', 'f_volume', 'f_mcc'] as const;
export type Finding = (typeof FINDINGS)[number];

export type ModelInput = {
  status: string;
  risk: string;
  eddRequired: boolean;
  eddComplete: boolean;
  hits: { list_type: string; disposition: string }[];
  triggers: string[];
  complex: boolean;
  controls: ControlState[];
  taxFlag: boolean;
};

export type ModelAnswer = { decision: TrainingDecision; risk: string; findings: Finding[]; reason: string };

/** Reference answer derived from the case's own data, so it works on any case, demo or private. */
export function modelAnswer(c: ModelInput): ModelAnswer {
  const findings: Finding[] = [];
  const pep = c.triggers.includes('trigPep') || c.hits.some((h) => h.list_type === 'pep' && h.disposition === 'true_match');
  const sanctions = c.hits.some((h) => h.list_type === 'sanctions' && h.disposition === 'true_match');
  const docs = (c.controls.find((x) => x.key === 'documents')?.count ?? 0) > 0;
  if (pep) findings.push('f_pep');
  if (sanctions) findings.push('f_sanctions');
  if (c.complex) findings.push('f_complex');
  if (docs) findings.push('f_docs');
  if (c.taxFlag) findings.push('f_tax');
  if (c.triggers.includes('trigCountry')) findings.push('f_country');
  if (c.triggers.includes('trigVolume')) findings.push('f_volume');
  if (c.triggers.includes('trigMcc')) findings.push('f_mcc');
  const open = c.controls.filter((x) => x.applies && !x.done && x.key !== 'memo' && x.key !== 'risk');
  let decision: TrainingDecision;
  let reason: string;
  if (['approved', 'conditions', 'rejected'].includes(c.status)) {
    decision = c.status as TrainingDecision;
    reason = 'why_final';
  } else if (sanctions) {
    decision = 'rejected';
    reason = 'why_sanctions';
  } else if (open.length > 0 || (c.eddRequired && !c.eddComplete)) {
    decision = 'pending';
    reason = 'why_pending';
  } else if (pep || c.complex || c.risk === 'high' || c.triggers.includes('trigCountry')) {
    decision = 'conditions';
    reason = 'why_conditions';
  } else {
    decision = 'approved';
    reason = 'why_approved';
  }
  return { decision, risk: c.risk, findings, reason };
}

export type Attempt = { decision: TrainingDecision | ''; risk: string; findings: Finding[] };

/** Decision 40 points, risk 20, findings 40 (5 per finding ticked or left correctly). */
export function scoreAttempt(a: Attempt, m: ModelAnswer) {
  const decision = a.decision === m.decision;
  const risk = a.risk === m.risk;
  const perFinding = FINDINGS.map((f) => ({ finding: f, expected: m.findings.includes(f), given: a.findings.includes(f) }));
  const findingPoints = perFinding.filter((p) => p.expected === p.given).length * 5;
  return { decision, risk, perFinding, score: (decision ? 40 : 0) + (risk ? 20 : 0) + findingPoints };
}
