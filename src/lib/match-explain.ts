const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const LEGAL = new Set(['sas', 'sarl', 'sa', 'sl', 'srl', 'bv', 'ltd', 'llc', 'fze', 'gmbh', 'trading', 'holding', 'group']);

export type MatchFactor = { key: 'name' | 'dob' | 'nationality' | 'country'; result: 'match' | 'partial' | 'differs' | 'unknown'; detail?: string };

/** Why a screening hit scored what it scored: which identifiers agree and which do not. */
export function explainMatch(c: { name: string; dob?: string | null; nationality?: string | null; country?: string | null }, l: { name: string; dob?: string | null; nationality?: string | null; country?: string | null }): { factors: MatchFactor[]; verdict: 'likely_same' | 'likely_namesake' | 'review' } {
  const a = norm(c.name).split(' ').filter((w) => !LEGAL.has(w));
  const b = norm(l.name).split(' ').filter((w) => !LEGAL.has(w));
  const common = a.filter((w) => b.includes(w)).length;
  const exact = a.join(' ') === b.join(' ');
  const name: MatchFactor = { key: 'name', result: exact ? 'match' : common > 0 ? 'partial' : 'differs', detail: `${common}/${Math.max(a.length, b.length)}` };
  const cmp = (x?: string | null, y?: string | null) => (!x || !y ? 'unknown' : x.trim().toUpperCase() === y.trim().toUpperCase() ? 'match' : 'differs');
  const factors: MatchFactor[] = [name];
  if (c.dob !== undefined || l.dob !== undefined) factors.push({ key: 'dob', result: cmp(c.dob, l.dob) as MatchFactor['result'] });
  if (c.nationality !== undefined || l.nationality !== undefined) factors.push({ key: 'nationality', result: cmp(c.nationality, l.nationality) as MatchFactor['result'] });
  if (c.country !== undefined || l.country !== undefined) factors.push({ key: 'country', result: cmp(c.country, l.country) as MatchFactor['result'] });
  const strong = factors.filter((f) => f.key !== 'name');
  const verdict = strong.some((f) => f.result === 'differs') ? 'likely_namesake' : strong.length && strong.every((f) => f.result === 'match') && name.result === 'match' ? 'likely_same' : 'review';
  return { factors, verdict };
}
