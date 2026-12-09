export type MemoFinding = { key: string; level: 'contradiction' | 'missing' };

const has = (text: string, words: string[]) => words.some((w) => text.includes(w));

/**
 * Compares the memo text with the case data and lists what is missing or contradicted.
 * Rule-based on purpose: same input, same answer, and every finding can be explained.
 */
export function checkMemo(sections: Record<string, string>, c: { pep: boolean; risk: string; eddRequired: boolean; openHits: number; docIssues: number; taxFlag: boolean; complex: boolean; outcome?: string }): MemoFinding[] {
  const text = Object.entries(sections).filter(([k]) => !k.startsWith('_')).map(([, v]) => v).join(' ').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const out: MemoFinding[] = [];
  const pepWords = ['pep', 'ppe', 'politically exposed', 'politiquement expose'];
  if (c.pep && !has(text, pepWords)) out.push({ key: 'mc_pepMissing', level: 'missing' });
  if (c.pep && has(text, ['no pep', 'not a pep', 'aucune ppe', 'pas de ppe', 'non ppe'])) out.push({ key: 'mc_pepContradiction', level: 'contradiction' });
  const riskWords: Record<string, string[]> = { low: ['low risk', 'risque faible'], medium: ['medium risk', 'risque moyen', 'risque modere'], high: ['high risk', 'risque eleve'] };
  for (const [level, words] of Object.entries(riskWords)) if (level !== c.risk && has(text, words)) out.push({ key: 'mc_riskContradiction', level: 'contradiction' });
  if (c.eddRequired && !has(text, ['edd', 'enhanced due diligence', 'vigilance renforcee', 'source of funds', 'origine des fonds'])) out.push({ key: 'mc_eddMissing', level: 'missing' });
  if (c.openHits > 0 && has(text, ['no hit', 'no match', 'aucune correspondance', 'aucun resultat'])) out.push({ key: 'mc_hitsContradiction', level: 'contradiction' });
  if (c.docIssues > 0 && !has(text, ['document', 'piece', 'justificatif', 'proof', 'outstanding', 'manquant'])) out.push({ key: 'mc_docsMissing', level: 'missing' });
  if (c.taxFlag && !has(text, ['fatca', 'crs', 'eai', 'indicia', 'indice', 'tax', 'fiscal'])) out.push({ key: 'mc_taxMissing', level: 'missing' });
  if (c.complex && !has(text, ['structure', 'holding', 'layer', 'niveau', 'chain', 'chaine', 'indirect'])) out.push({ key: 'mc_complexMissing', level: 'missing' });
  if (c.outcome === 'conditions' && !(sections['conditions'] ?? '').trim()) out.push({ key: 'mc_conditionsMissing', level: 'missing' });
  return [...new Map(out.map((f) => [f.key, f])).values()];
}
